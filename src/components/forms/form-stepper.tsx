"use client";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";


import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Briefcase,
  Building2,
  Check,
  ClipboardCheck,
  Clock,
  FileText,
  FlaskConical,
  HeartPulse,
  Mail,
  MessageSquareText,
  Sparkles,
  Star,
  Stethoscope,
  User,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

function iconForTitle(title: string): LucideIcon {
  const t = title.toLowerCase();
  if (t.includes("στοιχ")) return User;
  if (t.includes("υποδοχ") || t.includes("διαμον") || t.includes("χώρ")) return Building2;
  if (t.includes("ιατρικ")) return Stethoscope;
  if (t.includes("νοσηλ")) return HeartPulse;
  if (t.includes("ταχ")) return Clock;
  if (t.includes("εξέτ") || t.includes("φροντ")) return FlaskConical;
  if (t.includes("διοικ")) return Briefcase;
  if (t.includes("συνολικ") || t.includes("αξιολ")) return Star;
  if (t.includes("περιβ")) return Sparkles;
  if (t.includes("επιστολ") || t.includes("ευχαρ")) return Mail;
  if (t.includes("θέμα") || t.includes("επισημ") || t.includes("πρότ")) return MessageSquareText;
  if (t.includes("γενικ")) return ClipboardCheck;
  return FileText;
}

export function FormStepper({
  steps,
  activeStep,
  onStepSelect,
}: {
  steps: readonly { title: string }[];
  activeStep: number;
  /** Only completed steps (index < active) should be selectable for going back */
  onStepSelect?: (index: number) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const last = Math.max(steps.length - 1, 1);
  const progress = activeStep / last;
  const endpoint = 50 / steps.length;

  if (steps.length <= 1) return null;

  return (
    <div className="ff-stepper relative px-1 pt-1">
      <div className="absolute top-5 h-0.5 bg-[var(--blue)]/12" style={{ left: `${endpoint}%`, right: `${endpoint}%` }} />
      <motion.div
        className="absolute top-5 h-0.5 origin-left bg-[var(--blue)]"
        style={{ left: `${endpoint}%`, right: `${endpoint}%` }}
        initial={false}
        animate={{ scaleX: progress }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 120, damping: 20 }
        }
      />
      {!prefersReducedMotion ? (
        <motion.span
          className="absolute size-2 rounded-full bg-[var(--blue)]"
          style={{ top: 21, x: "-50%", y: "-50%" }}
          initial={false}
          animate={{ left: `${endpoint + progress * (100 - 2 * endpoint)}%` }}
          transition={{ type: "spring", stiffness: 160, damping: 24 }}
        />
      ) : null}

      <div className="relative flex items-start justify-between">
        {steps.map((step, index) => {
          const Icon = iconForTitle(step.title);
          const isActive = index === activeStep;
          const isCompleted = index < activeStep;
          const canSelect = Boolean(onStepSelect) && index <= activeStep;

          return (
            <div key={`${step.title}-${index}`} className="flex flex-1 flex-col items-center gap-2">
              <Localized as="button"
                type="button"
                disabled={!canSelect}
                onClick={() => {
                  if (canSelect) onStepSelect?.(index);
                }}
                aria-current={isActive ? "step" : undefined}
                aria-label={`Βήμα ${index + 1}: ${step.title}`}
                className={cn(
                  "group relative z-10 flex size-10 items-center justify-center rounded-full transition-colors duration-300",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue)]",
                  canSelect ? "cursor-pointer" : "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "absolute inset-0 rounded-full transition-colors duration-300",
                    isCompleted || isActive
                      ? "bg-[var(--blue)]"
                      : "bg-[var(--blue)]/10 group-hover:bg-[var(--blue)]/16",
                  )}
                />
                {isActive && !prefersReducedMotion ? (
                  <motion.span
                    className="absolute inset-0 rounded-full ring-2 ring-[var(--blue)]/40"
                    initial={{ scale: 1, opacity: 1 }}
                    animate={{ scale: [1, 1.4, 1], opacity: [1, 0.25, 1] }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      repeatType: "mirror",
                      ease: "easeInOut",
                    }}
                  />
                ) : null}
                <motion.div
                  className="relative flex items-center justify-center"
                  animate={{ scale: isActive ? 1.08 : 1 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 320, damping: 18 }
                  }
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isCompleted ? (
                      <motion.span
                        key="check"
                        initial={{ scale: 0, rotate: -90, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        exit={{ scale: 0, rotate: 90, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 22 }}
                        className="flex items-center justify-center text-white"
                      >
                        <Check className="size-5" strokeWidth={3} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="icon"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 22 }}
                        className="flex items-center justify-center"
                      >
                        <Icon
                          className={cn(
                            "size-5",
                            isActive ? "text-white" : "text-[var(--blue)]/45",
                          )}
                          strokeWidth={2.25}
                        />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Localized>
              <span
                className={cn(
                  "ff-stepper-label max-w-[5.75rem] text-center text-[0.65rem] font-medium leading-snug transition-colors duration-300 sm:max-w-[6.5rem] sm:text-xs",
                  isActive || isCompleted ? "text-[var(--blue)]" : "text-[var(--blue)]/40",
                )}
              >
                <T>{step.title}</T>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
