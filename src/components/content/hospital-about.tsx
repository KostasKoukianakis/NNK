import { Localized } from "@/components/i18n/localized";
import { ArrowUpRight, Building2 } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { HOSPITAL } from "@/lib/constants";
import { CtaLink } from "@/components/ui/button";
import { findOrgNode } from "@/lib/content/organogram";
import { HospitalEditorialImage } from "./hospital-editorial-image";
import { HospitalMotion } from "./hospital-motion";
import { HospitalTeam, type HospitalProfile } from "./hospital-team";

const INFRASTRUCTURE = [
  {
    title: "Νοσηλευτική πτέρυγα",
    body: "Μικτή νοσηλευτική πτέρυγα 54 κλινών, από τις οποίες 9 για λοιμώδη νοσήματα.",
  },
  {
    title: "Χειρουργείο και επείγοντα",
    body: "Χειρουργείο με δύο αίθουσες. Ιατρείο επειγόντων περιστατικών, 24 ώρες.",
  },
  {
    title: "Υπερβαρική ιατρική",
    body: "Υπερβαρική ιατρική σε 24ωρη βάση για τον νότιο ελλαδικό χώρο, και παραπομπές κατόπιν έγκρισης ΓΕΝ.",
  },
  {
    title: "Εργαστήριο και διακομιδή",
    body: "Ακτινολογικό εργαστήριο με υπερήχους, ακτινογραφίες και αξονικές τομογραφίες (CT). Δύο ασθενοφόρα, κινητές μονάδες.",
  },
] as const;

const MILESTONES = [
  { figure: "1964", label: "Θεμελίωση", body: "30 Δεκεμβρίου, στη Σούδα.", image: null, alt: "Αρχειακή φωτογραφία", place: "left" },
  { figure: "1969", label: "Λειτουργία", body: "6 Φεβρουαρίου. Από τότε σε κτίριο τριών ορόφων.", image: "/media/hospital/hospital-exterior.jpg", alt: "Το Ναυτικό Νοσοκομείο Κρήτης στη Σούδα σήμερα", place: "right" },
  { figure: String(HOSPITAL.beds), label: "Κλίνες εν καιρώ ειρήνης", body: "Σε κινητοποίηση έως 116 κλίνες. Συνδρομή στο σχέδιο «Ξενοκράτης».", image: "/media/hospital/ct-room.jpg", alt: "Σύγχρονος εξοπλισμός του ΝΝΚ", place: "middle", tall: true },
  { figure: String(HOSPITAL.operatingRooms), label: "Χειρουργικές αίθουσες", body: "Σύγχρονη χειρουργική φροντίδα και υποστήριξη από εξειδικευμένο προσωπικό.", image: "/media/hospital/operating-room.jpg", alt: "Η χειρουργική ομάδα του ΝΝΚ", place: "right" },
  { figure: "24/7", label: "Ιατρείο επειγόντων", body: "Υγειονομική ετοιμότητα όλο το εικοσιτετράωρο.", image: "/media/hospital/laboratory.jpg", alt: "Υγειονομική φροντίδα στο ΝΝΚ", place: "left" },
  { figure: "30.000", label: "Ετήσια ραντεβού", body: "Περίπου 30.000 επισκέψεις στα εξωτερικά ιατρεία, σύμφωνα με τα δημοσιευμένα στοιχεία του Πολεμικού Ναυτικού.", image: "/media/hospital/ct-scanner.jpg", alt: "Αξονικός τομογράφος του ΝΝΚ", place: "middle" },
] as const;

function leadership(): HospitalProfile[] {
  const ids = ["diefthyntis", "ypodiefthyntis", "dny", "dou", "diy", "ddy", "dfy"];
  const people = ids.map((id) => findOrgNode(id)).filter((node): node is HospitalProfile => node !== null);
  people.push({
    id: "surgery-director",
    title: "Διευθυντής Χειρουργικής Κλινικής",
    name: "Χ. Αγαλιανός ΠΝ",
    rank: "Αντιπλοίαρχος (ΥΙ)",
    image: "/media/hospital/surgery-director.jpg",
    imageAlt: "Αντιπλοίαρχος (ΥΙ) Χ. Αγαλιανός ΠΝ",
    bio: "Διευθυντής της Χειρουργικής Κλινικής του ΝΝΚ είναι από το 2023 ο Αντχος(ΥΙ) Χ.Αγαλιανός Π.Ν.",
    detailHref: "/departments/cheirourgiki",
  });
  return people;
}

export function HospitalAbout() {
  return (
    <div className="history-page hospital-page">
      <HospitalMotion />
      <section id="istoriko" className="hospital-hero" aria-labelledby="hospital-title">
        <h1 id="hospital-title" className="hospital-hero-title"><T>{"Ναυτικό"}</T><span className="sr-only"> <T>{"Νοσοκομείο Κρήτης"}</T></span></h1>
        <div className="hospital-hero-media">
          <HospitalEditorialImage src="/media/hospital/hospital-exterior.jpg" alt="Το Ναυτικό Νοσοκομείο Κρήτης στη Σούδα σήμερα" sizes="100vw" preload />
          <div className="hospital-hero-copy">
            <p className="hospital-hero-title-on-image" aria-hidden="true"><T>{"Νοσοκομείο"}</T><br /><T>{"Κρήτης"}</T></p>
            <p className="hospital-hero-lead"><T>{"Από το 1969 στη Σούδα, το Ναυτικό Νοσοκομείο Κρήτης προσφέρει υγειονομική φροντίδα στους δικαιούχους του. Ένα νοσοκομείο με διακλαδική στελέχωση, κοινή αποστολή και επίκεντρο τον άνθρωπο."}</T></p>
          </div>
          <div className="hospital-stairs" aria-hidden="true"><span /><span /><span /></div>
        </div>
      </section>

      <section id="apostoli" className="hospital-mission" aria-labelledby="hospital-mission-title">
        <div className="hospital-section-rule"><p className="hospital-kicker"><T>{"Αποστολή"}</T></p><span className="hospital-kicker">[ΝΝΚ.1]</span></div>
        <p className="hospital-mission-intro hospital-mono hospital-reveal"><T>{"Παρέχουμε υπηρεσίες υγείας στους δικαιούχους, εκπαιδεύουμε το υγειονομικό προσωπικό και στηρίζουμε την επιχειρησιακή ετοιμότητα των Ενόπλων Δυνάμεων. Η επιστημονική έρευνα και η συνεχής εξέλιξη είναι μέρος της αποστολής μας."}</T></p>
        <h2 id="hospital-mission-title" className="hospital-mission-title hospital-reveal"><span><T>{"Η"}</T></span><span><T>{"αποστολή μας"}</T></span></h2>
        <div className="hospital-mission-follow hospital-mono hospital-reveal">
          <p><T>{"Το Ναυτικό Νοσοκομείο Κρήτης είναι Ανεξάρτητη Ναυτική Υπηρεσία και υπάγεται στον Υπαρχηγό του Γενικού Επιτελείου Ναυτικού."}</T></p>
          <p><T>{"Καλύπτει υγειονομικά τους σχηματισμούς Στρατού Ξηράς, Πολεμικού Ναυτικού και Πολεμικής Αεροπορίας στην Κρήτη, μαζί με τις λοιπές κατηγορίες δικαιούχων που ορίζει το ισχύον πλαίσιο."}</T></p>
          <Link href="/mission" className="hospital-text-link"><T>{"Περισσότερα για την αποστολή"}</T><ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>

      <section id="orosima" className="hospital-milestones" aria-labelledby="hospital-milestones-title">
        <div className="hospital-section-rule"><h2 id="hospital-milestones-title" className="hospital-kicker"><T>{"Η διαδρομή μας και το ΝΝΚ σήμερα"}</T></h2><span className="hospital-kicker">[ΝΝΚ.2]</span></div>
        <div className="hospital-milestone-rules" aria-hidden="true"><span /><span /><span /></div>
        <ol className="hospital-timeline">
          {MILESTONES.map((item, index) => (
            <li key={item.figure} id={index === 3 ? "monada" : undefined} className={`hospital-milestone hospital-milestone-${item.place} hospital-reveal${"tall" in item ? " hospital-milestone-tall" : ""}`}>
              <div className="hospital-milestone-content">
              <div className="hospital-milestone-media">
                {item.image ? <HospitalEditorialImage src={item.image} alt={item.alt} scrollIn sizes="(max-width: 600px) 80vw, (max-width: 991px) 40vw, 21vw" /> : (
                  <div className="hospital-archive-placeholder"><Building2 size={72} strokeWidth={0.65} aria-hidden="true" /><span><T>{"Αρχειακή φωτογραφία"}</T></span></div>
                )}
              </div>
              <div className="hospital-milestone-copy">
              <p className="hospital-milestone-figure"><T>{item.figure}</T></p>
              <h3 className="hospital-milestone-label"><T>{item.label}</T></h3>
              <p className="hospital-milestone-body"><T>{item.body}</T></p>
              </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="infrastructure" className="hospital-infrastructure" aria-labelledby="hospital-infrastructure-title">
        <h2 id="hospital-infrastructure-title"><T>{"Οι υποδομές μας"}</T></h2>
        <ul>
          {INFRASTRUCTURE.map((item, index) => (
            <li key={item.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3><T>{item.title}</T></h3>
              <p><T>{item.body}</T></p>
            </li>
          ))}
        </ul>
        <CtaLink href="/departments" variant="default" size="lg"><T>{"Κλινικές και τμήματα"}</T></CtaLink>
      </section>

      <section id="dioikisi" className="hospital-leadership" aria-labelledby="hospital-team-title">
        <h2 id="hospital-team-title" className="hospital-team-title hospital-reveal"><T>{"Διοίκηση"}</T>{" "}<br /><T>{"& άνθρωποι"}</T></h2>
        <HospitalTeam people={leadership()} />
        <div id="diatelesantes" className="hospital-leadership-foot"><p><T>{"Η διοίκηση και οι υπηρεσίες του νοσοκομείου συνεργάζονται για την καθημερινή φροντίδα και την ασφάλεια των ασθενών."}</T></p><Link href="/organization" className="hospital-text-link"><T>{"Οργανόγραμμα ΝΝΚ"}</T><ArrowUpRight size={22} aria-hidden="true" /></Link></div>
      </section>

      <section className="hospital-presentation" aria-labelledby="hospital-presentation-title">
        <h2 id="hospital-presentation-title" className="hospital-kicker"><T>Παρουσίαση του νοσοκομείου</T></h2>
        <Localized as="video" controls playsInline preload="none" poster="/media/hospital/nnk-hero-202612-poster.webp"  aria-labelledby="hospital-presentation-title">
          <Localized as="source" src="/media/hospital/nnk-presentation-202612.mp4" type="video/mp4" />
          <T>Το πρόγραμμα περιήγησής σας δεν υποστηρίζει την αναπαραγωγή βίντεο.</T>
        </Localized>
      </section>

    </div>
  );
}
