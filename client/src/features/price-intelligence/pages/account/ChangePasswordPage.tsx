import { useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, Lock } from "lucide-react";
import { Button, cn } from "@procure-resource/ui";
import { Field, inputClass } from "@/features/price-intelligence/components/common/Field";
import { Notice } from "@/features/price-intelligence/components/common/Notice";
import { changePassword } from "@/features/price-intelligence/services/account";

type Key = "oldPassword" | "newPassword" | "confirmPassword";
type Values = Record<Key, string>;
const KEYS: Key[] = ["oldPassword", "newPassword", "confirmPassword"];
const EMPTY: Values = { oldPassword: "", newPassword: "", confirmPassword: "" };

/** Same rules as the old panel: 6+ characters with a lowercase letter, an uppercase letter and a number. */
const RULES = [
  { label: "At least 6 characters", test: (v: string) => v.length >= 6 },
  { label: "An uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "A lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { label: "A number", test: (v: string) => /\d/.test(v) },
];

function validate(key: Key, v: Values): string | undefined {
  const value = v[key];
  if (value.trim() === "") return "This value is required.";
  if (key === "newPassword" && !RULES.every((r) => r.test(value))) return "Password must be at least 6 characters with an uppercase letter, a lowercase letter and a number.";
  if (key === "confirmPassword" && value !== v.newPassword) return "Passwords do not match.";
  return undefined;
}

const LABELS: Record<Key, string> = { oldPassword: "Current password", newPassword: "New password", confirmPassword: "Confirm new password" };

export function ChangePasswordPage() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ kind: "success" | "error"; text: string }>();

  const complete = KEYS.every((k) => values[k].trim() !== "");

  const change = (key: Key, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    setResult(undefined);
    // After a field has failed, re-check it as the user types; the new password also changes the confirmation.
    setErrors((prev) => ({
      ...prev,
      ...(prev[key] ? { [key]: validate(key, next) } : {}),
      ...(key === "newPassword" && prev.confirmPassword ? { confirmPassword: validate("confirmPassword", next) } : {}),
    }));
  };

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
    setBusy(true);
    try {
      setResult({ kind: "success", text: await changePassword(values.oldPassword, values.newPassword) });
      setValues(EMPTY);
      setErrors({});
    } catch (error) {
      setResult({ kind: "error", text: error instanceof Error ? error.message : "Unable to change the password." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_280px]">
      <section className="pi-card p-6" aria-labelledby="pw-h">
        <h2 id="pw-h" className="text-base font-bold text-ink">Update your password</h2>
        <p className="mb-5 mt-0.5 text-sm text-ink-muted">Choose a new password you do not use anywhere else.</p>
        <form noValidate onSubmit={submit} className="grid max-w-md gap-4">
          {KEYS.map((key) => (
            <Field key={key} id={key} label={LABELS[key]} required error={errors[key]}>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
                <input
                  id={key}
                  name={key}
                  type={shown ? "text" : "password"}
                  value={values[key]}
                  onChange={(e) => change(key, e.target.value)}
                  onBlur={() => setErrors((p) => ({ ...p, [key]: validate(key, values) }))}
                  autoComplete={key === "oldPassword" ? "current-password" : "new-password"}
                  placeholder="••••••••"
                  aria-invalid={errors[key] ? true : undefined}
                  aria-describedby={errors[key] ? `${key}-error` : undefined}
                  className={cn(inputClass(!!errors[key]), "pl-9 pr-10")}
                />
                {key === "oldPassword" && (
                  <button type="button" onClick={() => setShown((s) => !s)} aria-label={shown ? "Hide passwords" : "Show passwords"} aria-pressed={shown} className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-ink-muted hover:bg-surface-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40">
                    {shown ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </button>
                )}
              </div>
            </Field>
          ))}
          {result && <Notice kind={result.kind}>{result.text}</Notice>}
          <Button type="submit" disabled={!complete || busy} aria-busy={busy} className="w-full sm:w-fit">
            {busy ? "Changing…" : "Change Password"}
          </Button>
        </form>
      </section>

      <aside className="pi-card h-fit bg-lavender/60 p-5" aria-label="Password rules">
        <p className="pi-eyebrow text-brand">Your new password needs</p>
        <ul className="mt-3 space-y-2">
          {RULES.map((r) => {
            const ok = r.test(values.newPassword);
            return (
              <li key={r.label} className={cn("flex items-center gap-2 text-sm", ok ? "text-emerald-700" : "text-ink-muted")}>
                <span className={cn("grid size-4 place-items-center rounded-full", ok ? "bg-emerald-600 text-white" : "border border-strong")} aria-hidden>
                  {ok && <Check className="size-3" />}
                </span>
                {r.label}
                <span className="sr-only">{ok ? "(done)" : "(not yet)"}</span>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
