export type FooterJourney = {
  eyebrow: string;
  heading: readonly [string, string];
  label: string;
  href: string;
};

const JOURNEYS = {
  hospital: {
    eyebrow: "Ναυτικό Νοσοκομείο Κρήτης",
    heading: ["Γνωρίστε", "το νοσοκομείο"],
    label: "Η ιστορία και οι άνθρωποί μας",
    href: "/hospital",
  },
  clinics: {
    eyebrow: "Κλινικές και υπηρεσίες",
    heading: ["Οι άνθρωποι", "της φροντίδας"],
    label: "Γνωρίστε τις κλινικές μας",
    href: "/departments",
  },
  appointments: {
    eyebrow: "Εξωτερικά ιατρεία",
    heading: ["Το επόμενο", "βήμα φροντίδας"],
    label: "Πρόγραμμα εξωτερικών ιατρείων",
    href: "/outpatient",
  },
  visit: {
    eyebrow: "Πρόσβαση στο ΝΝΚ",
    heading: ["Σας περιμένουμε", "στη Σούδα"],
    label: "Πώς θα έρθετε στο νοσοκομείο",
    href: "/access",
  },
  directions: {
    eyebrow: "Πρόσβαση στο νοσοκομείο",
    heading: ["Η διαδρομή", "προς το ΝΝΚ"],
    label: "Δείτε πώς θα έρθετε",
    href: "/access",
  },
  preparation: {
    eyebrow: "Οδηγίες ασθενών",
    heading: ["Πριν από", "την επίσκεψη"],
    label: "Προετοιμαστείτε για την επίσκεψή σας",
    href: "/guidelines",
  },
  admission: {
    eyebrow: "Νοσηλεία στο ΝΝΚ",
    heading: ["Προετοιμαστείτε", "για τη νοσηλεία"],
    label: "Πληροφορίες για την εισαγωγή",
    href: "/admission",
  },
  rights: {
    eyebrow: "Δικαιώματα ασθενών",
    heading: ["Φροντίδα", "με σεβασμό"],
    label: "Τα δικαιώματα και οι υποχρεώσεις σας",
    href: "/rights",
  },
  contact: {
    eyebrow: "Επικοινωνία με το ΝΝΚ",
    heading: ["Δίπλα σας", "σε κάθε βήμα"],
    label: "Επικοινωνήστε μαζί μας",
    href: "/contact",
  },
  feedback: {
    eyebrow: "Η γνώμη σας μετράει",
    heading: ["Είμαστε εδώ", "να σας ακούσουμε"],
    label: "Μιλήστε με τη γραμματεία",
    href: "/contact",
  },
  organization: {
    eyebrow: "Η ομάδα του νοσοκομείου",
    heading: ["Μια ομάδα", "για την υγεία"],
    label: "Δείτε το οργανόγραμμα",
    href: "/organization",
  },
  mission: {
    eyebrow: "Η αποστολή μας",
    heading: ["Με κοινή", "αποστολή"],
    label: "Η αποστολή του ΝΝΚ",
    href: "/mission",
  },
  news: {
    eyebrow: "Ανακοινώσεις του ΝΝΚ",
    heading: ["Όλα τα νέα", "του νοσοκομείου"],
    label: "Δείτε όλες τις ανακοινώσεις",
    href: "/announcements",
  },
} as const satisfies Record<string, FooterJourney>;

const PAGE_JOURNEYS: Record<string, keyof typeof JOURNEYS> = {
  "/": "hospital",
  "/about": "clinics",
  "/hospital": "clinics",
  "/mission": "hospital",
  "/contribution": "mission",
  "/organization": "clinics",
  "/departments": "appointments",
  "/doctors": "appointments",
  "/outpatient": "visit",
  "/admission": "preparation",
  "/guidelines": "rights",
  "/eligibility": "appointments",
  "/rights": "feedback",
  "/emergency": "directions",
  "/access": "appointments",
  "/phones": "contact",
  "/contact": "visit",
  "/announcements": "hospital",
  "/privacy": "rights",
  "/p/asthenis/lista-cheirourgeiou": "admission",
  "/p/asthenis/parapona": "feedback",
  "/p/asthenis/erotimatologia": "feedback",
  "/p/farmakeio": "contact",
  "/p/pye": "preparation",
};

// Each page recommends a relevant next section, including nested content pages.
export function getFooterJourney(pathname: string): FooterJourney {
  const path = pathname.replace(/\/+$/, "") || "/";
  const exact = PAGE_JOURNEYS[path];
  if (exact) return JOURNEYS[exact];
  if (path.startsWith("/announcements/")) return JOURNEYS.news;
  if (path.startsWith("/departments/")) return JOURNEYS.contact;
  if (path.startsWith("/organization/") || path.startsWith("/p/organosi")) return JOURNEYS.organization;
  if (path.startsWith("/p/nosokomeio")) return JOURNEYS.hospital;
  if (path.startsWith("/p/asthenis")) return JOURNEYS.preparation;
  if (path.startsWith("/p/odontiatriko")) return JOURNEYS.clinics;
  return JOURNEYS.contact;
}
