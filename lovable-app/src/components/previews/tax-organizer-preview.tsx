import { useMemo, useState } from "react";

import {
  TAX_SITUATIONS,
  buildTaxChecklist,
  emptyTaxOrganizer,
  type DocStatus,
  type TaxOrganizerInput,
} from "@/lib/previews/tax-organizer";

import { AreaField, CheckField, ChoiceField, Panel, PreviewFrame, TextField, TextOutput } from "./parts";

const STATUS_OPTIONS: readonly { id: DocStatus; label: string }[] = [
  { id: "have", label: "Have it" },
  { id: "need", label: "Still to get" },
  { id: "skip", label: "Doesn't apply" },
];

const SAMPLE: TaxOrganizerInput = {
  taxYear: "2026",
  situations: ["employed", "self-employed", "homeowner"],
  statuses: { w2: "have", "prior-return": "have", "1098": "have" },
  notes: "Started freelancing in September.",
};

export function TaxOrganizerPreview() {
  const [input, setInput] = useState<TaxOrganizerInput>(emptyTaxOrganizer);
  const [version, setVersion] = useState(0);
  const set = (patch: Partial<TaxOrganizerInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const load = (next: TaxOrganizerInput) => {
    setInput(next);
    setVersion((v) => v + 1);
  };
  const result = useMemo(() => buildTaxChecklist(input), [input]);

  return (
    <PreviewFrame
      product="TaxGPT"
      title="Build your document checklist"
      method="It uses a fixed list of documents commonly gathered for US federal returns, not an AI model. It isn't tax advice or a complete list; your preparer or the IRS instructions decide what you need."
      onSample={() => load(SAMPLE)}
      onClear={() => load(emptyTaxOrganizer())}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Your year" description="Tick everything that applied.">
          <TextField label="Tax year" value={input.taxYear} onChange={(taxYear) => set({ taxYear })} numeric />
          <div>
            {TAX_SITUATIONS.map((situation) => (
              <CheckField
                key={situation.id}
                label={situation.label}
                checked={input.situations.includes(situation.id)}
                onChange={(checked) =>
                  set({
                    situations: checked
                      ? [...input.situations, situation.id]
                      : input.situations.filter((id) => id !== situation.id),
                  })
                }
              />
            ))}
          </div>
          <AreaField
            label="Notes for your preparer"
            value={input.notes}
            onChange={(notes) => set({ notes })}
            placeholder="Anything unusual about the year"
          />
        </Panel>
        <Panel
          title="Your documents"
          description={`${result.have.length} in hand, ${result.need.length} still to get.`}
        >
          <ul className="divide-y">
            {result.items.map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <ChoiceField
                  legend={item.label}
                  value={item.status}
                  onChange={(status) => set({ statuses: { ...input.statuses, [item.id]: status } })}
                  options={STATUS_OPTIONS}
                  inline
                />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <TextOutput
        key={version}
        title="Summary for your preparer"
        description="Edit it, then copy or download it."
        text={result.summary}
        filename="tax-paperwork-summary.txt"
        rows={18}
      />
    </PreviewFrame>
  );
}
