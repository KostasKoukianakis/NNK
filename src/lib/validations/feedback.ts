import { z } from "zod";
import { FEEDBACK_FORMS, RATING_5, type FeedbackFormDef, type FormField } from "@/lib/content/feedback-forms";

export type SubmissionAnswer = { name: string; label: string; value: string };
export const SUBMISSION_STATUSES = { new: "Νέα", in_progress: "Σε επεξεργασία", closed: "Ολοκληρώθηκε" } as const;
export type SubmissionStatus = keyof typeof SUBMISSION_STATUSES;
export const SUBMISSION_TITLES: Record<string, string> = {
  contact: "Μήνυμα επικοινωνίας",
  ...Object.fromEntries(Object.values(FEEDBACK_FORMS).map(form => [form.id, form.title])),
};

export function fieldVisible(field: FormField, values: Record<string, string>) {
  return !("when" in field) || !field.when || field.when.equals.includes(values[field.when.field] ?? "");
}

export function fieldError(field: FormField, raw: string): boolean {
  if (field.type === "section") return false;
  const value = raw.trim();
  if (!value) return Boolean(field.required);
  if (field.type === "checkbox") return value !== "on";
  if (field.type === "email") return value.length > 254 || !z.email().safeParse(value).success;
  if (field.type === "tel") return value.length > 40 || !/^[+\d\s().-]+$/.test(value);
  if (field.type === "number" || field.type === "scale") {
    const number = Number(value);
    return !Number.isInteger(number) || (field.min !== undefined && number < field.min) || (field.max !== undefined && number > field.max);
  }
  if (field.type === "rating") return !(RATING_5 as readonly string[]).includes(value);
  if (field.type === "radio" || field.type === "select") return !field.options.includes(value);
  return value.length > (field.type === "textarea" ? 4000 : field.name === "address" ? 300 : 150);
}

export function validateFeedback(form: FeedbackFormDef, values: Record<string, string>) {
  const answers: SubmissionAnswer[] = [];
  for (const step of form.steps) {
    for (const field of step.fields) {
      if (field.type === "section" || !fieldVisible(field, values)) continue;
      const value = values[field.name]?.trim() ?? "";
      if (fieldError(field, value)) return { errorField: field.name, step: form.steps.indexOf(step) };
      if (value) answers.push({ name: field.name, label: field.label, value });
    }
  }
  return { answers };
}

export const feedbackEnvelope = z.object({
  submissionId: z.uuid(),
  formId: z.string().max(80),
  answers: z.record(z.string().max(100), z.string().max(4000)).refine(v => Object.keys(v).length <= 100),
  website: z.string().max(0).optional(),
  altcha: z.string().min(20).max(6000),
}).strict();
