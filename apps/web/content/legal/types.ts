export interface LegalDocument {
  slug: "privacy" | "terms" | "cookies" | "refund";
  title: string;
  description: string;
  lastUpdated: string;
  /** Set to true only after the owner (ideally with counsel) has approved the text. */
  reviewed: boolean;
  sections: {
    id: string;
    title: string;
    body: string[];
    /** Open question for the owner. Shown on the page until the document is reviewed. */
    openItem?: string;
  }[];
}
