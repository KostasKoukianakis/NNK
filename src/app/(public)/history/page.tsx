import type { Metadata } from "next";
import { HistoryIndex } from "@/components/content/history-index";
import { HistoryLetters } from "@/components/content/history-letters";
import { HistoryMilestones } from "@/components/content/history-milestones";
import { BlueDitherImage } from "@/components/visual/blue-dither-image";
import { HOSPITAL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Ιστορικό",
};

const LEAD = `Το ${HOSPITAL.name} είναι Ανεξάρτητη Ναυτική Υπηρεσία και υπάγεται με σχέση πλήρους διοίκησης στον Αρχηγό του Γενικού Επιτελείου Ναυτικού. Είναι το μόνο νοσοκομείο των Ενόπλων Δυνάμεων με διακλαδική στελέχωση.`;

const COVERAGE =
  "Καλύπτει υγειονομικά τους σχηματισμούς Στρατού Ξηράς, Πολεμικού Ναυτικού και Πολεμικής Αεροπορίας στην Κρήτη, μαζί με τις λοιπές κατηγορίες δικαιούχων που ορίζει το ισχύον πλαίσιο.";

const MISSION =
  "Η αποστολή που διαμορφώθηκε σε αυτή τη διαδρομή παραμένει η παροχή υπηρεσιών υγείας στους δικαιούχους, η εκπαίδευση του ιατρικού, νοσηλευτικού και λοιπού υγειονομικού προσωπικού, η υλοποίηση των έργων της επιχειρησιακής σχεδίασης σε ειρήνη και σε κινητοποίηση, και η επιστημονική έρευνα για την υγειονομική υποστήριξη των μονάδων του Πολεμικού Ναυτικού στην Κρήτη.";

const UNIT = [
  "Η μονάδα αναπτύχθηκε ως το νοσοκομείο της φρουράς και των συμμαχικών δυνάμεων στη Σούδα. Διαθέτει ιατρείο επειγόντων όλο το εικοσιτετράωρο, δύο χειρουργικές αίθουσες και εξωτερικά ιατρεία κατόπιν ραντεβού. Ιδιαίτερο σκέλος της εξέλιξής της είναι το τμήμα καταδυτικής και υπερβαρικής ιατρικής, που καλύπτει καταδυτικά ατυχήματα στην Κρήτη και το νοτιοανατολικό Αιγαίο και δέχεται παραπομπές από νοσοκομεία κατόπιν έγκρισης του ΓΕΝ.",
  `Κατά τα δημοσιευμένα στοιχεία του Πολεμικού Ναυτικού, οι εισαγωγές ανέρχονται σε περίπου ${HOSPITAL.annualAdmissions.toLocaleString("el-GR")} τον χρόνο. Από αυτές, 30–35% αφορούν εν ενεργεία προσωπικό, 50% μέλη οικογενειών και 15–20% τα Σώματα Ασφαλείας. Στα εξωτερικά ιατρεία πραγματοποιούνται περίπου ${HOSPITAL.annualOutpatientVisits.toLocaleString("el-GR")} ραντεβού, από τα οποία το 40% αφορά εν ενεργεία προσωπικό, συμπεριλαμβανομένων περίπου 7.000 εξετάσεων του ακτινολογικού.`,
  "Πέρα από τη νοσηλεία, στο νοσοκομείο λειτουργεί η Επιτροπή Απαλλαγών Νομού Κρήτης και στεγάζεται το υποκατάστημα του Στρατιωτικού Φαρμακείου Αθηνών. Συνεδριάζει επίσης η Επιτροπή Απαλλαγών της V Μεραρχίας Κρητών για το προσωπικό του Στρατού Ξηράς.",
] as const;

const MILESTONES = [
  {
    figure: "1964",
    label: "Θεμελίωση",
    body: "30 Δεκεμβρίου, στη Σούδα.",
    image: "/images/history-mile-1964.jpg",
    place: "a",
  },
  {
    figure: "1969",
    label: "Λειτουργία",
    body: "6 Φεβρουαρίου. Από τότε σε κτίριο τριών ορόφων.",
    image: "/images/history-mile-1969.jpg",
    place: "c",
    tall: true,
  },
  {
    figure: String(HOSPITAL.beds),
    label: "Κλίνες",
    body: `Εν ειρήνη. Σε κινητοποίηση έως ${HOSPITAL.bedsSurge}. Συνδρομή στο σχέδιο «Ξενοκράτης».`,
    image: "/images/history-towers.jpg",
    place: "b",
  },
] as const;

const COMMANDER = [
  "Το νοσοκομείο είναι Ανεξάρτητη Ναυτική Υπηρεσία και υπάγεται στον Αρχηγό ΓΕΝ.",
  `Ονομαστικά βιογραφικά δεν αναρτώνται. Για υπηρεσιακά θέματα καλέστε τη διεύθυνση στο ${HOSPITAL.phones.directorate}.`,
] as const;

const SECRETARIAT = [
  `Η γραμματεία εξυπηρετεί ${HOSPITAL.secretariatHours}. Σαββατοκύριακα και αργίες μένει κλειστή.`,
  `Τηλέφωνο ${HOSPITAL.phones.secretariat}. Από εδώ κλείνονται ραντεβού, δηλώσεις προσέλευσης και αιτήματα φακέλου. Δεν στέλνονται δεδομένα υγείας με email.`,
] as const;

const FORMER = [
  "Ονομαστικός κατάλογος διατελεσάντων διοικητών δεν αναρτάται.",
  "Τα ιστορικά ορόσημα της μονάδας βρίσκονται στην ενότητα ορόσημα.",
] as const;

export default function HistoryPage() {
  return (
    <div className="history-page">
      <HistoryLetters />
      <HistoryIndex />
      <section id="istoriko" className="op-hero" aria-labelledby="history-title">
        <div className="op-hero-top">
          <h1 id="history-title" className="op-title">
            <span className="op-title-above">Ιστορικό</span>
            <span className="sr-only"> Ναυτικού Νοσοκομείου Κρήτης</span>
          </h1>
        </div>

        <div className="op-hero-stack">
          <div className="op-hero-plate">
            <BlueDitherImage
              src="/images/history-towers.jpg"
              className="op-hero-dither"
              ink="#044ab3"
              paper="#9eb6e8"
            />

            <div className="op-hero-copy">
              <p className="op-title-on-band" aria-hidden="true">
                Ναυτικού Νοσοκομείου
              </p>
              <p className="op-hero-lead">{LEAD}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="apostoli" className="op-section" aria-labelledby="history-mission">
        <div className="hist-ruled">
          <div className="op-section-head">
            <p className="op-label">Αποστολή</p>
            <span className="op-label-code">[ΝΝΚ.1]</span>
          </div>
          <p className="hist-col">{MISSION}</p>
        </div>

        <h2 id="history-mission" className="op-display-split">
          <span>Η</span>
          <span>αποστολή</span>
        </h2>

        <p className="hist-col hist-col-follow">{COVERAGE}</p>
      </section>

      <section id="orosima" className="op-section" aria-labelledby="history-miles">
        <div className="op-section-head">
          <h2 id="history-miles" className="op-label">
            Ορόσημα
          </h2>
          <span className="op-label-code">[ΝΝΚ.2]</span>
        </div>

        <div className="hist-mile-frame">
          <div className="hist-mile-rules" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <HistoryMilestones items={MILESTONES} />
        </div>
      </section>

      <section id="monada" className="op-section" aria-labelledby="history-unit">
        <div className="op-section-head">
          <p className="op-label">Η μονάδα</p>
          <span className="op-label-code">[ΝΝΚ.3]</span>
        </div>

        <h2 id="history-unit" className="op-display-split">
          <span>Στη</span>
          <span>Σούδα</span>
        </h2>

        <div className="hist-stack">
          {UNIT.map((paragraph) => (
            <p key={paragraph} className="hist-col">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <div className="hist-sheet">
      <section id="dioikitis" className="op-section" aria-labelledby="history-commander">
        <div className="op-section-head">
          <p className="op-label">Διοικητής</p>
          <span className="op-label-code">[ΝΝΚ.4]</span>
        </div>
        <h2 id="history-commander" className="op-display-split">
          <span>Ο</span>
          <span>διοικητής</span>
        </h2>
        <div className="hist-stack">
          {COMMANDER.map((paragraph) => (
            <p key={paragraph} className="hist-col">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section id="grammateia" className="op-section" aria-labelledby="history-secretariat">
        <div className="op-section-head">
          <p className="op-label">Γενική γραμματεία</p>
          <span className="op-label-code">[ΝΝΚ.5]</span>
        </div>
        <h2 id="history-secretariat" className="op-display-split">
          <span>Η</span>
          <span>γραμματεία</span>
        </h2>
        <div className="hist-stack">
          {SECRETARIAT.map((paragraph) => (
            <p key={paragraph} className="hist-col">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section id="diatelesantes" className="op-section" aria-labelledby="history-former">
        <div className="op-section-head">
          <p className="op-label">Διατελέσαντες διοικητές</p>
          <span className="op-label-code">[ΝΝΚ.6]</span>
        </div>
        <h2 id="history-former" className="op-display-split">
          <span>Οι</span>
          <span>διοικητές</span>
        </h2>
        <div className="hist-stack">
          {FORMER.map((paragraph) => (
            <p key={paragraph} className="hist-col">
              {paragraph}
            </p>
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}
