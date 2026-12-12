import { Bell } from "lucide-react";
import type { ReactNode } from "react";
import type { ProductId } from "@/config/products";

function EmailArt() {
  return (
    <div className="rounded-lg border bg-background text-xs">
      <dl className="grid grid-cols-[4.5rem_1fr] gap-y-1.5 border-b p-4">
        <dt className="text-muted-foreground">From</dt>
        <dd className="truncate font-mono">hello@yourdomain.example</dd>
        <dt className="text-muted-foreground">To</dt>
        <dd className="truncate font-mono">user@example.com</dd>
        <dt className="text-muted-foreground">Subject</dt>
        <dd className="truncate font-medium">Verify your email</dd>
      </dl>
      <div className="p-4">
        <p className="text-muted-foreground">Your verification code</p>
        <p className="mt-2 font-mono text-2xl tracking-[0.3em]">123456</p>
      </div>
    </div>
  );
}

function SmsArt() {
  return (
    <div className="space-y-2 text-xs">
      <p className="w-fit max-w-[85%] rounded-lg rounded-bl-sm border bg-background px-3 py-2">Your code is 123456.</p>
      <p className="w-fit max-w-[85%] rounded-lg rounded-bl-sm border bg-background px-3 py-2">Your order has shipped.</p>
    </div>
  );
}

function WhatsAppArt() {
  return (
    <div className="ml-auto w-[88%] rounded-lg rounded-br-sm border bg-background text-xs">
      <p className="px-3 py-2.5">
        Hi <span className="rounded-sm bg-secondary px-1 font-mono">{"{{name}}"}</span>, your booking is confirmed.
      </p>
      <p className="border-t py-2 text-center text-muted-foreground">View booking</p>
    </div>
  );
}

function PushArt() {
  return (
    <div className="relative pb-3">
      <div className="absolute inset-x-4 bottom-0 h-8 rounded-lg border bg-background" />
      <div className="relative flex gap-3 rounded-lg border bg-background p-3 text-xs">
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary">
          <Bell aria-hidden className="size-4" />
        </span>
        <span>
          <span className="block font-medium">Your app</span>
          <span className="block text-muted-foreground">A new sign-in to your account</span>
        </span>
      </div>
    </div>
  );
}

export const channelArt: Record<ProductId, () => ReactNode> = { email: EmailArt, sms: SmsArt, whatsapp: WhatsAppArt, push: PushArt };
