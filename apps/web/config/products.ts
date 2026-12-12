import { byStatus } from "./site";

export type ProductId = "email" | "sms" | "whatsapp" | "push";

export interface Product {
  id: ProductId;
  name: string;
  menuName: string;
  description: string;
  status: string;
  menuStatus: string;
  available: boolean;
}

const soon = { status: "Coming Soon", menuStatus: "Coming Soon", available: false } as const;

export const products: readonly Product[] = [
  {
    id: "email",
    name: "Transactional Email",
    menuName: "Transactional Email",
    description:
      "Developer-first email APIs for transactional messages, notifications, authentication emails and application communications.",
    status: byStatus("Coming in V1", "Available"),
    menuStatus: "V1",
    available: byStatus(false, true),
  },
  {
    id: "sms",
    name: "SMS",
    menuName: "SMS",
    description: "Programmable SMS infrastructure for notifications and application messaging.",
    ...soon,
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    menuName: "WhatsApp",
    description: "Business messaging infrastructure through programmable APIs.",
    ...soon,
  },
  {
    id: "push",
    name: "App Push",
    menuName: "App Push",
    description: "Push notification infrastructure for mobile and web applications.",
    ...soon,
  },
];
