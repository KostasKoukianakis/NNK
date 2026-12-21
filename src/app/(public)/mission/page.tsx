import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";

import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";
import type { Metadata } from "next";
import { SERVICE_PAGES } from "@/lib/content/hospital-services";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { CtaLink } from "@/components/ui/button";
import { PageShell } from "@/components/ui/glass";

const metadata: Metadata = {
  title: "Αποστολή",
};

const MISSION_POINTS = [
  "Να παρέχει υπηρεσίες υγείας στις προβλεπόμενες, από το εκάστοτε ισχύον ρυθμιστικό πλαίσιο, κατηγορίες δικαιούχων.",
  "Η εκπαίδευση του ιατρικού, νοσηλευτικού και λοιπού υγειονομικού προσωπικού.",
  "Η υλοποίηση των ανατιθέμενων έργων που προβλέπονται στην επιχειρησιακή σχεδίαση, σε ειρήνη και σε κινητοποίηση.",
  "Η διεξαγωγή επιστημονικής έρευνας, με σκοπό τη σχεδίαση, οργάνωση, προπαρασκευή και παροχή της απαραίτητης υγειονομικής υποστήριξης στις Διοικήσεις, Υπηρεσίες και Μονάδες του ΠΝ στην Κρήτη, σε συνεργασία με τους λοιπούς Κλάδους των ΕΔ, ώστε να εξασφαλιστεί η απρόσκοπτη διεξαγωγή των επιχειρήσεων.",
] as const;

const PILLARS = [
  {
    title: "Συνεχής εκπαίδευση",
    body: "Διαρκής εκπαίδευση, καινοτομία και χρήση σύγχρονων μεθόδων και τεχνολογίας.",
  },
  {
    title: "Άριστη ποιότητα υπηρεσιών",
    body: "Υπηρεσίες με έμφαση στην ποιότητα και στην ασφάλεια των ασθενών.",
  },
  {
    title: "Σεβασμός στον άνθρωπο",
    body: "Απόλυτη προτεραιότητα στην υγεία και την αξιοπρέπεια κάθε ασθενούς.",
  },
] as const;

export default async function MissionPage() {
  await requirePublishedCmsPage();
  return (
    <PageShell wide>
      <p className="font-mono text-xs uppercase tracking-[0.08em] text-white/55"><T>{"Λίγα λόγια για το νοσοκομείο"}</T></p>
      <h1 className="mt-3 text-5xl"><T>{"Αποστολή"}</T></h1>
      <p className="mt-6 max-w-3xl text-xl text-white/85"><T>{"Η αποστολή του Ναυτικού Νοσοκομείου Κρήτης είναι:"}</T></p>

      <ul className="mt-8 max-w-3xl space-y-4 text-lg text-white/90">
        {MISSION_POINTS.map((point) => (
          <li key={point} className="flex gap-3">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-[1px] bg-white" />
            <span><T>{point}</T></span>
          </li>
        ))}
      </ul>

      <div className="mt-8 max-w-3xl space-y-4 text-lg text-white/85">
        {SERVICE_PAGES["nosokomeio/apostoli"].lead.map((paragraph) => <p key={paragraph}><T>{paragraph}</T></p>)}
      </div>

      <p className="mt-8 max-w-3xl text-white/75"><T>{"Το ΝΝΚ είναι ανεξάρτητη ναυτική υπηρεσία υπαγόμενο στον Υπαρχηγό ΓΕΝ. Είναι το μόνο νοσοκομείο των ΕΔ με διακλαδική στελέχωση και καλύπτει τους σχηματισμούς ΣΞ, ΠΝ και ΠΑ στην Κρήτη. Εν καιρώ ειρήνης συνδράμει στο σχέδιο «Ξενοκράτης»."}</T></p>

      <div className="mt-14 grid gap-6 sm:grid-cols-3">
        {PILLARS.map((item) => (
          <article key={item.title} className="border-t border-white/20 pt-5">
            <h2 className="text-xl font-medium"><T>{item.title}</T></h2>
            <p className="mt-3 text-white/70"><T>{item.body}</T></p>
          </article>
        ))}
      </div>

      <div className="mt-12 grid gap-10 border-t border-white/15 pt-12 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl"><T>{"Καταδυτική και υπερβαρική ιατρική"}</T></h2>
          <p className="mt-4 max-w-prose text-lg text-white/85"><T>{"Η μονάδα καλύπτει καταδυτικά ατυχήματα όλο τον χρόνο για το προσωπικό ΕΔ και ΣΑ, καθώς και για Έλληνες και αλλοδαπούς πολίτες, από την Κρήτη και το νοτιοανατολικό Αιγαίο. Δεν αναλαμβάνει περιστατικά που χρειάζονται εντατική νοσηλεία και μηχανική υποστήριξη αναπνοής."}</T></p>
          <p className="mt-4 max-w-prose text-white/75"><T>{"Κάνει υπερβαρική οξυγονοθεραπεία σε προσωπικό των ΕΔ και προστατευόμενα μέλη, και σε ασθενείς κατόπιν παραπομπής από νοσοκομεία της Κρήτης. Διενεργεί εξετάσεις καταδυτικής ικανότητας. Συμμετέχει σε ασκήσεις και στο ΚΕΝΑΠ (NMIOTC)."}</T></p>
          <Link
            className="mt-6 inline-block font-semibold underline-offset-4 hover:underline"
            href="/departments/ypervariki"
          ><T>{"Τμήμα υπερβαρικής"}</T></Link>
        </div>
        <div>
          <h2 className="text-3xl"><T>{"Οργανόγραμμα"}</T></h2>
          <p className="mt-4 max-w-prose text-lg text-white/85"><T>{"Η δομή του νοσοκομείου περιλαμβάνει ιατρική, νοσηλευτική, διοικητική και οικονομική υπηρεσία, με τις κλινικές και τα εξωτερικά ιατρεία στη Σούδα."}</T></p>
          <div className="mt-6">
            <CtaLink href="/organization"><T>{"Οργάνωση ΝΝΚ"}</T></CtaLink>
          </div>
        </div>
      </div>
      {SERVICE_PAGES["nosokomeio/apostoli"].sections.map((section) => (
        <section key={section.title} className="mt-12 border-t border-white/15 pt-12">
          <h2 className="text-3xl"><T>{section.title}</T></h2>
          <div className="mt-4 max-w-prose space-y-4 text-lg text-white/85">
            {section.body?.map((paragraph) => <p key={paragraph}><T>{paragraph}</T></p>)}
          </div>
        </section>
      ))}
      <section className="mt-12 border-t border-white/15 pt-12">
        <h2 className="text-3xl"><T>{"Παρουσίαση του ΝΝΚ"}</T></h2>
        <Localized as="video" controls preload="metadata" className="mt-6 w-full rounded-2xl" aria-label="Παρουσίαση Ναυτικού Νοσοκομείου Κρήτης">
          <Localized as="source" src="/media/hospital/nnk-presentation.mp4" type="video/mp4" />
        </Localized>
      </section>
    </PageShell>
  );
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
