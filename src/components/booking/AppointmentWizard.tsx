"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SECTOR_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  bookingSchema,
  type BookingFormValues,
} from "@/lib/validations/booking";
import type { Department, Doctor } from "@/types/database";

const STEPS = [
  { id: 0, label: "Κλινική" },
  { id: 1, label: "Ιατρός" },
  { id: 2, label: "Ώρα" },
  { id: 3, label: "Επιβεβαίωση" },
] as const;

const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface AppointmentWizardProps {
  departments: Department[];
  doctors: Doctor[];
  onSubmit?: (values: BookingFormValues) => Promise<void> | void;
}

function formatSlot(iso: string) {
  return new Intl.DateTimeFormat("el-GR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Athens",
  }).format(new Date(iso));
}

export function AppointmentWizard({
  departments,
  doctors,
  onSubmit,
}: AppointmentWizardProps) {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotError, setSlotError] = useState("");
  const [success, setSuccess] = useState(false);
  const [slotDay, setSlotDay] = useState("");
  const bookableDepartments = departments.filter((department) => department.is_bookable && doctors.some(doctor => doctor.department_id === department.id));

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      departmentId: "",
      doctorId: "",
      appointmentDate: "",
      notes: "",
    },
    mode: "onTouched",
  });

  const departmentId = useWatch({ control: form.control, name: "departmentId" });
  const doctorId = useWatch({ control: form.control, name: "doctorId" });
  const appointmentDate = useWatch({ control: form.control, name: "appointmentDate" });
  const selectedDepartment = bookableDepartments.find((item) => item.id === departmentId);
  const selectedDoctor = doctors.find((item) => item.id === doctorId);
  const doctorsInDepartment = doctors.filter((doctor) => doctor.department_id === departmentId);
  const dayKey = (slot: string) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Athens" }).format(new Date(slot));
  const days = [...new Set(slots.map(dayKey))];
  const visibleDay = days.includes(slotDay) ? slotDay : days[0];
  const visibleSlots = slots.filter(slot => dayKey(slot) === visibleDay);

  useEffect(() => {
    if (!doctorId) return;
    const controller = new AbortController();
    fetch(`/api/appointments/slots?doctor=${doctorId}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => { const body = await response.json(); if (!response.ok) throw new Error(body.error); return body; })
      .then(body => setSlots(body.slots))
      .catch(error => { if (error.name !== "AbortError") setSlotError(error.message || "Οι ώρες δεν φορτώθηκαν."); })
      .finally(() => { if (!controller.signal.aborted) setSlotsLoading(false); });
    return () => controller.abort();
  }, [doctorId]);

  function goNext() {
    if (step === 0 && !departmentId) {
      form.setError("departmentId", { message: "Επιλέξτε κλινική." });
      return;
    }

    if (step === 1 && !doctorId) {
      form.setError("doctorId", { message: "Επιλέξτε ιατρό." });
      return;
    }

    if (step === 2 && !appointmentDate) {
      form.setError("appointmentDate", { message: "Επιλέξτε ώρα." });
      return;
    }

    setSubmitError(null);
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  }

  function goBack() {
    setSubmitError(null);
    setStep((current) => Math.max(current - 1, 0));
  }

  async function handleSubmit(values: BookingFormValues) {
    setSubmitError(null);

    try {
      if (onSubmit) {
        await onSubmit(values);
        setSuccess(true);
        return;
      }

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error || "Η κράτηση δεν ολοκληρώθηκε. Δοκιμάστε ξανά.");
      }
      setSuccess(true);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Η κράτηση δεν ολοκληρώθηκε.";
      setSubmitError(message);
    }
  }

  const motionProps = reduceMotion
    ? {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 1 },
        transition: { duration: 0 },
      }
    : {
        initial: { opacity: 0, x: 16 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -8 },
        transition: { duration: 0.22, ease: easeOutExpo },
      };

  if (success) return <section className="rounded-lg border border-[#b7cce0] bg-white p-8 sm:p-12" role="status"><h1 className="text-4xl text-[#103f79]">Το αίτημα καταχωρίστηκε.</h1><p className="my-6 text-lg">Η γραμματεία θα επιβεβαιώσει το ραντεβού σας. Μπορείτε να βλέπετε την κατάστασή του στην καρτέλα σας.</p><Link className="dash-button" href="/portal/appointments">Τα ραντεβού μου</Link></section>;

  return (
    <form
      className="w-full rounded-lg border border-[#b7cce0] bg-white p-6 text-[#103f79] sm:p-10 lg:p-12"
      noValidate
      onSubmit={event => {
        if (step < STEPS.length - 1) { event.preventDefault(); goNext(); return; }
        void form.handleSubmit(handleSubmit)(event);
      }}
    >
      <ol className="mb-8 flex gap-2" aria-label="Βήματα κράτησης">
        {STEPS.map((item) => {
          const current = item.id === step;
          const done = item.id < step;
          return (
            <li key={item.id} className="flex-1">
              <p
                className={cn(
                  "border-b-2 pb-2 text-sm font-semibold",
                  current
                    ? "border-[var(--primary)] text-[var(--ink)]"
                    : done
                      ? "border-[var(--accent)] text-[var(--ink)]"
                      : "border-[var(--border)] text-[var(--muted)]",
                )}
                aria-current={current ? "step" : undefined}
              >
                {item.label}
              </p>
            </li>
          );
        })}
      </ol>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} {...motionProps}>
          {step === 0 ? (
            <fieldset>
              <legend className="font-[family-name:var(--font-display)] text-3xl">
                Ποια κλινική χρειάζεστε;
              </legend>
              <p className="mt-2 max-w-prose text-[var(--muted)]">
                Εξωτερικά ιατρεία κατόπιν ραντεβού. Για επείγοντα καλέστε το ΤΕΠ.
              </p>
              <Controller
                control={form.control}
                name="departmentId"
                render={({ field }) => (
                  <div className="mt-6 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Κλινικές">
                    {bookableDepartments.map((department) => {
                      const selected = field.value === department.id;
                      return (
                        <label
                          key={department.id}
                          className={cn(
                            "flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-4 backdrop-blur-md",
                            selected
                              ? "border-[#044ab3] bg-[#e5eefb] ring-1 ring-[#044ab3]"
                              : "border-[#b7cce0] bg-white hover:bg-[#f2f7fc]",
                          )}
                        >
                          <span>
                            <span className="block font-semibold">{department.name}</span>
                            <span className="text-sm text-[var(--muted)]">
                              {SECTOR_LABELS[department.sector]} · {department.location_floor}
                            </span>
                          </span>
                          <input
                            type="radio"
                            className="mt-1 size-4 accent-[var(--primary)]"
                            name={field.name}
                            value={department.id}
                            checked={selected}
                            onChange={() => {
                              field.onChange(department.id);
                              form.setValue("doctorId", "");
                              form.setValue("appointmentDate", "");
                              setSlots([]);
                              setSlotsLoading(false);
                              setSlotError("");
                              form.clearErrors("departmentId");
                            }}
                          />
                        </label>
                      );
                    })}
                  </div>
                )}
              />
              {form.formState.errors.departmentId ? (
                <p className="mt-3 text-sm text-[var(--emergency)]" role="alert">
                  {form.formState.errors.departmentId.message}
                </p>
              ) : null}
            </fieldset>
          ) : null}

          {step === 1 ? (
            <fieldset>
              <legend className="font-[family-name:var(--font-display)] text-3xl">
                Επιλέξτε ιατρό
              </legend>
              <p className="mt-2 text-[var(--muted)]">{selectedDepartment?.name}</p>
              {doctorsInDepartment.length === 0 ? (
                <p className="mt-6 rounded-2xl bg-[#f2f7fc] p-4">
                  Δεν υπάρχουν δημοσιευμένοι ιατροί για αυτή την κλινική. Καλέστε 28210 82628.
                </p>
              ) : (
                <Controller
                  control={form.control}
                  name="doctorId"
                  render={({ field }) => (
                    <div className="mt-6 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Ιατροί">
                      {doctorsInDepartment.map((doctor) => {
                        const selected = field.value === doctor.id;
                        return (
                          <label
                            key={doctor.id}
                            className={cn(
                            "flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-4 backdrop-blur-md",
                            selected
                              ? "border-[#044ab3] bg-[#e5eefb] ring-1 ring-[#044ab3]"
                              : "border-[#b7cce0] bg-white hover:bg-[#f2f7fc]",
                            )}
                          >
                            <span>
                              <span className="block font-semibold">{doctor.full_name}</span>
                              <span className="text-sm text-[var(--muted)]">
                                {doctor.rank_title ? `${doctor.rank_title} · ` : ""}
                                {doctor.specialty}
                              </span>
                            </span>
                            <input
                              type="radio"
                              className="mt-1 size-4 accent-[var(--primary)]"
                              name={field.name}
                              value={doctor.id}
                              checked={selected}
                              onChange={() => {
                                field.onChange(doctor.id);
                                form.setValue("appointmentDate", "");
                                setSlots([]);
                                setSlotsLoading(true);
                                setSlotError("");
                                form.clearErrors("doctorId");
                              }}
                            />
                          </label>
                        );
                      })}
                    </div>
                  )}
                />
              )}
              {form.formState.errors.doctorId ? (
                <p className="mt-3 text-sm text-[var(--emergency)]" role="alert">
                  {form.formState.errors.doctorId.message}
                </p>
              ) : null}
            </fieldset>
          ) : null}

          {step === 2 ? (
            <fieldset>
              <legend className="font-[family-name:var(--font-display)] text-3xl">
                Διαθέσιμες ώρες
              </legend>
              <p className="mt-2 text-[var(--muted)]">
                {selectedDoctor?.full_name}. Διαθέσιμες ώρες του ωραρίου για τις επόμενες δύο εβδομάδες, ώρα Ελλάδας.
              </p>
              {slotsLoading ? <p role="status" className="mt-6">Φόρτωση διαθέσιμων ωρών…</p> : slotError ? <p role="alert" className="mt-6">{slotError}</p> : !slots.length ? <p className="mt-6">Δεν υπάρχουν διαθέσιμες ώρες. Επιλέξτε άλλον ιατρό ή επικοινωνήστε με τη γραμματεία.</p> : null}
              {!!days.length && <label className="mt-6 grid gap-2">Ημέρα ραντεβού<select className="min-h-12 rounded border border-[#b7cce0] bg-white px-3" value={visibleDay} onChange={event => { setSlotDay(event.target.value); form.setValue("appointmentDate", ""); }}>{days.map(day => <option value={day} key={day}>{new Intl.DateTimeFormat("el-GR", { dateStyle: "full", timeZone: "Europe/Athens" }).format(new Date(`${day}T12:00:00+02:00`))}</option>)}</select></label>}
              <Controller
                control={form.control}
                name="appointmentDate"
                render={({ field }) => (
                  <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {visibleSlots.map((slot) => {
                      const selected = field.value === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          className={cn(
                            "min-h-11 rounded-xl border px-3 py-2 text-left text-sm backdrop-blur-md",
                            selected
                              ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                              : "border-[#b7cce0] bg-white hover:bg-[#e5eefb]",
                          )}
                          aria-pressed={selected}
                          onClick={() => {
                            field.onChange(slot);
                            form.clearErrors("appointmentDate");
                          }}
                        >
                          {formatSlot(slot)}
                        </button>
                      );
                    })}
                  </div>
                )}
              />
              {form.formState.errors.appointmentDate ? (
                <p className="mt-3 text-sm text-[var(--emergency)]" role="alert">
                  {form.formState.errors.appointmentDate.message}
                </p>
              ) : null}
            </fieldset>
          ) : null}

          {step === 3 ? (
            <fieldset>
              <legend className="font-[family-name:var(--font-display)] text-3xl">
                Επιβεβαίωση
              </legend>
              <dl className="mt-6 grid gap-3 rounded-2xl bg-[#f2f7fc] p-4">
                <div>
                  <dt className="text-sm text-[var(--muted)]">Κλινική</dt>
                  <dd className="font-semibold">{selectedDepartment?.name}</dd>
                </div>
                <div>
                  <dt className="text-sm text-[var(--muted)]">Ιατρός</dt>
                  <dd className="font-semibold">{selectedDoctor?.full_name}</dd>
                </div>
                <div>
                  <dt className="text-sm text-[var(--muted)]">Ημερομηνία</dt>
                  <dd className="font-semibold">
                    {appointmentDate ? formatSlot(appointmentDate) : "—"}
                  </dd>
                </div>
              </dl>
              <div className="mt-6 grid gap-2">
                <Label htmlFor="notes">Σημείωμα προς τη γραμματεία (προαιρετικό)</Label>
                <textarea
                  id="notes"
                  rows={4}
                  maxLength={500}
                  className="w-full rounded-xl border border-[#b7cce0] bg-[#f2f7fc] p-3 text-base backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                  {...form.register("notes")}
                />
                <p className="text-sm">Μην καταχωρίζετε δεδομένα υγείας στο σημείωμα.</p>
              </div>
              {submitError ? (
                <p className="mt-3 text-sm text-[var(--emergency)]" role="alert">
                  {submitError}
                </p>
              ) : null}
            </fieldset>
          ) : null}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex flex-wrap gap-3">
        {step > 0 ? (
          <Button type="button" variant="outline" className="border-[#b7cce0] text-[#103f79] hover:bg-[#eef4fa]" onClick={goBack}>
            Πίσω
          </Button>
        ) : null}
        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={event => { event.preventDefault(); goNext(); }}>
            Συνέχεια
          </Button>
        ) : (
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Αποστολή…" : "Υποβολή αιτήματος"}
          </Button>
        )}
      </div>
    </form>
  );
}
