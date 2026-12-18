import { useMemo, useState } from "react";

import {
  HOA_OPTIONS,
  SAMPLE_PERMIT,
  WHO_OPTIONS,
  WORK_TYPES,
  buildPermitIntake,
  emptyPermitIntake,
  type PermitIntakeInput,
} from "@/lib/previews/permit-intake";

import {
  AreaField,
  CheckField,
  ChoiceField,
  NumberedList,
  Panel,
  PreviewFrame,
  TextField,
  TextOutput,
  WaitingNote,
} from "./parts";

export function PermitIntakePreview() {
  const [input, setInput] = useState<PermitIntakeInput>(emptyPermitIntake);
  const [version, setVersion] = useState(0);
  const set = (patch: Partial<PermitIntakeInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const load = (next: PermitIntakeInput) => {
    setInput(next);
    setVersion((v) => v + 1);
  };
  const result = useMemo(() => buildPermitIntake(input), [input]);

  return (
    <PreviewFrame
      product="Permit Help"
      title="Prepare for your permit office"
      method="It builds a project summary and questions from a fixed template, not an AI model. It holds no rules for any city or county and can't tell you whether a permit is required; your permit office decides."
      onSample={() => load(SAMPLE_PERMIT)}
      onClear={() => load(emptyPermitIntake())}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="The project">
          <TextField
            label="City or county, and state"
            value={input.location}
            onChange={(location) => set({ location })}
          />
          <TextField
            label="Property type"
            value={input.propertyType}
            onChange={(propertyType) => set({ propertyType })}
            placeholder="For example: single-family house"
          />
          <AreaField
            label="What you plan to do"
            value={input.project}
            onChange={(project) => set({ project })}
            placeholder="Describe the work in plain words"
          />
          <TextField label="Size or dimensions" value={input.size} onChange={(size) => set({ size })} />
        </Panel>
        <Panel title="The work involved">
          <div>
            <p className="text-sm font-semibold">Tick each kind of work</p>
            <div className="mt-1">
              {WORK_TYPES.map((work) => (
                <CheckField
                  key={work.id}
                  label={work.label}
                  checked={input.workTypes.includes(work.id)}
                  onChange={(checked) =>
                    set({
                      workTypes: checked
                        ? [...input.workTypes, work.id]
                        : input.workTypes.filter((id) => id !== work.id),
                    })
                  }
                />
              ))}
            </div>
          </div>
          <ChoiceField legend="Who will do the work?" value={input.who} onChange={(who) => set({ who })} options={WHO_OPTIONS} />
          <ChoiceField
            legend="Is the property in an HOA?"
            value={input.hoa}
            onChange={(hoa) => set({ hoa })}
            options={HOA_OPTIONS}
            inline
          />
        </Panel>
      </div>

      {!result.ready ? (
        <WaitingNote>
          Add the location and a description of the project to see your summary and questions, or
          load the example.
        </WaitingNote>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Questions for your permit office">
              <NumberedList items={result.questions} />
            </Panel>
            <Panel title="Have ready before you call">
              <ul className="list-disc space-y-2 pl-5">
                {result.gather.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {result.reminders.map((reminder) => (
                <p key={reminder} className="rounded-xl bg-accent p-4">
                  {reminder}
                </p>
              ))}
            </Panel>
          </div>
          <TextOutput
            key={version}
            title="One-page project summary"
            description="Edit it, then copy or download it to send or bring with you."
            text={result.summary}
            filename="permit-project-summary.txt"
            rows={22}
          />
        </>
      )}
    </PreviewFrame>
  );
}
