import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAccount } from "@/lib/auth/session";
import { createClient } from "@/utils/supabase/server";
import { DashboardHeading } from "@/components/dashboard/shell";
import { SubmissionStatusForm } from "@/components/dashboard/submission-status-form";
import { SUBMISSION_TITLES } from "@/lib/validations/feedback";
import type { FormSubmission } from "@/lib/queries/submissions";
import styles from "@/components/dashboard/dashboard.module.css";

export default async function SubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccount(["admin"]);
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { data, error } = await (await createClient()).from("form_submissions").select("id,form_id,status,answers,created_at,reviewed_at").eq("id", id).maybeSingle();
  if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση της υποβολής.");
  if (!data) notFound();
  const submission = data as FormSubmission;
  const formatDate = (date: string) => new Intl.DateTimeFormat("el-GR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Athens" }).format(new Date(date));
  return <>
    <Link className={styles.textLink} href="/admin/submissions">Επιστροφή στις υποβολές</Link>
    <DashboardHeading label="Υποβολή φόρμας" title={SUBMISSION_TITLES[submission.form_id]}><time dateTime={submission.created_at}>{formatDate(submission.created_at)}</time></DashboardHeading>
    <section className={styles.panel} aria-label="Απαντήσεις φόρμας"><dl className={styles.submissionAnswers}>{submission.answers.map(answer => <div key={answer.name}><dt>{answer.label}</dt><dd>{answer.value === "on" ? "Ναι" : answer.value}</dd></div>)}</dl></section>
    <section className={styles.panel}><h2>Διαχείριση υποβολής</h2><SubmissionStatusForm id={id} status={submission.status} />{submission.reviewed_at && <p className={styles.hint}>Τελευταία ενημέρωση: {formatDate(submission.reviewed_at)}</p>}</section>
  </>;
}
