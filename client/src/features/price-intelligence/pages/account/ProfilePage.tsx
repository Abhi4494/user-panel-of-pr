import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera } from "lucide-react";
import { Button, Skeleton, cn } from "@procure-resource/ui";
import { Field, inputClass } from "@/features/price-intelligence/components/common/Field";
import { Notice } from "@/features/price-intelligence/components/common/Notice";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { useCurrentUser } from "@/features/price-intelligence/lib/UserContext";
import { getProfile, updateProfile, type Profile, type ProfileChanges } from "@/features/price-intelligence/services/account";

type Key = "name" | "email" | "mobileNumber" | "landline" | "bio" | "companyName" | "jobTitle" | "country";
type Values = Record<Key, string>;
const KEYS: Key[] = ["name", "email", "mobileNumber", "landline", "bio", "companyName", "jobTitle", "country"];

const MAX_IMAGE = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const PHONE = /^\+?\d{6,15}$/;
const PHONE_MESSAGE = "Enter a valid number, with the country code (e.g. +91 8762389765).";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(key: Key, v: Values): string | undefined {
  const value = v[key].trim();
  switch (key) {
    case "name": return value ? undefined : "This value is required.";
    case "email": return !value ? "This value is required." : EMAIL.test(value) ? undefined : "This value should be a valid email.";
    case "mobileNumber": return !value ? "This value is required." : PHONE.test(value.replace(/[\s\-().]/g, "")) ? undefined : PHONE_MESSAGE;
    case "landline": return !value || PHONE.test(value.replace(/[\s\-().]/g, "")) ? undefined : PHONE_MESSAGE;
    case "bio": return value.length > 2000 ? "Bio must be 2000 characters or fewer." : undefined;
    default: return value.length > 255 ? "Must be 255 characters or fewer." : undefined;
  }
}

const toValues = (p: Profile): Values => ({ name: p.name, email: p.email, mobileNumber: p.mobileNumber, landline: p.landline, bio: p.bio, companyName: p.companyName, jobTitle: p.jobTitle, country: p.country });

function Photo({ src, name, className }: { src?: string; name: string; className: string }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  if (src && !broken) return <img src={src} alt="" onError={() => setBroken(true)} className={cn(className, "rounded-full object-cover")} />;
  return <span aria-hidden className={cn(className, "grid place-items-center rounded-full bg-lavender-strong font-semibold text-brand-deep")}>{name.trim().charAt(0).toUpperCase() || "?"}</span>;
}

function ProfileForm({ profile: initial }: { profile: Profile }) {
  const { reload } = useCurrentUser();
  const [saved, setSaved] = useState(initial);
  const [values, setValues] = useState(() => toValues(initial));
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ kind: "success" | "error"; text: string }>();
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!image) return setPreview(undefined);
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const savedValues = toValues(saved);
  const changed = KEYS.filter((k) => values[k].trim() !== savedValues[k].trim());
  const dirty = changed.length > 0 || image !== null;

  const change = (key: Key, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    setResult(undefined);
    if (errors[key]) setErrors((p) => ({ ...p, [key]: validate(key, next) }));
  };

  function pickImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) setResult({ kind: "error", text: "Only .png, .jpg, .jpeg and .webp images are allowed." });
    else if (file.size > MAX_IMAGE) setResult({ kind: "error", text: "Image must be 5 MB or smaller." });
    else {
      setImage(file);
      setResult(undefined);
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Partial<Record<Key, string>> = {};
    for (const k of KEYS) next[k] = validate(k, values);
    setErrors(next);
    const first = KEYS.find((k) => next[k]);
    if (first) {
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    // Only what changed is sent: the API updates just the fields it receives.
    const changes: ProfileChanges = {};
    for (const k of changed) changes[k] = values[k].trim();
    if (image) changes.image = image;
    setBusy(true);
    try {
      const done = await updateProfile(changes);
      setSaved(done.profile);
      setValues(toValues(done.profile));
      setImage(null);
      setErrors({});
      setResult({ kind: "success", text: done.message });
      reload(); // header + account menu show the new name / photo
    } catch (error) {
      setResult({ kind: "error", text: error instanceof Error ? error.message : "Unable to update your profile." });
    } finally {
      setBusy(false);
    }
  }

  const control = (key: Key, props: { type?: string; placeholder?: string; autoComplete?: string } = {}) => (
    <input
      id={key}
      name={key}
      value={values[key]}
      onChange={(e) => change(key, e.target.value)}
      onBlur={() => setErrors((p) => ({ ...p, [key]: validate(key, values) }))}
      aria-invalid={errors[key] ? true : undefined}
      aria-describedby={errors[key] ? `${key}-error` : undefined}
      className={inputClass(!!errors[key])}
      {...props}
    />
  );

  return (
    <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-5">
      <section className="pi-card flex flex-wrap items-center gap-4 p-5" aria-label="Profile photo">
        <Photo src={preview ?? saved.imageUrl} name={values.name} className="size-20 text-2xl" />
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-ink">{saved.name}</p>
          <p className="truncate text-sm text-ink-muted">{saved.email}</p>
          <input ref={fileInput} type="file" accept={IMAGE_TYPES.join(",")} onChange={pickImage} className="sr-only" aria-label="Profile photo" tabIndex={-1} />
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => fileInput.current?.click()}>
            <Camera aria-hidden /> {image ? "Choose another photo" : "Change photo"}
          </Button>
          <span className="ml-3 text-xs text-ink-muted">{image ? image.name : "PNG, JPG or WebP, up to 5 MB."}</span>
        </div>
      </section>

      <section className="pi-card p-5" aria-labelledby="pd-h">
        <h2 id="pd-h" className="text-base font-bold text-ink">Personal details</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field id="name" label="Name" required error={errors.name}>{control("name", { autoComplete: "name", placeholder: "John Doe" })}</Field>
          <Field id="email" label="Email" required error={errors.email}>{control("email", { type: "email", autoComplete: "email", placeholder: "you@company.com" })}</Field>
          <Field id="mobileNumber" label="Mobile number" required error={errors.mobileNumber}>{control("mobileNumber", { type: "tel", autoComplete: "tel", placeholder: "+91 8762389765" })}</Field>
          <Field id="landline" label="Landline" error={errors.landline}>{control("landline", { type: "tel", placeholder: "+91 1123456789" })}</Field>
          <Field id="bio" label="Bio" error={errors.bio} className="md:col-span-2">
            <textarea
              id="bio"
              name="bio"
              rows={4}
              maxLength={2000}
              value={values.bio}
              onChange={(e) => change("bio", e.target.value)}
              onBlur={() => setErrors((p) => ({ ...p, bio: validate("bio", values) }))}
              placeholder="Tell us a little about yourself"
              className={cn(inputClass(!!errors.bio), "h-auto resize-y py-2")}
            />
          </Field>
        </div>
      </section>

      <section className="pi-card p-5" aria-labelledby="cd-h">
        <h2 id="cd-h" className="text-base font-bold text-ink">Company details</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field id="companyName" label="Company name" error={errors.companyName}>{control("companyName", { autoComplete: "organization", placeholder: "Company name" })}</Field>
          <Field id="jobTitle" label="Job title" error={errors.jobTitle}>{control("jobTitle", { autoComplete: "organization-title", placeholder: "Job title" })}</Field>
          <Field id="country" label="Country" error={errors.country}>{control("country", { autoComplete: "country-name", placeholder: "Country" })}</Field>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!dirty || busy} aria-busy={busy}>{busy ? "Saving…" : "Save Changes"}</Button>
        {result && <Notice kind={result.kind}>{result.text}</Notice>}
      </div>
    </form>
  );
}

export function ProfilePage() {
  const { data, error } = useAsync(getProfile, []);
  if (error) return <Notice kind="error">We couldn't load your profile right now. Please try again later.</Notice>;
  if (!data) return <div aria-busy="true" aria-label="Loading profile" className="grid grid-cols-1 gap-5"><Skeleton className="h-28 rounded-xl" /><Skeleton className="h-72 rounded-xl" /></div>;
  return <ProfileForm profile={data} />;
}
