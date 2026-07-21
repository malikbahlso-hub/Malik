"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionState } from "@/app/(auth)/actions";

type Item = { description: string; quantity: string; unitPrice: string };

const emptyItem: Item = { description: "", quantity: "1", unitPrice: "0" };

export function QuoteForm({
  action,
  leads,
  fixedLeadId,
  defaultValidUntil,
  defaultItems,
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  leads: { id: string; title: string }[];
  fixedLeadId?: string;
  defaultValidUntil?: string;
  defaultItems?: Item[];
}) {
  const [state, formAction] = useActionState(action, null);
  const [items, setItems] = useState<Item[]>(defaultItems?.length ? defaultItems : [emptyItem]);

  const total = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0,
  );

  function updateItem(index: number, field: keyof Item, value: string) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  return (
    <form action={formAction} className="max-w-2xl space-y-4">
      {fixedLeadId ? (
        <input type="hidden" name="leadId" value={fixedLeadId} />
      ) : (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Lead
          </span>
          <select
            name="leadId"
            required
            defaultValue=""
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value="" disabled>
              Lead wählen…
            </option>
            {leads.map((lead) => (
              <option key={lead.id} value={lead.id}>
                {lead.title}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="block max-w-xs">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Gültig bis
        </span>
        <input
          name="validUntil"
          type="date"
          defaultValue={defaultValidUntil}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        />
      </label>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Positionen
        </span>
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex gap-2">
              <input
                required
                placeholder="Beschreibung"
                value={item.description}
                onChange={(e) => updateItem(index, "description", e.target.value)}
                className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Menge"
                value={item.quantity}
                onChange={(e) => updateItem(index, "quantity", e.target.value)}
                className="w-24 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Einzelpreis"
                value={item.unitPrice}
                onChange={(e) => updateItem(index, "unitPrice", e.target.value)}
                className="w-32 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}
                disabled={items.length === 1}
                className="rounded-md border border-zinc-300 px-3 text-sm text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setItems((prev) => [...prev, { ...emptyItem }])}
          className="mt-2 text-sm font-medium text-zinc-600 hover:underline dark:text-zinc-400"
        >
          + Position hinzufügen
        </button>
      </div>

      <div className="text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        Gesamt: {total.toLocaleString("de-DE", { minimumFractionDigits: 2 })} €
      </div>

      <input type="hidden" name="itemsJson" value={JSON.stringify(items)} />

      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <SubmitButton>Speichern</SubmitButton>
    </form>
  );
}
