import { USE_MOCK, apiMessage, fileUrl, http, mock } from "@/lib/http";

/** Account screens: profile, password, subscriptions. Same API calls as the old panel's pages. */
const API = "/v1/user-panel";

const str = (v: unknown) => (typeof v === "string" ? v : "");
const rows = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null) : []);

// ---------------------------------------------------------------- profile
export interface Profile {
  name: string;
  email: string;
  mobileNumber: string;
  landline: string;
  bio: string;
  companyName: string;
  jobTitle: string;
  country: string;
  /** Uploaded photo, `undefined` when there is none. */
  imageUrl?: string;
}

/** What the form sends: only the fields that changed (+ the photo when a new one was picked). */
export type ProfileChanges = Partial<Omit<Profile, "imageUrl">> & { image?: File };

const MOCK_PROFILE: Profile = { name: "John Doe", email: "john@company.com", mobileNumber: "+918762389765", landline: "", bio: "", companyName: "Acme Chemicals", jobTitle: "Procurement Lead", country: "India" };

function toProfile(data: Record<string, unknown>): Profile {
  const image = str(data.Image).replace(/^\/+/, "");
  return {
    name: str(data.Name),
    email: str(data.Email),
    mobileNumber: str(data.MobileNumber),
    landline: str(data.Landline),
    bio: str(data.Bio).trim(),
    companyName: str(data.CompanyName),
    jobTitle: str(data.JobTitle),
    country: str(data.Country),
    imageUrl: image.startsWith("uploaded-files/") ? fileUrl(image) : undefined,
  };
}

/** `GET /profile`. */
export async function getProfile(): Promise<Profile> {
  if (USE_MOCK) return mock(MOCK_PROFILE);
  const { data } = await http.get(`${API}/profile`);
  return toProfile(data?.data ?? {});
}

/** `POST /profile` (multipart; the photo is the `Image` file). Rejects with the API's message, e.g. "Email Id already Exists". */
export async function updateProfile(changes: ProfileChanges): Promise<{ message: string; profile: Profile }> {
  if (USE_MOCK) return mock({ message: "Profile updated successfully", profile: { ...MOCK_PROFILE, ...changes, imageUrl: undefined } });
  const form = new FormData();
  const fields: [keyof ProfileChanges, string][] = [
    ["name", "Name"], ["mobileNumber", "MobileNumber"], ["landline", "Landline"], ["email", "Email"],
    ["bio", "Bio"], ["companyName", "CompanyName"], ["jobTitle", "JobTitle"], ["country", "Country"],
  ];
  for (const [key, apiName] of fields) if (changes[key] !== undefined) form.append(apiName, String(changes[key]));
  if (changes.image) form.append("Image", changes.image);
  try {
    const { data } = await http.post(`${API}/profile`, form);
    return { message: str(data?.message) || "Profile updated successfully", profile: toProfile(data?.data ?? {}) };
  } catch (error) {
    throw new Error(apiMessage(error, "Unable to update your profile right now. Please try again later."));
  }
}

// --------------------------------------------------------------- password
/** `POST /change-password`. Rejects with the API's message, e.g. "Old password incorrect". */
export async function changePassword(oldPassword: string, newPassword: string): Promise<string> {
  if (USE_MOCK) return mock("Password changed successfully");
  try {
    const { data } = await http.post(`${API}/change-password`, { OldPassword: oldPassword, NewPassword: newPassword });
    return str(data?.message) || "Password changed successfully";
  } catch (error) {
    throw new Error(apiMessage(error, "Unable to change the password right now. Please try again later."));
  }
}

// ---------------------------------------------------------- subscriptions
export interface SubscriptionSummary {
  activeCount: number;
  expiredCount: number;
}
export interface SubscriptionItem {
  id: string;
  productName: string;
  categoryName: string;
  locationName: string;
  /** Slug of the product page in the new UI; empty when the product has no URL. */
  slug: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}
export interface SubscriptionRequestRow {
  id: string;
  message: string;
  statusLabel: string;
  createdDate: string;
}
export interface Paged<T> {
  items: T[];
  total: number;
}
export interface ProductOption {
  id: number;
  name: string;
}
export interface LocationOption {
  id: number;
  name: string;
}

/** `GET /manage-subscription/summary`. */
export async function getSubscriptionSummary(): Promise<SubscriptionSummary> {
  if (USE_MOCK) return mock({ activeCount: 6, expiredCount: 1 });
  const { data } = await http.get(`${API}/manage-subscription/summary`);
  return { activeCount: Number(data?.data?.activeCount) || 0, expiredCount: Number(data?.data?.expiredCount) || 0 };
}

/** `GET /manage-subscription/subscriptions`: one page, active first. `search` may be "active", "expired" or part of a product name. */
export async function getMySubscriptions(page: number, limit: number, search: string): Promise<Paged<SubscriptionItem>> {
  if (USE_MOCK) return mock({ items: [], total: 0 });
  const { data } = await http.get(`${API}/manage-subscription/subscriptions`, { params: { page, limit, ...(search ? { search } : {}) } });
  const items = rows(data?.data?.items)
    .map((r): SubscriptionItem => ({
      id: String(r.id ?? ""),
      productName: str(r.productName),
      categoryName: str(r.categoryName),
      locationName: str(r.locationName),
      slug: str(r.productUrl),
      startDate: str(r.startDate),
      endDate: str(r.endDate),
      isActive: r.isActive === true,
    }))
    .filter((i) => i.id && i.productName);
  return { items, total: Number(data?.data?.total) || 0 };
}

/** `GET /manage-subscription/requests`: the requests the user raised, newest first. */
export async function getMySubscriptionRequests(page: number, limit: number): Promise<Paged<SubscriptionRequestRow>> {
  if (USE_MOCK) return mock({ items: [], total: 0 });
  const { data } = await http.get(`${API}/manage-subscription/requests`, { params: { page, limit } });
  const items = rows(data?.data?.items)
    .map((r) => ({ id: String(r.id ?? ""), message: str(r.message), statusLabel: str(r.statusLabel) || "New", createdDate: str(r.createdDate) }))
    .filter((r) => r.id);
  return { items, total: Number(data?.data?.total) || items.length };
}

/** Products whose name contains `text` (3+ letters): `GET /search/global`. No match = empty list. */
export async function searchProductsToRequest(text: string): Promise<ProductOption[]> {
  if (USE_MOCK) return mock([{ id: 1, name: `${text} (sample)` }], 200);
  try {
    const { data } = await http.get(`${API}/search/global`, { params: { searchText: text } });
    return rows(data?.data?.Products)
      .map((r) => ({ id: Number(r.ProductID ?? r.ProductId), name: str(r.Name) }))
      .filter((p) => p.id > 0 && p.name);
  } catch (error) {
    if (typeof error === "object" && error !== null && "response" in error && (error as { response?: { status?: number } }).response?.status === 404) return [];
    throw error;
  }
}

/** Places a product is tracked in: `GET /location-by-product`. */
export async function getLocationsToRequest(productId: number): Promise<LocationOption[]> {
  if (USE_MOCK) return mock([{ id: 1, name: "China" }, { id: 2, name: "India" }], 200);
  const { data } = await http.get(`${API}/location-by-product`, { params: { productId } });
  return rows(data?.data)
    .map((r) => ({ id: Number(r.CountryId ?? r.CountryID), name: str(r.CountryName) || str(r.CountryShortName) }))
    .filter((l) => l.id > 0 && l.name);
}

/** `POST /request-subscription` for a product, with a location or without. Returns the API's confirmation. */
export async function requestSubscription(productId: number, locationId?: number): Promise<string> {
  if (USE_MOCK) return mock("Your request has been received.");
  try {
    const { data } = await http.post(`${API}/request-subscription`, locationId ? { productId, locationId } : { productId });
    return str(data?.message) || "Your request has been received.";
  } catch (error) {
    throw new Error(apiMessage(error, "We could not send your request right now. Please try again."));
  }
}
