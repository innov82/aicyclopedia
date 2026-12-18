// Shared building blocks for the hands-on previews on product pages.
// Everything here keeps what the visitor types in React state on the page: nothing is
// stored, sent or uploaded.
import { Copy, Download, FlaskConical, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function PreviewFrame({
  product,
  title,
  method,
  onSample,
  onClear,
  children,
}: {
  product: string;
  title: string;
  /** One sentence on how the output is made, e.g. "fixed rules" or "a fill-in template". */
  method: string;
  onSample: () => void;
  onClear: () => void;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby="preview-heading" className="rounded-3xl border bg-secondary p-4 sm:p-8">
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <p className="eyebrow flex items-center gap-2 text-primary">
            <FlaskConical aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.5} />
            Hands-on preview
          </p>
          <h2 id="preview-heading" className="mt-3 text-2xl font-semibold sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            An early piece of {product} you can use now. {method} What you type stays on this page
            in your browser. It isn't sent anywhere or saved, and it clears when you reload.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="min-h-11 bg-card" onClick={onSample}>
            <FlaskConical aria-hidden="true" />
            Load an example
          </Button>
          <Button variant="ghost" className="min-h-11" onClick={onClear}>
            <RotateCcw aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>
      <div className="mt-6 space-y-5 sm:mt-8">{children}</div>
    </section>
  );
}

export function Panel({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("min-w-0 rounded-2xl border bg-card p-4 sm:p-6", className)}>
      <h3 id={id} className="text-xl font-semibold">
        {title}
      </h3>
      {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

const control = "h-11 bg-background text-base md:text-base";

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  numeric = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  numeric?: boolean;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <Label htmlFor={id} className="text-sm font-semibold">
        {label}
      </Label>
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        {...(placeholder ? { placeholder } : {})}
        {...(numeric ? { inputMode: "decimal" as const } : {})}
        {...(hint ? { "aria-describedby": `${id}-hint` } : {})}
        className={cn(control, "mt-1.5")}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export function AreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <Label htmlFor={id} className="text-sm font-semibold">
        {label}
      </Label>
      <Textarea
        id={id}
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        {...(placeholder ? { placeholder } : {})}
        className="mt-1.5 bg-background text-base md:text-base"
      />
    </div>
  );
}

/** A bare input for rows of repeated fields, named for screen readers by aria-label. */
export function RowInput({
  label,
  value,
  onChange,
  placeholder,
  numeric = false,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  numeric?: boolean;
  className?: string;
}) {
  return (
    <Input
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      autoComplete="off"
      {...(placeholder ? { placeholder } : {})}
      {...(numeric ? { inputMode: "decimal" as const } : {})}
      className={cn(control, "min-w-0", className)}
    />
  );
}

export function RemoveRowButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      onClick={onClick}
      className="size-11 shrink-0 text-muted-foreground hover:text-foreground"
    >
      <Trash2 aria-hidden="true" />
    </Button>
  );
}

export function AddRowButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <Button type="button" variant="outline" className="min-h-11" onClick={onClick}>
      <Plus aria-hidden="true" />
      {children}
    </Button>
  );
}

export function ChoiceField<T extends string>({
  legend,
  value,
  onChange,
  options,
  inline = false,
}: {
  legend: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly { id: T; label: string }[];
  inline?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <p id={`${id}-legend`} className="text-sm font-semibold">
        {legend}
      </p>
      <RadioGroup
        aria-labelledby={`${id}-legend`}
        value={value}
        onValueChange={(next) => {
          const match = options.find((o) => o.id === next);
          if (match) onChange(match.id);
        }}
        className={cn("mt-2 gap-1", inline && "flex flex-wrap gap-x-5")}
      >
        {options.map((option) => (
          <div key={option.id} className="flex min-h-9 items-center gap-2.5">
            <RadioGroupItem id={`${id}-${option.id}`} value={option.id} className="size-5 shrink-0" />
            <Label htmlFor={`${id}-${option.id}`} className="cursor-pointer py-1.5 text-base font-normal leading-snug">
              {option.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}

export function CheckField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-h-9 items-center gap-2.5">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(next) => onChange(next === true)}
        className="size-5 shrink-0"
      />
      <Label htmlFor={id} className="cursor-pointer py-1.5 text-base font-normal leading-snug">
        {label}
      </Label>
    </div>
  );
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied");
  } catch {
    toast.error("Couldn't copy. Select the text and copy it by hand.");
  }
}

/**
 * Generated text the visitor can edit, copy and download. Edits are kept while the
 * details above change; "Rebuild" throws them away and uses the details again.
 */
export function TextOutput({
  title,
  description,
  text,
  filename,
  rows = 16,
}: {
  title: string;
  description?: ReactNode;
  text: string;
  filename: string;
  rows?: number;
}) {
  const id = useId();
  const [edited, setEdited] = useState<string | null>(null);
  const current = edited ?? text;
  return (
    <section aria-labelledby={`${id}-title`} className="min-w-0 rounded-2xl border bg-card p-4 sm:p-6">
      <h3 id={`${id}-title`} className="text-xl font-semibold">
        {title}
      </h3>
      {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
      <Textarea
        aria-labelledby={`${id}-title`}
        value={current}
        rows={rows}
        onChange={(event) => setEdited(event.target.value)}
        className="mt-4 bg-background font-mono text-sm leading-relaxed md:text-sm"
      />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button className="min-h-11" onClick={() => void copyText(current)}>
          <Copy aria-hidden="true" />
          Copy
        </Button>
        <Button variant="outline" className="min-h-11" onClick={() => downloadText(filename, current)}>
          <Download aria-hidden="true" />
          Download .txt
        </Button>
        {edited !== null && edited !== text && (
          <Button variant="ghost" className="min-h-11" onClick={() => setEdited(null)}>
            <RotateCcw aria-hidden="true" />
            Rebuild from details
          </Button>
        )}
      </div>
      {edited !== null && edited !== text && (
        <p className="mt-2 text-sm text-muted-foreground">
          You've edited this text, so changes to the details above no longer update it.
        </p>
      )}
    </section>
  );
}

export function WaitingNote({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-2xl border border-dashed border-input bg-card p-5 text-muted-foreground">
      {children}
    </p>
  );
}

export function NumberedList({ items }: { items: readonly string[] }) {
  return (
    <ol className="space-y-2.5">
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-1">
          <span className="eyebrow pt-1 text-primary">{index + 1}</span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}
