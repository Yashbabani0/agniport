"use client";

import Link from "next/link";
import { useActionState, useId, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { inquiryCategories } from "@/config/contact";
import { cn } from "@/lib/cn";
import { sendContact } from "./actions";
import { initialState } from "./schema";

const control = "mt-2 w-full rounded-md border border-field-border bg-background px-3.5 py-2.5 text-base aria-invalid:border-destructive";

function Field({ label, error, children }: { label: string; error?: string; children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-error` : undefined })}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initialState);
  const { values, errors } = state;

  return (
    // Keyed on the result so fields pick up the values the server sent back.
    <form key={JSON.stringify(values) + state.status} action={action} className="grid gap-5 sm:grid-cols-2">
      <Field label="Name" error={errors.name}>
        {(p) => <input {...p} name="name" defaultValue={values.name} required maxLength={100} autoComplete="name" className={control} />}
      </Field>
      <Field label="Email" error={errors.email}>
        {(p) => <input {...p} name="email" type="email" defaultValue={values.email} required maxLength={254} autoComplete="email" className={control} />}
      </Field>
      <Field label="Company name (optional)" error={errors.company}>
        {(p) => <input {...p} name="company" defaultValue={values.company} maxLength={120} autoComplete="organization" className={control} />}
      </Field>
      <Field label="Inquiry category" error={errors.category}>
        {(p) => (
          <select {...p} name="category" defaultValue={values.category} className={control}>
            {inquiryCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        )}
      </Field>
      <div className="sm:col-span-2">
        <Field label="Message" error={errors.message}>
          {(p) => <textarea {...p} name="message" defaultValue={values.message} required minLength={10} maxLength={5000} rows={6} className={control} />}
        </Field>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className={cn(buttonVariants(), "w-full sm:w-auto")}>
          {pending ? "Sending message…" : "Send message"}
        </button>
        <p role="status" className="mt-4 text-sm">
          {state.status === "success" ? <span className="text-success">Message sent.</span> : null}
          {state.status === "error" ? <span className="text-destructive">Your message was not sent. Your text is still here, so try again in a moment.</span> : null}
          {state.status === "invalid" ? <span className="text-destructive">Check the highlighted fields.</span> : null}
        </p>
        <p className="text-sm text-muted-foreground">
          We use these details to respond to you. See the <Link href="/privacy" className="underline underline-offset-4">Privacy Policy</Link>.
        </p>
      </div>
    </form>
  );
}
