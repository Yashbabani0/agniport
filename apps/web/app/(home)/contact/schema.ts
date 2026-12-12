import { inquiryCategories, type InquiryId } from "@/config/contact";

export interface ContactValues {
  name: string;
  email: string;
  company: string;
  category: InquiryId;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export interface ContactState {
  status: "idle" | "success" | "invalid" | "error";
  errors: ContactErrors;
  values: ContactValues;
}

export const emptyValues: ContactValues = { name: "", email: "", company: "", category: "general", message: "" };
export const initialState: ContactState = { status: "idle", errors: {}, values: emptyValues };

export function parseContact(data: FormData): { values: ContactValues; errors: ContactErrors } {
  const read = (key: string) => String(data.get(key) ?? "").trim();
  const category = inquiryCategories.find((c) => c.id === read("category"))?.id;
  const values: ContactValues = {
    name: read("name"),
    email: read("email"),
    company: read("company"),
    category: category ?? "general",
    message: read("message"),
  };
  const errors: ContactErrors = {};
  if (!values.name || values.name.length > 100) errors.name = "Enter your name (up to 100 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 254) errors.email = "Enter a valid email address.";
  if (values.company.length > 120) errors.company = "Keep the company name under 120 characters.";
  if (!category) errors.category = "Choose a category.";
  if (values.message.length < 10 || values.message.length > 5000) errors.message = "Write between 10 and 5,000 characters.";
  return { values, errors };
}
