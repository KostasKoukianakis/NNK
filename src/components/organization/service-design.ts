export type ServiceArtKind = "care-plan" | "nursing-chart" | "folders" | "staff-badge" |
  "mortar" | "hospital-medicines" | "naval-pharmacy" | "ledger";

type ServiceDesign = {
  title: string[];
  description: string;
  art: ServiceArtKind;
  label: string;
  parent?: { href: string; label: string };
  editorial?: { topics: string[]; sectionLabels?: string[] };
};

const NURSING = { href: "/p/organosi/nosileftiki", label: "Νοσηλευτική Υπηρεσία" };
const PHARMACY = { href: "/p/organosi/farmakeftiki", label: "Φαρμακευτική Υπηρεσία" };

export const SERVICE_DESIGNS: Record<string, ServiceDesign> = {
  "organosi/ekpaidefsi": {
    title: ["Γραφείο", "Εκπαίδευσης ΝΝΚ"],
    description: "Συνεχής εκπαίδευση, επιστημονική έρευνα και υγειονομική ετοιμότητα.",
    art: "staff-badge", label: "Εκπαίδευση προσωπικού",
    editorial: { topics: ["Εκπαίδευση", "Έρευνα", "Στελέχωση"] },
  },
  "organosi/dioikitiki": {
    title: ["Διοικητική", "Υπηρεσία"],
    description: "Η οργάνωση πίσω από την καθημερινή λειτουργία του νοσοκομείου.",
    art: "folders", label: "Διοικητική υποστήριξη",
    editorial: { topics: ["Διοίκηση", "Οργάνωση", "Προσωπικό"] },
  },
  "organosi/dioikitiki/politiko-prosopiko": {
    title: ["Πολιτικό", "Προσωπικό"],
    description: "Δίπλα στους ανθρώπους που στηρίζουν το νοσοκομείο.",
    art: "staff-badge", label: "Διοικητική Υπηρεσία",
    parent: { href: "/p/organosi/dioikitiki", label: "Διοικητική Υπηρεσία" },
    editorial: {
      topics: ["Προσωπικό", "Αρμοδιότητες", "Επικοινωνία"],
      sectionLabels: ["Προσωπικό", "Αρμοδιότητες", "Επικοινωνία"],
    },
  },
  "organosi/oikonomiki": {
    title: ["Οικονομική", "Υπηρεσία."],
    description: "Υπεύθυνη διαχείριση. Σταθερή υποστήριξη της φροντίδας.",
    art: "ledger", label: "Οικονομική διαχείριση",
  },
  "organosi/farmakeftiki": {
    title: ["Φαρμακευτική", "Υπηρεσία"],
    description: "Η σωστή φροντίδα περνά και από το φάρμακο.",
    art: "mortar", label: "Φαρμακευτική φροντίδα",
    editorial: { topics: ["Φροντίδα", "Φάρμακο", "Εκπαίδευση"] },
  },
  "organosi/farmakeftiki/nosokomeiako": {
    title: ["Νοσοκομειακό", "φαρμακείο"],
    description: "Από την ασφαλή προμήθεια, στη φροντίδα του ασθενούς.",
    art: "hospital-medicines", label: "Φαρμακευτική Υπηρεσία", parent: PHARMACY,
    editorial: { topics: ["Προμήθειες", "Ασφάλεια", "Κλινική υποστήριξη"] },
  },
  farmakeio: {
    title: ["Στρατιωτικό", "φαρμακείο"],
    description: "Φαρμακευτική εξυπηρέτηση για τους δικαιούχους του ΝΝΚ.",
    art: "naval-pharmacy", label: "Υποκατάστημα Στρατιωτικού Φαρμακείου", parent: PHARMACY,
    editorial: { topics: ["Φάρμακο", "Φροντίδα", "Εξυπηρέτηση"] },
  },
  "organosi/nosileftiki/filosofia": {
    title: ["Φιλοσοφία", "και προτεραιότητες"],
    description: "Ασφάλεια, συνεργασία και σεβασμός στον άνθρωπο.",
    art: "care-plan", label: "Φιλοσοφία και προτεραιότητες", parent: NURSING,
    editorial: {
      topics: ["Ασφάλεια", "Συνεργασία", "Ετοιμότητα"],
      sectionLabels: ["Ασφάλεια", "Πρακτική", "Συνεργασία", "Ετοιμότητα", "Εκπαίδευση", "Αξίες", "Βελτίωση"],
    },
  },
  "organosi/nosileftiki/organosi": {
    title: ["Οργάνωση", "και αρμοδιότητες"],
    description: "Ο συντονισμός που ενώνει τους ανθρώπους της Νοσηλευτικής Υπηρεσίας.",
    art: "nursing-chart", label: "Οργάνωση και αρμοδιότητες", parent: NURSING,
    editorial: {
      topics: ["Συντονισμός", "Εποπτεία", "Νοσηλευτικό προσωπικό"],
      sectionLabels: ["Αρμοδιότητες", "Εκπαίδευση και δράσεις"],
    },
  },
  "organosi/nosileftiki/diefthyntria": {
    title: ["Σπυριδούλα", "Νικολιδάκη."],
    description: "Πλοίαρχος (ΥΝ) ΠΝ",
    art: "nursing-chart", label: "Διευθύντρια Νοσηλευτικής Υπηρεσίας", parent: NURSING,
  },
};

export const SECTOR_DESIGNS: Record<string, { title: string[]; description: string; slugs: string[] }> = {
  "organosi/iatrikh/cheirourgikos": {
    title: ["Χειρουργικός", "τομέας."], description: "Κλινικές και τμήματα χειρουργικής φροντίδας.",
    slugs: ["cheirourgiki", "orthopediki", "ofthalmologiki", "orl", "plastiki", "anaisthisiologiko", "cheirourgeio"],
  },
  "organosi/iatrikh/pathologikos": {
    title: ["Παθολογικός", "τομέας."], description: "Εξειδικευμένη διάγνωση, θεραπεία και παρακολούθηση.",
    slugs: ["pathologiki", "kardiologiki", "psychiatriki", "ypervariki"],
  },
  "organosi/iatrikh/ypostirixi": {
    title: ["Υποστηρικτικά", "τμήματα."], description: "Υπηρεσίες που συμπληρώνουν τη φροντίδα του ανθρώπου.",
    slugs: ["diaitologiko", "psychologia", "odontiatriko", "pneumonologiko", "aktinologiko", "viopathologiko", "fysikotherapeftirio", "aposteirosi"],
  },
};
