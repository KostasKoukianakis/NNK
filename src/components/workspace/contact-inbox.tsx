"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Mail, X } from "lucide-react";
import { api, DataState, dateTime, Field, Heading, PAGE_SIZE, Pager, Table, useData, useTask } from "./shared";
import styles from "./contact-inbox.module.css";

interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  category: string;
  subject: string;
  message: string;
  status: string;
  version: number;
  created_at: string;
  notification_id: string | null;
  read_at: string | null;
}
const categories: Record<string, string> = {general: "Γενικές πληροφορίες", appointment: "Ραντεβού", technical: "Τεχνική υποστήριξη"};
const statuses: Record<string, string> = {new: "Νέο", in_progress: "Σε επεξεργασία", resolved: "Ολοκληρωμένο"};

export function ContactInbox({ technicalOnly }: { technicalOnly: boolean }) {
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const task = useTask();
  const client = useQueryClient();
  const query = useData<ContactMessage[]>(`/api/admin/contact-messages?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}${filter ? `&status=${filter}` : ""}`);
  const selectedId = selected?.id;
  useEffect(() => {
    if (!selectedId) return;
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [selectedId]);

  function open(row: ContactMessage, button: HTMLButtonElement) {
    opener.current = button;
    setSelected(row);
    if (row.notification_id && !row.read_at) void task.run(async () => {
      await api(`/api/notifications/${row.notification_id}/read`, "POST", {});
      await client.invalidateQueries({queryKey:["nnk", "/api/notifications?unread=true&limit=100"]});
    }, "");
  }

  return <>
    <Heading title="Μηνύματα επικοινωνίας" description={technicalOnly ? "Τεχνικά αιτήματα από τη δημόσια φόρμα επικοινωνίας." : "Αιτήματα από τη δημόσια φόρμα. Τα τεχνικά θέματα κοινοποιούνται και στον IT."} />
    <div className="workspace-toolbar">
      <Field label="Κατάσταση"><select value={filter} onChange={event => { setFilter(event.target.value); setPage(0); }}><option value="">Όλες</option>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
      <button type="button" disabled={query.isFetching} onClick={() => void query.refetch()}>Ανανέωση</button>
    </div>
    <DataState loading={query.isPending} error={query.error} empty={!query.data?.length}>
      <Table label="Μηνύματα επικοινωνίας" headers={["Παραλαβή", "Αποστολέας", "Θέμα", "Κατηγορία", "Κατάσταση", "Ενέργειες"]}>
        {query.data?.map(row => <tr key={row.id}>
          <td>{dateTime(row.created_at)}{row.notification_id && !row.read_at && <span className={styles.unread}>Μη αναγνωσμένο</span>}</td>
          <td><strong>{row.full_name}</strong><span className={styles.email}>{row.email}</span></td>
          <td className={styles.subject}>{row.subject}</td><td>{categories[row.category]}</td>
          <td><span className={styles.status} data-status={row.status}>{statuses[row.status]}</span></td>
          <td><button type="button" onClick={event => open(row, event.currentTarget)} aria-label={`Προβολή μηνύματος: ${row.subject}`}>Προβολή</button></td>
        </tr>)}
      </Table>
    </DataState>
    <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
    {!selected && task.feedback}
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="contact-message-title" onClose={() => { setSelected(null); opener.current?.focus(); }} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      {selected && <div className={styles.detail}>
        <header><div><p>{categories[selected.category]} · {dateTime(selected.created_at)}</p><h2 id="contact-message-title">{selected.subject}</h2></div><button type="button" onClick={() => dialog.current?.close()} aria-label="Κλείσιμο μηνύματος"><X size={20} /></button></header>
        <dl><div><dt>Αποστολέας</dt><dd>{selected.full_name}</dd></div><div><dt>Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd></div>{selected.phone && <div><dt>Τηλέφωνο</dt><dd>{selected.phone}</dd></div>}</dl>
        <p className={styles.message}>{selected.message}</p>
        <div className={styles.actions}><a className="workspace-link-button" href={`mailto:${selected.email}?subject=${encodeURIComponent(`Απάντηση: ${selected.subject}`)}`}><Mail size={17} aria-hidden="true" />Απάντηση με email</a><span className={styles.status} data-status={selected.status}>{statuses[selected.status]}</span></div>
        <div className={styles.actions}>{Object.entries(statuses).filter(([value]) => value !== selected.status).map(([value, label]) => <button key={value} type="button" disabled={task.busy} onClick={() => void task.run(async () => {
          const updated = await api<{status:string; version:number}>(`/api/admin/contact-messages/${selected.id}`, "PATCH", {status:value, version:selected.version});
          setSelected({...selected, ...updated});
        }, "Η κατάσταση ενημερώθηκε.")}>{value === "in_progress" ? "Σε επεξεργασία" : value === "resolved" ? "Ολοκλήρωση αιτήματος" : label}</button>)}</div>
        {task.feedback}
        <p className={styles.note}>Η απάντηση ανοίγει την εφαρμογή email. Η ολοκλήρωση αφορά την κατάσταση του αιτήματος.</p>
      </div>}
    </dialog>
  </>;
}
