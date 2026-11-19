"use client";

import { navigateAfterSessionChange } from "@/lib/auth-navigation";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { SessionUser } from "@/lib/backend";

export type { SessionUser };
export const PAGE_SIZE = 25;
export const permissionLabels: Record<string, string> = {
  "appointment:read": "Προβολή ραντεβού",
  "appointment:book": "Κράτηση ραντεβού",
  "appointment:cancel": "Ακύρωση προσωπικών ραντεβού",
  "appointment:manage": "Διαχείριση ραντεβού",
  "profile:read": "Προβολή επιτρεπόμενων προφίλ",
  "profile:write": "Ενημέρωση προσωπικού προφίλ",
  "result:read": "Προβολή επιτρεπόμενων αποτελεσμάτων",
  "result:write": "Καταχώριση και έκδοση αποτελεσμάτων",
  "catalog:manage": "Διαχείριση ιατρών και ωραρίων",
  "content:manage": "Διαχείριση περιεχομένου",
  "contact:manage": "Διαχείριση μηνυμάτων επικοινωνίας",
  "account:manage": "Διαχείριση λογαριασμών",
  "assignment:manage": "Αναθέσεις ασθενών",
  "audit:read": "Προβολή καταγραφής ενεργειών",
};
export const roles: Record<string, string> = {
  admin: "Διαχειριστής",
  doctor: "Ιατρός",
  patient: "Δικαιούχος",
  it: "IT / Περιεχόμενο",
};
export const statuses: Record<string, string> = {
  pending: "Σε αναμονή",
  confirmed: "Επιβεβαιωμένο",
  cancelled: "Ακυρωμένο",
  completed: "Ολοκληρωμένο",
};
export const kinds: Record<string, string> = {
  announcement: "Ανακοίνωση",
  news: "Νέο",
  information: "Πληροφορίες / οδηγίες",
};
export const dateTime = (value: string) =>
  new Intl.DateTimeFormat("el-GR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Athens",
  }).format(new Date(value));
export const text = (data: FormData, key: string) =>
  String(data.get(key) ?? "").trim();
const errors: Record<string, string> = {
  INVALID_INPUT: "Ελέγξτε τα υποχρεωτικά πεδία και τη μορφή των τιμών.",
  CONFLICT:
    "Υπάρχει ήδη εγγραφή με αυτά τα στοιχεία ή η ώρα δεσμεύτηκε. Ανανεώστε τη λίστα.",
  CONTENT_CHANGED:
    "Το κείμενο άλλαξε από άλλον χρήστη. Κρατήστε το κείμενό σας, ανανεώστε και ανοίξτε ξανά την εγγραφή.",
  FORBIDDEN: "Δεν έχετε δικαίωμα για αυτή την ενέργεια.",
  NOT_FOUND: "Η εγγραφή δεν είναι διαθέσιμη ή δεν έχετε πρόσβαση.",
  OWN_ACCOUNT_PROTECTED:
    "Ο δικός σας λογαριασμός προστατεύεται από αυτή την αλλαγή.",
  INVALID_CURRENT_PASSWORD: "Ο τρέχων κωδικός δεν είναι σωστός.",
  INVALID_SCHEDULE:
    "Ελέγξτε τις ώρες: η λήξη πρέπει να ακολουθεί την έναρξη και τα διαστήματα να μην επικαλύπτονται.",
  INVALID_ASSIGNMENT: "Επιλέξτε ενεργό λογαριασμό ιατρού και δικαιούχου.",
  PDF_REQUIRED: "Επιλέξτε αρχείο PDF έως 5 MiB.",
  TOO_LARGE: "Το αρχείο υπερβαίνει το επιτρεπόμενο μέγεθος.",
  INVALID_TRANSITION:
    "Αυτή η αλλαγή κατάστασης δεν επιτρέπεται για το συγκεκριμένο ραντεβού.",
  SLOT_UNAVAILABLE: "Η ώρα δεν είναι διαθέσιμη. Ανανεώστε τις διαθέσιμες ώρες και επιλέξτε άλλη.",
  OFFER_EXPIRED: "Η προσφορά ώρας έληξε. Επικοινωνήστε με τη γραμματεία για νέα προσφορά.",
  IMAGE_REQUIRED: "Επιλέξτε εικόνα PNG, JPEG ή WebP έως 5 MiB.",
  MEDIA_NOT_PUBLISHED: "Δημοσιεύστε πρώτα την εικόνα στη βιβλιοθήκη πολυμέσων.",
};
export async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    cache: "no-store",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(20000),
  }).catch(() => {
    throw new Error(
      "Η σύνδεση διακόπηκε. Ελέγξτε ότι το NNK λειτουργεί και δοκιμάστε ξανά.",
    );
  });
  if (response.status === 401) {
    navigateAfterSessionChange("/login");
    throw new Error("Η συνεδρία έληξε. Συνδεθείτε ξανά.");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(
      errors[payload?.error] ??
        "Η ενέργεια δεν ολοκληρώθηκε. Δοκιμάστε ξανά ή ανανεώστε τη σελίδα.",
    );
  if (payload === null)
    throw new Error("Η υπηρεσία δεν απάντησε σωστά. Δοκιμάστε ξανά.");
  return payload;
}
export function useData<T>(path: string) {
  return useQuery<T, Error>({
    queryKey: ["nnk", path],
    queryFn: () => api<T>(path),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: true,
  });
}
export async function downloadPdf(id: string) {
  const response = await fetch(`/api/results/${id}/download`, {
    cache: "no-store",
    credentials: "same-origin",
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 401) {
    navigateAfterSessionChange("/login");
    throw new Error("Η συνεδρία έληξε.");
  }
  if (!response.ok)
    throw new Error(
      "Το αρχείο δεν είναι διαθέσιμο ή η πρόσβασή σας ανακλήθηκε. Ανανεώστε τη λίστα.",
    );
  const url = URL.createObjectURL(await response.blob()),
    anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "result.pdf";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export function DataState({
  loading,
  error,
  empty,
  children,
}: {
  loading: boolean;
  error: Error | null;
  empty?: boolean;
  children: ReactNode;
}) {
  if (loading)
    return (
      <p className="workspace-loading" role="status">
        Φόρτωση εγγραφών…
      </p>
    );
  if (error)
    return (
      <p className="workspace-error" role="alert">
        {error.message} Χρησιμοποιήστε την Ανανέωση για νέα προσπάθεια.
      </p>
    );
  if (empty)
    return (
      <p className="workspace-empty">
        Δεν υπάρχουν εγγραφές με αυτά τα φίλτρα. Δοκιμάστε διαφορετική περίοδο ή
        αναζήτηση.
      </p>
    );
  return children;
}
export function useTask() {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [failed, setFailed] = useState(false);
  async function run(
    action: () => Promise<unknown>,
    success = "Η αλλαγή αποθηκεύτηκε.",
  ) {
    if (busy) return false;
    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      await action();
      await client.invalidateQueries({ queryKey: ["nnk"] });
      setMessage(success);
      return true;
    } catch (error) {
      setFailed(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "Η σύνδεση διακόπηκε. Δοκιμάστε ξανά.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  return {
    busy,
    run,
    feedback: message ? (
      <p
        role={failed ? "alert" : "status"}
        className={failed ? "workspace-error" : "workspace-success"}
      >
        {message}
      </p>
    ) : null,
  };
}
export function TaskForm({
  children,
  onSave,
  label = "Αποθήκευση",
  onCancel,
  cancelLabel = "Κλείσιμο",
  className = "",
  successMessage,
}: {
  children: ReactNode;
  onSave: (data: FormData, form: HTMLFormElement) => Promise<unknown>;
  label?: string;
  onCancel?: () => void;
  cancelLabel?: string;
  className?: string;
  successMessage?: string;
}) {
  const task = useTask();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    await task.run(() => onSave(new FormData(form), form), successMessage);
  }
  return (
    <form onSubmit={submit} className={`workspace-form ${className}`}>
      <fieldset disabled={task.busy}>
        {children}
        <div className="workspace-actions">
          <button className="workspace-primary" type="submit">
            {task.busy ? "Αποθήκευση…" : label}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel}>
              {cancelLabel}
            </button>
          )}
        </div>
      </fieldset>
      {task.feedback}
    </form>
  );
}
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="workspace-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Heading({
  title,
  description,
  focusOnMount = false,
}: {
  title: string;
  description: string;
  focusOnMount?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (focusOnMount) heading.current?.focus(); }, [focusOnMount]);
  return (
    <div className="workspace-heading">
      <h1 ref={heading} tabIndex={focusOnMount ? -1 : undefined}>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
export function Pager({
  page,
  setPage,
  length,
}: {
  page: number;
  setPage: (page: number) => void;
  length: number;
}) {
  if (page === 0 && length < PAGE_SIZE) return null;
  return (
    <nav className="workspace-pager" aria-label="Σελίδες εγγραφών">
      <button
        type="button"
        disabled={page === 0}
        onClick={() => setPage(page - 1)}
      >
        Προηγούμενη
      </button>
      <span>Σελίδα {page + 1}</span>
      <button
        type="button"
        disabled={length < PAGE_SIZE}
        onClick={() => setPage(page + 1)}
      >
        Επόμενη
      </button>
    </nav>
  );
}

export function useUnsavedChanges(dirty: boolean) {
  const message = "Υπάρχουν μη αποθηκευμένες αλλαγές. Θέλετε να φύγετε χωρίς αποθήκευση;";
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const navigate = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download") || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin === window.location.origin && destination.pathname === window.location.pathname && destination.search === window.location.search) return;
      if (!window.confirm(message)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", navigate, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", navigate, true);
    };
  }, [dirty]);
  return () => !dirty || window.confirm(message);
}
export function Badge({ status }: { status: string }) {
  return (
    <span className={`workspace-badge state-${status}`}>
      {statuses[status] ?? status}
    </span>
  );
}
export function Table({
  headers,
  children,
  label,
}: {
  headers: string[];
  children: ReactNode;
  label: string;
}) {
  return (
    <div
      className="workspace-table"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
