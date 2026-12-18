import { useMemo, useState } from "react";

import {
  FLEXIBILITY_OPTIONS,
  SAMPLE_TRIP,
  buildPointsBrief,
  emptyPointsBrief,
  type PointsBriefInput,
} from "@/lib/previews/points-brief";

import {
  AddRowButton,
  AreaField,
  ChoiceField,
  NumberedList,
  Panel,
  PreviewFrame,
  RemoveRowButton,
  RowInput,
  TextField,
  TextOutput,
  WaitingNote,
} from "./parts";

export function PointsBriefPreview() {
  const [input, setInput] = useState<PointsBriefInput>(emptyPointsBrief);
  const [version, setVersion] = useState(0);
  const set = (patch: Partial<PointsBriefInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const setBalance = (index: number, patch: Partial<PointsBriefInput["balances"][number]>) =>
    set({ balances: input.balances.map((b, i) => (i === index ? { ...b, ...patch } : b)) });
  const load = (next: PointsBriefInput) => {
    setInput(next);
    setVersion((v) => v + 1);
  };
  const result = useMemo(() => buildPointsBrief(input), [input]);

  return (
    <PreviewFrame
      product="PointsGPT"
      title="Build a trip planning brief"
      method="It arranges your own details into a brief and a search checklist using a fixed template, not an AI model. It doesn't know award availability, transfer ratios or program rules; you check those on each program's site."
      onSample={() => load(SAMPLE_TRIP)}
      onClear={() => load(emptyPointsBrief())}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Your balances" description="Name each program as you know it.">
          <ul className="space-y-2">
            {input.balances.map((balance, index) => (
              <li key={index} className="grid grid-cols-[minmax(0,1fr)_7rem_auto] items-center gap-2">
                <RowInput
                  label={`Balance ${index + 1} program`}
                  value={balance.program}
                  onChange={(program) => setBalance(index, { program })}
                  placeholder="Program"
                />
                <RowInput
                  label={`Balance ${index + 1} points`}
                  value={balance.amount}
                  onChange={(amount) => setBalance(index, { amount })}
                  placeholder="Points"
                  numeric
                />
                <RemoveRowButton
                  label={`Remove balance ${index + 1}`}
                  onClick={() => set({ balances: input.balances.filter((_, i) => i !== index) })}
                />
              </li>
            ))}
          </ul>
          <AddRowButton onClick={() => set({ balances: [...input.balances, { program: "", amount: "" }] })}>
            Add a balance
          </AddRowButton>
        </Panel>
        <Panel title="Your trip">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Leaving from" value={input.from} onChange={(from) => set({ from })} />
            <TextField label="Going to" value={input.to} onChange={(to) => set({ to })} />
          </div>
          <TextField label="When" value={input.when} onChange={(when) => set({ when })} placeholder="Dates or a month" />
          <ChoiceField
            legend="How flexible are the dates?"
            value={input.flexibility}
            onChange={(flexibility) => set({ flexibility })}
            options={FLEXIBILITY_OPTIONS}
            inline
          />
          <TextField label="Who's travelling" value={input.travelers} onChange={(travelers) => set({ travelers })} placeholder="For example: 2 adults" />
          <TextField label="Cabin or room preference" value={input.cabin} onChange={(cabin) => set({ cabin })} />
          <AreaField label="What matters most" value={input.priorities} onChange={(priorities) => set({ priorities })} rows={2} />
        </Panel>
      </div>

      {!result.ready ? (
        <WaitingNote>
          Add a destination and at least one balance to see your brief, or load the example.
        </WaitingNote>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="Your search checklist" description="Steps to run yourself, largest balance first.">
            <NumberedList items={result.checklist} />
          </Panel>
          <TextOutput
            key={version}
            title="Trip brief"
            description="Edit it, then copy or download it."
            text={result.brief}
            filename="trip-brief.txt"
            rows={20}
          />
        </div>
      )}
    </PreviewFrame>
  );
}
