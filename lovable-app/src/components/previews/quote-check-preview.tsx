import { useMemo, useState } from "react";

import { formatAmount } from "@/lib/previews/text";
import {
  SAMPLE_QUOTES,
  buildQuoteCheckText,
  compareQuotes,
  emptyQuote,
  type ParsedLine,
  type QuoteInput,
} from "@/lib/previews/quote-check";

import {
  AddRowButton,
  NumberedList,
  Panel,
  PreviewFrame,
  RemoveRowButton,
  RowInput,
  TextField,
  TextOutput,
  WaitingNote,
} from "./parts";

function QuoteForm({
  side,
  quote,
  onChange,
}: {
  side: "A" | "B";
  quote: QuoteInput;
  onChange: (next: QuoteInput) => void;
}) {
  const set = (patch: Partial<QuoteInput>) => onChange({ ...quote, ...patch });
  const setLine = (index: number, patch: Partial<QuoteInput["lines"][number]>) =>
    set({ lines: quote.lines.map((line, i) => (i === index ? { ...line, ...patch } : line)) });

  return (
    <Panel title={`Quote ${side}`}>
      <TextField
        label="Contractor"
        value={quote.contractor}
        onChange={(contractor) => set({ contractor })}
        placeholder="Name on the quote"
      />
      <div>
        <p className="text-sm font-semibold">Line items</p>
        <ul className="mt-1.5 space-y-2">
          {quote.lines.map((line, index) => (
            <li key={index} className="grid grid-cols-[minmax(0,1fr)_6.5rem_auto] items-center gap-2">
              <RowInput
                label={`Quote ${side} item ${index + 1} description`}
                value={line.description}
                onChange={(description) => setLine(index, { description })}
                placeholder="What it covers"
              />
              <RowInput
                label={`Quote ${side} item ${index + 1} price`}
                value={line.amount}
                onChange={(amount) => setLine(index, { amount })}
                placeholder="Price"
                numeric
              />
              <RemoveRowButton
                label={`Remove quote ${side} item ${index + 1}`}
                onClick={() => set({ lines: quote.lines.filter((_, i) => i !== index) })}
              />
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <AddRowButton onClick={() => set({ lines: [...quote.lines, { description: "", amount: "" }] })}>
            Add an item to quote {side}
          </AddRowButton>
        </div>
      </div>
      <TextField
        label="Total on the quote"
        value={quote.statedTotal}
        onChange={(statedTotal) => set({ statedTotal })}
        numeric
        hint="Leave empty to use the sum of the items."
      />
      <TextField label="Start and finish dates" value={quote.timeline} onChange={(timeline) => set({ timeline })} />
      <TextField label="Warranty" value={quote.warranty} onChange={(warranty) => set({ warranty })} />
      <TextField label="Payment terms" value={quote.paymentTerms} onChange={(paymentTerms) => set({ paymentTerms })} />
      <TextField label="What it says is excluded" value={quote.exclusions} onChange={(exclusions) => set({ exclusions })} />
    </Panel>
  );
}

function LineCell({ line }: { line: ParsedLine | null }) {
  if (!line) return <span className="text-muted-foreground">Not listed</span>;
  return (
    <>
      <span className="block">{line.description}</span>
      <span className="block font-mono text-sm text-muted-foreground">
        {line.amount === null ? "No price" : formatAmount(line.amount)}
      </span>
    </>
  );
}

export function QuoteCheckPreview() {
  const [project, setProject] = useState("");
  const [a, setA] = useState<QuoteInput>(emptyQuote);
  const [b, setB] = useState<QuoteInput>(emptyQuote);
  const [version, setVersion] = useState(0);
  const result = useMemo(() => compareQuotes(a, b), [a, b]);
  const [sumA, sumB] = result.summaries;

  const load = (next: { project: string; a: QuoteInput; b: QuoteInput }) => {
    setProject(next.project);
    setA(next.a);
    setB(next.b);
    setVersion((v) => v + 1);
  };

  return (
    <PreviewFrame
      product="Quote Check"
      title="Compare two quotes side by side"
      method="It lines up similar items using fixed matching rules, not an AI model, so check the pairs it makes."
      onSample={() => load(SAMPLE_QUOTES)}
      onClear={() => load({ project: "", a: emptyQuote(), b: emptyQuote() })}
    >
      <Panel title="The job">
        <TextField
          label="What the quotes are for"
          value={project}
          onChange={setProject}
          placeholder="For example: replace the roof"
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <QuoteForm side="A" quote={a} onChange={setA} />
        <QuoteForm side="B" quote={b} onChange={setB} />
      </div>

      {!result.ready ? (
        <WaitingNote>
          Add at least one item to each quote to see the comparison, or load the example.
        </WaitingNote>
      ) : (
        <>
          <Panel title="Side by side" description="Items with similar wording share a row. Items only one quote lists are at the bottom.">
            <dl className="grid gap-3 sm:grid-cols-3">
              {[sumA, sumB].map((s, index) => (
                <div key={index} className="rounded-xl bg-secondary p-4">
                  <dt className="text-sm text-muted-foreground">{s.name}</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold">
                    {s.comparisonTotal === null ? "No total" : formatAmount(s.comparisonTotal)}
                  </dd>
                  {s.gap !== null && (
                    <dd className="mt-1 text-sm text-muted-foreground">
                      Items add up to {formatAmount(s.lineSum)}
                    </dd>
                  )}
                </div>
              ))}
              <div className="rounded-xl bg-accent p-4">
                <dt className="text-sm text-muted-foreground">Difference (B minus A)</dt>
                <dd className="mt-1 font-display text-2xl font-semibold">
                  {result.totalDifference === null ? "Needs both totals" : formatAmount(result.totalDifference)}
                </dd>
              </div>
            </dl>
            <div className="overflow-x-auto rounded-xl border" tabIndex={0} role="region" aria-label="Line item comparison">
              <table className="w-full min-w-[32rem] text-left">
                <thead className="bg-secondary text-sm">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">{sumA.name}</th>
                    <th scope="col" className="px-4 py-3 font-semibold">{sumB.name}</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">B minus A</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {result.rows.map((row, index) => (
                    <tr key={index} className="align-top">
                      <td className="px-4 py-3"><LineCell line={row.a} /></td>
                      <td className="px-4 py-3"><LineCell line={row.b} /></td>
                      <td className="px-4 py-3 text-right font-mono text-sm">
                        {row.difference === null ? "—" : formatAmount(row.difference)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
          <div className="grid gap-5 lg:grid-cols-2">
            {[sumA, sumB].map((s, index) => (
              <Panel key={index} title={`Questions for ${s.name}`}>
                <NumberedList items={result.questions[index === 0 ? 0 : 1]} />
              </Panel>
            ))}
          </div>
          <TextOutput
            key={version}
            title="Comparison as text"
            description="Edit it, then copy or download it for your notes or an email."
            text={buildQuoteCheckText(project, result)}
            filename="quote-comparison.txt"
          />
        </>
      )}
    </PreviewFrame>
  );
}
