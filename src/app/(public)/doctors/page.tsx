import { requirePublishedCmsPage } from "@/lib/cms/client";
import { PATIENT_SERVICES } from "@/lib/constants";
import { localizeMetadata } from "@/lib/i18n/server";

import { Text as T } from "@/components/i18n/locale-provider";
import type { Metadata } from "next";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { PageShell } from "@/components/ui/glass";
import { listDepartments, listPublishedDoctors } from "@/lib/queries/catalog";

const metadata: Metadata = {
  title: "Ιατροί",
};

export default async function DoctorsPage() {
  await requirePublishedCmsPage();
  const [doctors, departments] = await Promise.all([
    listPublishedDoctors(),
    listDepartments(),
  ]);
  const departmentName = new Map(departments.map((item) => [item.id, item.name]));

  return (
    <PageShell wide>
      <h1 className="text-5xl"><T>{"Ιατροί"}</T></h1>
      <p className="mt-3 max-w-prose text-lg text-[var(--muted)]"><T>{"Δημόσιο μητρώο ιατρών εξωτερικών ιατρείων. Για ραντεβού χρησιμοποιήστε το portal ή καλέστε τη γραμματεία."}</T></p>
      {doctors.length === 0 ? (
        <p className="mt-10 rounded-2xl bg-white/30 p-6"><T>{"Το μητρώο θα εμφανιστεί μετά τη σύνδεση με τη βάση. Μέχρι τότε καλέστε 28210 82628."}</T></p>
      ) : (
        <ul className="mt-10 grid gap-3 lg:grid-cols-2">
          {doctors.map((doctor) => (
            <li key={doctor.id} className="grid gap-1 rounded-2xl bg-white/30 px-4 py-4 md:grid-cols-3">
              <p className="font-semibold"><T>{doctor.full_name}</T></p>
              <p><T>{doctor.specialty}</T></p>
              <p className="text-[var(--muted)]">
                <T>{departmentName.get(doctor.department_id) ?? ""}</T>
              </p>
            </li>
          ))}
        </ul>
      )}
      <Link className="mt-8 inline-block font-semibold underline-offset-4 hover:underline" href={PATIENT_SERVICES.home}><T>{"Κλείσιμο ραντεβού"}</T></Link>
    </PageShell>
  );
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
