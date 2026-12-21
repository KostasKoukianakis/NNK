"use client";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";


import { LocalizedLink as Link } from "@/components/i18n/localized";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { FormEvent, useEffect, useId, useMemo, useRef, useState, type ChangeEvent } from "react";
import { FormStepper } from "@/components/forms/form-stepper";
import { Button } from "@/components/ui/button";
import { RATING_5, type FeedbackFormDef, type FormField } from "@/lib/content/feedback-forms";
import { cn } from "@/lib/utils";
import { BotProtection } from "./bot-protection";
import { fieldError, fieldVisible, validateFeedback } from "@/lib/validations/feedback";

const fieldClass =
  "ff-field flex min-h-12 w-full rounded-[3px] border border-[var(--blue)]/15 bg-white px-4 py-3 text-base text-[var(--blue)] placeholder:text-[var(--blue)]/35 outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-[var(--blue)] focus-visible:shadow-[0_0_0_3px_rgba(11,61,145,0.18)]";

const labelClass = "mb-2 block text-sm font-medium text-[var(--blue)]/75";

function FieldErrorMark({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <Localized as="span" className="ff-error-mark" aria-hidden="true" title="Υποχρεωτικό πεδίο">
      !
    </Localized>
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
        <T>{label}</T>
        {required ? <span className="text-[var(--emergency)]">*</span> : null}
        <FieldErrorMark show={invalid} />
      </span>
    </>
  );

  if (asLegend) {
    return <legend className={cn(labelClass, invalid && "ff-label--invalid")}><T>{content}</T></legend>;
  }

  return (
    <label className={cn(labelClass, invalid && "ff-label--invalid")} htmlFor={htmlFor}>
      <T>{content}</T>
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
          aria-describedby={invalid ? `${id}-invalid` : undefined}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="ff-select__value"><T>{display}</T></span>
          <ChevronDown className="ff-select__chevron" strokeWidth={2.25} aria-hidden="true" />
        </button>
        {invalid && <span id={`${id}-invalid`} className="sr-only"><T>Ελέγξτε το πεδίο.</T></span>}
        {open ? (
          <Localized as="ul" id={listId} role="listbox" className="ff-select__menu" aria-label={label}>
            <li role="option" aria-selected={!value}>
              <button
                type="button"
                className={cn("ff-select__option", "ff-select__option--muted", !value && "ff-select__option--current")}
                onClick={() => {
                  onChange(name, "");
                  setOpen(false);
                }}
              >
                <T>{placeholder}</T>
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
                    <T>{opt}</T>
                  </button>
                </li>
              );
            })}
          </Localized>
        ) : null}
      </div>
      <input type="hidden" name={name} value={value} />
    </div>
  );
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
      <Localized as="div"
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
              <T>{opt}</T>
            </button>
          );
        })}
      </Localized>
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
        <T>{field.title}</T>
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
        <Localized as="div" className="flex flex-wrap gap-2" role="radiogroup" aria-label={field.label}>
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
                <T>{opt}</T>
              </button>
            );
          })}
        </Localized>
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
        <Localized as="textarea"
          id={id}
          name={field.name}
          required={field.required}
          placeholder={field.placeholder}
          value={value}
          rows={5}
          aria-invalid={invalid || undefined}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(field.name, e.target.value)}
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
          <T>{field.label}</T>
          {field.required ? <span className="text-[var(--emergency)]">*</span> : null}
          <FieldErrorMark show={invalid} />
          {field.name === "privacy" ? (
            <>
              <T>{" "}</T>
              (
              <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--blue)]"><T>{"απόρρητο"}</T></Link>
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
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(field.name, e.target.value)}
          className={cn(fieldClass, invalid && "ff-field--invalid")}
        />
      </div>
    );
  }

  if (field.type === "text" || field.type === "email" || field.type === "tel") {
    return (
      <div className={cn("min-w-0", invalid && "ff-field-wrap--invalid")} data-field={field.name}>
        <FieldLabel htmlFor={id} label={field.label} required={field.required} invalid={invalid} />
        <Localized as="input"
          id={id}
          name={field.name}
          type={field.type}
          required={field.required}
          placeholder={field.placeholder}
          value={value}
          aria-invalid={invalid || undefined}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(field.name, e.target.value)}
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
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [errorField, setErrorField] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const submissionId = useRef<string | null>(null);
  const submitting = useRef(false);

  const step = form.steps[stepIndex];
  const total = form.steps.length;
  const isLast = stepIndex === total - 1;

  const visibleFields = useMemo(
    () => step.fields.filter((f) => fieldVisible(f, values)),
    [step.fields, values],
  );

  function setValue(name: string, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
    submissionId.current = null;
    setError("");
    if (errorField === name) setErrorField(null);
  }

  function firstMissingField(): string | null {
    for (const field of visibleFields) {
      if (field.type === "section") continue;
      const v = values[field.name]?.trim() ?? "";
      if (fieldError(field, v)) return field.name;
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
    scrollToForm();
  }

  function goPrev() {
    setErrorField(null);
    setStepIndex((i) => Math.max(i - 1, 0));
    scrollToForm();
  }

  function goToStep(index: number) {
    if (index >= stepIndex) return;
    setErrorField(null);
    setStepIndex(index);
    scrollToForm();
  }

  function scrollToForm() {
    rootRef.current?.scrollIntoView({ block: "start", behavior: prefersReducedMotion ? "instant" : "smooth" });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    const result = validateFeedback(form, values);
    if (!result.answers) {
      setStepIndex(result.step ?? 0);
      setErrorField(result.errorField ?? null);
      setError("Ελέγξτε τα υποχρεωτικά πεδία και τη μορφή των στοιχείων σας.");
      return;
    }
    if (!captcha) { setError("Ολοκληρώστε τον έλεγχο προστασίας πριν την υποβολή."); return; }
    submissionId.current ??= crypto.randomUUID();
    submitting.current = true;
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: submissionId.current, formId: form.id, answers: values, altcha: captcha, website: new FormData(e.currentTarget).get("website") ?? "" }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = await response.json();
      if (!response.ok || data.ok !== true) {
        setError(data.error === "rate_limited" ? "Έχουν υποβληθεί πολλά αιτήματα. Δοκιμάστε ξανά σε λίγα λεπτά." : "Η υποβολή δεν ολοκληρώθηκε. Τα στοιχεία σας παραμένουν στη φόρμα· δοκιμάστε ξανά.");
        setStatus("idle");
      } else {
        setValues({});
        setStatus("done");
        scrollToForm();
      }
    } catch {
      setError("Δεν ήταν δυνατή η επιβεβαίωση της υποβολής. Δοκιμάστε ξανά χωρίς να αλλάξετε τα στοιχεία, για να αποφευχθεί διπλή καταχώριση.");
      setStatus("idle");
    } finally {
      submitting.current = false;
      setCaptcha("");
      setCaptchaAttempt(v => v + 1);
    }
  }

  if (status === "done") {
    return (
      <div className="ff-shell mx-auto mt-10 w-full max-w-[42rem]" role="status">
        <div className="ff-card p-8 text-center sm:p-10">
          <p className="text-2xl font-semibold text-[var(--blue)]"><T>Η υποβολή σας καταχωρίστηκε.</T></p>
          <p className="mx-auto mt-3 max-w-prose text-[var(--blue)]/75"><T>Ευχαριστούμε. Η αρμόδια υπηρεσία του ΝΝΚ μπορεί πλέον να διαβάσει την υποβολή σας.</T></p>
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="ff-shell mx-auto mt-10 w-full max-w-[42rem] scroll-mt-28">
      <div className="ff-card overflow-hidden">
        <div className="border-b border-[var(--blue)]/10 px-5 py-6 sm:px-8">
          <p className="mb-5 text-sm text-[var(--blue)]/75" role="note"><T>Η υποβολή παραλαμβάνεται από την αρμόδια υπηρεσία του ΝΝΚ. Μην συμπεριλάβετε διαγνώσεις, εξετάσεις ή αριθμούς μητρώου.</T></p>
          <FormStepper steps={form.steps} activeStep={stepIndex} onStepSelect={goToStep} />
        </div>

        <form onSubmit={onSubmit} noValidate aria-busy={status === "sending"} className="flex flex-col gap-6 px-6 py-7 sm:px-8 sm:py-8">
          <fieldset disabled={status === "sending"} className="contents">
          <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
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
                  <T>{step.title}</T>
                </h2>
                {step.description ? (
                  <p className="mt-2 text-sm text-[var(--blue)]/65"><T>{step.description}</T></p>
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

          {isLast && <><p className="text-sm text-[var(--blue)]/75"><T>Με την υποβολή επιβεβαιώνετε ότι διαβάσατε την</T>{" "}<Link href="/privacy" className="underline"><T>Πολιτική Απορρήτου</T></Link>.</p><BotProtection purpose="feedback" onVerified={setCaptcha} resetKey={captchaAttempt} /></>}
          {error && <p role="alert" className="text-sm text-[var(--emergency)]"><T>{error}</T></p>}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--blue)]/10 pt-6">
            <Button
              type="button"
              variant="outline"
              disabled={stepIndex === 0}
              className="border-[var(--blue)]/25 text-[var(--blue)] hover:bg-[var(--blue)]/6 disabled:opacity-40"
              onClick={goPrev}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="pl-1"><T>{"Πίσω"}</T></span>
            </Button>

            <p className="text-sm text-[var(--blue)]/55"><T>{"Βήμα "}</T><T>{stepIndex + 1}</T><T>{" από "}</T><T>{total}</T>
            </p>

            {isLast ? (
      <Button key="submit" type="submit" variant="default">
                <span className="pr-1"><T>{status === "sending" ? "Υποβολή…" : form.submitLabel ?? "Υποβολή φόρμας"}</T></span>
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button key="next" type="button" variant="default" onClick={goNext}>
                <span className="pr-1"><T>{"Συνέχεια"}</T></span>
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
}
