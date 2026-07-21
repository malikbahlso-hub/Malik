import { z } from "zod";

export const quoteItemSchema = z.object({
  description: z.string().trim().min(1, "Beschreibung wird benötigt"),
  quantity: z.string().trim().min(1),
  unitPrice: z.string().trim().min(1),
});

export const quoteSchema = z.object({
  leadId: z.string().trim().min(1, "Lead wird benötigt"),
  validUntil: z.string().trim().optional().or(z.literal("")),
  itemsJson: z.string().trim().min(1, "Mindestens eine Position wird benötigt"),
});

export function parseQuoteItems(itemsJson: string) {
  let raw: unknown;
  try {
    raw = JSON.parse(itemsJson);
  } catch {
    return null;
  }
  const result = z.array(quoteItemSchema).min(1).safeParse(raw);
  return result.success ? result.data : null;
}
