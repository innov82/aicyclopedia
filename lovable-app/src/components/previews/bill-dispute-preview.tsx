import { useEffect, useMemo, useState } from "react";

import {
  DISPUTE_REASONS,
  DISPUTE_REQUESTS,
  SAMPLE_BILL,
  buildBillDispute,
  emptyBillDispute,
  type BillDisputeInput,
} from "@/lib/previews/bill-dispute";
import { formatAmount } from "@/lib/previews/text";

import {
  AddRowButton,
  AreaField,
  CheckField,
  ChoiceField,
  Panel,
  PreviewFrame,
  RemoveRowButton,
  RowInput,
  TextField,
  TextOutput,
  WaitingNote,
} from "./parts";

export function BillDisputePreview() {
  const [input, setInput] = useState<BillDisputeInput>(emptyBillDispute);
  const [version, setVersion] = useState(0);
  // The date comes from the visitor's clock, so it is read after the page loads.
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }));
  }, []);

  const set = (patch: Partial<BillDisputeInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const setCharge = (index: number, patch: Partial<BillDisputeInput["charges"][number]>) =>
    set({ charges: input.charges.map((c, i) => (i === index ? { ...c, ...patch } : c)) });
  const load = (next: BillDisputeInput) => {
    setInput(next);
    setVersion((v) => v + 1);
  };

  const result = useMemo(() => buildBillDispute(input, today), [input, today]);

  return (
    <PreviewFrame
      product="Bill Dispute Helper"
      title="Draft a dispute letter and call notes"
      method="It fills a fixed template with your details. No AI model writes it, and it isn't legal advice."
      onSample={() => load(SAMPLE_BILL)}
      onClear={() => load(emptyBillDispute())}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="The bill">
          <TextField label="Your name" value={input.yourName} onChange={(yourName) => set({ yourName })} />
          <TextField label="Company that sent the bill" value={input.company} onChange={(company) => set({ company })} />
          <TextField
            label="Account or reference number"
            value={input.accountNumber}
            onChange={(accountNumber) => set({ accountNumber })}
          />
          <TextField
            label="Statement date"
            value={input.statementDate}
            onChange={(statementDate) => set({ statementDate })}
            placeholder="As printed on the bill"
          />
        </Panel>
        <Panel title="The charges" description="List the charges and tick the ones you're disputing.">
          <ul className="space-y-4">
            {input.charges.map((charge, index) => (
              <li key={index}>
                <div className="grid grid-cols-[minmax(0,1fr)_6.5rem_auto] items-center gap-2">
                  <RowInput
                    label={`Charge ${index + 1} description`}
                    value={charge.description}
                    onChange={(description) => setCharge(index, { description })}
                    placeholder="As written on the bill"
                  />
                  <RowInput
                    label={`Charge ${index + 1} amount`}
                    value={charge.amount}
                    onChange={(amount) => setCharge(index, { amount })}
                    placeholder="Amount"
                    numeric
                  />
                  <RemoveRowButton
                    label={`Remove charge ${index + 1}`}
                    onClick={() => set({ charges: input.charges.filter((_, i) => i !== index) })}
                  />
                </div>
                <CheckField
                  label={`I'm disputing charge ${index + 1}`}
                  checked={charge.disputed}
                  onChange={(disputed) => setCharge(index, { disputed })}
                />
              </li>
            ))}
          </ul>
          <AddRowButton
            onClick={() => set({ charges: [...input.charges, { description: "", amount: "", disputed: false }] })}
          >
            Add a charge
          </AddRowButton>
        </Panel>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Why you're disputing it">
          <ChoiceField
            legend="Main reason"
            value={input.reason}
            onChange={(reason) => set({ reason })}
            options={DISPUTE_REASONS}
          />
          <AreaField
            label="The facts, in your words"
            value={input.details}
            onChange={(details) => set({ details })}
            placeholder="Dates, what happened, who you've already spoken to"
          />
        </Panel>
        <Panel title="What you're asking for">
          <ChoiceField
            legend="Your request"
            value={input.request}
            onChange={(request) => set({ request })}
            options={DISPUTE_REQUESTS}
          />
        </Panel>
      </div>

      {!result.ready ? (
        <WaitingNote>
          Describe at least one charge you're disputing to see the letter and call notes, or load
          the example.
        </WaitingNote>
      ) : (
        <>
          <Panel title="Summary">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-accent p-4">
                <dt className="text-sm text-muted-foreground">In dispute</dt>
                <dd className="mt-1 font-display text-2xl font-semibold">{formatAmount(result.disputedTotal)}</dd>
              </div>
              <div className="rounded-xl bg-secondary p-4">
                <dt className="text-sm text-muted-foreground">All charges entered</dt>
                <dd className="mt-1 font-display text-2xl font-semibold">{formatAmount(result.billTotal)}</dd>
              </div>
            </dl>
            {result.missing.length > 0 && (
              <p role="status" className="text-muted-foreground">
                Still to fill in: {result.missing.join(", ")}. The drafts show a [bracketed] gap for
                each.
              </p>
            )}
          </Panel>
          <div className="grid gap-5 lg:grid-cols-2">
            <TextOutput
              key={`letter-${version}`}
              title="Dispute letter"
              description="A factual draft for you to edit and send yourself. Check every detail first."
              text={result.letter}
              filename="dispute-letter.txt"
              rows={24}
            />
            <TextOutput
              key={`calls-${version}`}
              title="Call notes"
              description="Keep this open during the call and fill in the blanks."
              text={result.callNotes}
              filename="call-notes.txt"
              rows={24}
            />
          </div>
        </>
      )}
    </PreviewFrame>
  );
}
