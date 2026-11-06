"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { FormStepper } from "@/components/forms/form-stepper";
import { Button } from "@/components/ui/button";
import { RATING_5, type FeedbackFormDef, type FormField } from "@/lib/content/feedback-forms";
import { cn } from "@/lib/utils";

const fieldClass =
  "ff-field flex min-h-12 w-full rounded-[3px] border border-[var(--blue)]/15 bg-white px-4 py-3 text-base text-[var(--blue)] placeholder:text-[var(--blue)]/35 outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-[var(--blue)] focus-visible:shadow-[0_0_0_3px_rgba(11,61,145,0.18)]";

const labelClass = "mb-2 block text-sm font-medium text-[var(--blue)]/75";

function FieldErrorMark({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span className="ff-error-mark" aria-hidden="true" title="Υποχρεωτικό πεδίο">
      !
    </span>
  );
}

function FieldLabel({
  htmlFor,
  label,
  required,
  invalid,
  asLegend,
}: {
  htmlFor?: string;
  label: string;
  required?: boolean;
  invalid?: boolean;
  asLegend?: boolean;
}) {
  const content = (
    <>
      <span className="inline-flex items-center gap-2">
        {label}
        {required ? <span className="text-[var(--emergency)]">*</span> : null}
        <FieldErrorMark show={invalid} />
      </span>
    </>
  );

  if (asLegend) {
    return <legend className={cn(labelClass, invalid && "ff-label--invalid")}>{content}</legend>;
  }

  return (
    <label className={cn(labelClass, invalid && "ff-label--invalid")} htmlFor={htmlFor}>
      {content}
    </label>
  );
}

function FormSelect({
  id,
  name,
  label,
  required,
  value,
  options,
  onChange,
  invalid,
  placeholder = "— Επιλέξτε —",
}: {
  id: string;
  name: string;
  label: string;
  required?: boolean;
  value: string;
  options: readonly string[];
  onChange: (name: string, value: string) => void;
  invalid?: boolean;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const display = value || placeholder;

  return (
    <div className={cn("min-w-0", invalid && "ff-field-wrap--invalid")} ref={rootRef} data-field={name}>
      <FieldLabel htmlFor={id} label={label} required={required} invalid={invalid} />
      <div className={cn("ff-select", open && "ff-select--open", invalid && "ff-select--invalid")}>
        <button
          id={id}
          type="button"
          className={cn("ff-select__trigger", !value && "ff-select__trigger--placeholder")}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-invalid={invalid || undefined}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="ff-select__value">{display}</span>
          <ChevronDown className="ff-select__chevron" strokeWidth={2.25} aria-hidden="true" />
        </button>
        {open ? (
          <ul id={listId} role="listbox" className="ff-select__menu" aria-label={label}>
            <li role="option" aria-selected={!value}>
              <button
                type="button"
                className={cn("ff-select__option", "ff-select__option--muted", !value && "ff-select__option--current")}
                onClick={() => {
                  onChange(name, "");
                  setOpen(false);
                }}
              >
                {placeholder}
              </button>
            </li>
            {options.map((opt) => {
              const selected = value === opt;
              return (
                <li key={opt} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    className={cn("ff-select__option", selected && "ff-select__option--active")}
                    onClick={() => {
                      onChange(name, opt);
                      setOpen(false);
                    }}
                  >
                    {opt}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}

function fieldVisible(field: FormField, values: Record<string, string>): boolean {
  if (field.type === "section") return true;
  if (!("when" in field) || !field.when) return true;
  return field.when.equals.includes(values[field.when.field] ?? "");
}

function ChoiceGroup({
  name,
  label,
  required,
  options,
  value,
  onChange,
  columns,
  invalid,
}: {
  name: string;
  label: string;
  required?: boolean;
  options: readonly string[];
  value: string;
  onChange: (name: string, value: string) => void;
  columns?: "auto" | 2 | 3 | 5;
  invalid?: boolean;
}) {
  return (
    <fieldset className={cn("min-w-0", invalid && "ff-field-wrap--invalid")} data-field={name}>
      <FieldLabel label={label} required={required} invalid={invalid} asLegend />
      <div
        className={cn(
          "grid gap-2",
          columns === 2 && "sm:grid-cols-2",
          columns === 3 && "sm:grid-cols-3",
          columns === 5 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5",
          (!columns || columns === "auto") && "grid-cols-1",
        )}
        role="radiogroup"
        aria-label={label}
        aria-invalid={invalid || undefined}
      >
        {options.map((opt) => {
          const selected = value === opt;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(name, opt)}
              className={cn("ff-choice", selected && "ff-choice--selected", invalid && !selected && "ff-choice--invalid")}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function FieldControl({
  field,
  value,
  onChange,
  idPrefix,
  invalid,
}: {
  field: FormField;
  value: string;
  onChange: (name: string, value: string) => void;
  idPrefix: string;
  invalid?: boolean;
}) {
  if (field.type === "section") {
    return (
      <h3 className="border-t border-[var(--blue)]/10 pt-6 text-base font-semibold text-[var(--blue)]">
        {field.title}
      </h3>
    );
  }

  const id = `${idPrefix}-${field.name}`;

  if (field.type === "rating") {
    return (
      <ChoiceGroup
        name={field.name}
        label={field.label}
        required={field.required}
        options={RATING_5}
        value={value}
        onChange={onChange}
        columns={5}
        invalid={invalid}
      />
    );
  }

  if (field.type === "radio") {
    return (
      <ChoiceGroup
        name={field.name}
        label={field.label}
        required={field.required}
        options={field.options}
        value={value}
        onChange={onChange}
        columns={field.layout === "inline" ? (field.options.length <= 3 ? 3 : 2) : "auto"}
        invalid={invalid}
      />
    );
  }

  if (field.type === "scale") {
    const options = Array.from({ length: field.max - field.min + 1 }, (_, i) => String(field.min + i));
    return (
      <fieldset className={cn("min-w-0", invalid && "ff-field-wrap--invalid")} data-field={field.name}>
        <FieldLabel label={field.label} required={field.required} invalid={invalid} asLegend />
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={field.label}>
          {options.map((opt) => {
            const selected = value === opt;
            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(field.name, opt)}
                className={cn("ff-choice ff-choice--score", selected && "ff-choice--selected")}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  if (field.type === "select") {
    return (
      <FormSelect
        id={id}
        name={field.name}
        label={field.label}
        required={field.required}
        value={value}
        options={field.options}
        onChange={onChange}
        invalid={invalid}
      />
    );
  }

  if (field.type === "textarea") {
    return (
      <div className={cn("min-w-0", invalid && "ff-field-wrap--invalid")} data-field={field.name}>
        <FieldLabel htmlFor={id} label={field.label} required={field.required} invalid={invalid} />
        <textarea
          id={id}
          name={field.name}
          required={field.required}
          placeholder={field.placeholder}
          value={value}
          rows={5}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={cn(fieldClass, "min-h-[8rem] resize-y", invalid && "ff-field--invalid")}
        />
      </div>
    );
  }

  if (field.type === "checkbox") {
    return (
      <label
        className={cn(
          "ff-check flex cursor-pointer items-start gap-3 text-sm leading-snug text-[var(--blue)]/85",
          invalid && "ff-field-wrap--invalid",
        )}
        data-field={field.name}
      >
        <input
          id={id}
          type="checkbox"
          name={field.name}
          required={field.required}
          checked={value === "on"}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(field.name, e.target.checked ? "on" : "")}
          className="mt-0.5 size-4 shrink-0 accent-[var(--blue)]"
        />
        <span className="inline-flex flex-wrap items-center gap-2">
          {field.label}
          {field.required ? <span className="text-[var(--emergency)]">*</span> : null}
          <FieldErrorMark show={invalid} />
          {field.name === "privacy" ? (
            <>
              {" "}
              (
              <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--blue)]">
                απόρρητο
              </Link>
              )
            </>
          ) : null}
        </span>
      </label>
    );
  }

  if (field.type === "number") {
    return (
      <div className={cn("min-w-0", invalid && "ff-field-wrap--invalid")} data-field={field.name}>
        <FieldLabel htmlFor={id} label={field.label} required={field.required} invalid={invalid} />
        <input
          id={id}
          name={field.name}
          type="number"
          required={field.required}
          min={field.min}
          max={field.max}
          value={value}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={cn(fieldClass, invalid && "ff-field--invalid")}
        />
      </div>
    );
  }

  if (field.type === "text" || field.type === "email" || field.type === "tel") {
    return (
      <div className={cn("min-w-0", invalid && "ff-field-wrap--invalid")} data-field={field.name}>
        <FieldLabel htmlFor={id} label={field.label} required={field.required} invalid={invalid} />
        <input
          id={id}
          name={field.name}
          type={field.type}
          required={field.required}
          placeholder={field.placeholder}
          value={value}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={cn(fieldClass, invalid && "ff-field--invalid")}
        />
      </div>
    );
  }

  return null;
}

function focusField(name: string) {
  const wrap = document.querySelector<HTMLElement>(`[data-field="${CSS.escape(name)}"]`);
  if (!wrap) return;
  wrap.scrollIntoView({ behavior: "smooth", block: "center" });
  const focusable = wrap.querySelector<HTMLElement>(
    "button, input:not([type=hidden]), textarea, select, [tabindex]:not([tabindex='-1'])",
  );
  focusable?.focus({ preventScroll: true });
}

export function StepForm({ form }: { form: FeedbackFormDef }) {
  const prefersReducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "done">("idle");
  const [errorField, setErrorField] = useState<string | null>(null);

  const step = form.steps[stepIndex];
  const total = form.steps.length;
  const isLast = stepIndex === total - 1;

  const visibleFields = useMemo(
    () => step.fields.filter((f) => fieldVisible(f, values)),
    [step.fields, values],
  );

  function setValue(name: string, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errorField === name) setErrorField(null);
  }

  function firstMissingField(): string | null {
    for (const field of visibleFields) {
      if (field.type === "section") continue;
      if (!field.required) continue;
      const v = values[field.name]?.trim() ?? "";
      if (!v) return field.name;
    }
    return null;
  }

  function validateStep(): boolean {
    const missing = firstMissingField();
    if (!missing) {
      setErrorField(null);
      return true;
    }
    setErrorField(missing);
    requestAnimationFrame(() => focusField(missing));
    return false;
  }

  function goNext() {
    if (!validateStep()) return;
    setStepIndex((i) => Math.min(i + 1, total - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goPrev() {
    setErrorField(null);
    setStepIndex((i) => Math.max(i - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToStep(index: number) {
    if (index >= stepIndex) return;
    setErrorField(null);
    setStepIndex(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validateStep()) return;
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="ff-shell mx-auto mt-10 w-full max-w-[42rem]" role="status">
        <div className="ff-card p-8 text-center sm:p-10">
          <p className="text-2xl font-semibold text-[var(--blue)]">Ευχαριστούμε</p>
          <p className="mx-auto mt-3 max-w-prose text-[var(--blue)]/75">
            Η απάντησή σας καταχωρήθηκε. Συμβάλατε στην προσπάθεια βελτίωσης των υπηρεσιών του ΝΝΚ.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="ff-shell mx-auto mt-10 w-full max-w-[42rem]">
      <div className="ff-card overflow-hidden">
        <div className="border-b border-[var(--blue)]/10 px-5 py-6 sm:px-8">
          <FormStepper steps={form.steps} activeStep={stepIndex} onStepSelect={goToStep} />
        </div>

        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 px-6 py-7 sm:px-8 sm:py-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stepIndex}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="grid gap-6"
            >
              <div className="text-center">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--blue)] sm:text-2xl">
                  {step.title}
                </h2>
                {step.description ? (
                  <p className="mt-2 text-sm text-[var(--blue)]/65">{step.description}</p>
                ) : null}
              </div>

              {visibleFields.map((field) => (
                <FieldControl
                  key={field.type === "section" ? field.title : field.name}
                  field={field}
                  value={field.type === "section" ? "" : (values[field.name] ?? "")}
                  onChange={setValue}
                  idPrefix={form.id}
                  invalid={field.type !== "section" && errorField === field.name}
                />
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--blue)]/10 pt-6">
            <Button
              type="button"
              variant="outline"
              disabled={stepIndex === 0}
              className="border-[var(--blue)]/25 text-[var(--blue)] hover:bg-[var(--blue)]/6 disabled:opacity-40"
              onClick={goPrev}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="pl-1">Πίσω</span>
            </Button>

            <p className="text-sm text-[var(--blue)]/55">
              Βήμα {stepIndex + 1} από {total}
            </p>

            {isLast ? (
              <Button type="submit" variant="default">
                <span className="pr-1">{form.submitLabel ?? "Υποβολή"}</span>
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button type="button" variant="default" onClick={goNext}>
                <span className="pr-1">Συνέχεια</span>
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
