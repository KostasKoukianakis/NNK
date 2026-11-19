import { HOSPITAL } from "@/lib/constants";

export type InfoRow = {
  label: string;
  value: string;
  href?: string;
  phone?: string;
};

export type InfoSection = {
  title: string;
  body?: string[];
  steps?: string[];
  bullets?: string[];
  cards?: { title: string; body: string }[];
  rows?: InfoRow[];
  chips?: string[];
  note?: string;
};

export type InfoPageContent = {
  layout?: "admission" | "outpatient" | "access" | "phones" | "rights" | "eligibility" | "secretariat" | "wayfinding" | "usefulInfo" | "guidelines" | "questionnaires" | "questionnaire" | "thanks" | "complaints" | "surgeryList" | "clinic" | "emergency" | "reference";
  eyebrow: string;
  title: string;
  lead: string[];
  sections: InfoSection[];
  links?: { href: string; label: string }[];
};

export const OUTPATIENT_CLINICS = [
  "Χειρουργικό",
  "Ορθοπεδικό",
  "ΩΡΛ",
  "Οφθαλμολογικό",
  "Πλαστικής χειρουργικής",
  "Παθολογικό",
  "Καρδιολογικό",
  "Δερματολογικό",
  "Ψυχιατρικό, ψυχοθεραπείας και ψυχομετρίας",
  "Οδοντιατρικό",
  "Πνευμονολογικό",
  "Γαστρεντερολογικό",
  "Ουρολογικό",
];

export const PATIENT_PAGES = {
  admission: {
    layout: "admission",
    eyebrow: "Για τον ασθενή",
    title: "Διαδικασία εισαγωγής και εξιτηρίου",
    lead: [
      "Η εισαγωγή γίνεται προγραμματισμένα μέσω εξωτερικού ιατρείου ή επείγοντα μέσω ΤΕΠ. Το εξιτήριο το ορίζει η κλινική· τα έγγραφα παραλαμβάνονται από τη γραμματεία.",
    ],
    sections: [
      {
        title: "Προγραμματισμένη εισαγωγή",
        steps: [
          "Ραντεβού εξωτερικού ιατρείου ή παραπομπή της κλινικής που θα νοσηλεύσει.",
          "Προσκομίστε ταυτότητα ή στρατιωτική ταυτότητα και ΑΜΚΑ.",
          "Παραπεμπτικό ή εξετάσεις όπου το ζητά η εισαγωγή ή η επέμβαση.",
          "Καταχώριση στη γραμματεία πριν την εισαγωγή στη μικτή νοσηλευτική πτέρυγα.",
        ],
      },
      {
        title: "Επείγουσα εισαγωγή",
        body: [
          "Το ΤΕΠ δέχεται χωρίς ραντεβού, όλο το εικοσιτετράωρο. Καλέστε πριν την άφιξη όταν είναι ασφαλές.",
          "Τα ασθενοφόρα του νοσοκομείου λειτουργούν ως κινητές μονάδες. Για διακομιδή χρησιμοποιήστε τον αριθμό διακομιδής.",
        ],
        rows: [
          {
            label: "ΤΕΠ",
            value: HOSPITAL.phones.emergency.join(" · "),
            phone: HOSPITAL.phones.emergency[0],
          },
          {
            label: "Διακομιδή",
            value: HOSPITAL.phones.patientTransport,
            phone: HOSPITAL.phones.patientTransport,
          },
        ],
      },
      {
        title: "Κατά τη νοσηλεία",
        bullets: [
          "Επισκεπτήριο καθημερινά 17:00–19:00, έως δύο επισκέπτες ανά ασθενή.",
          "Σε λοιμώδη περιστατικά ισχύουν οι οδηγίες της νοσηλευτικής υπηρεσίας.",
          "Φάρμακα νοσηλευόμενων χορηγούνται από το νοσοκομείο.",
          "Αιτήματα αντιγράφου φακέλου μόνο μέσω γραμματείας, όχι από φόρμα επικοινωνίας.",
        ],
      },
      {
        title: "Εξιτήριο",
        body: [
          "Η ημερομηνία εξιτηρίου ορίζεται από την κλινική. Παραλάβετε οδηγίες εξόδου, συνταγές και τα δικαιολογητικά από τη γραμματεία πριν αποχωρήσετε.",
        ],
        note: "Για απορίες πριν την εισαγωγή, καλέστε τη γραμματεία ΝΝΚ.",
      },
    ],
    links: [
      { href: "/emergency", label: "Επείγοντα" },
      { href: "/outpatient", label: "Εξωτερικά ιατρεία" },
      { href: "/phones", label: "Τηλέφωνα" },
    ],
  },

  outpatient: {
    layout: "outpatient",
    eyebrow: "Για τον ασθενή",
    title: "Εξωτερικά ιατρεία",
    lead: [
      "Λειτουργούν μόνο κατόπιν ραντεβού. Περί τις 30.000 επισκέψεις τον χρόνο, συμπεριλαμβανομένων περίπου 7.000 εξετάσεων του ακτινολογικού.",
      "Δεν υπάρχει ανοιχτή προσέλευση. Για επείγοντα απευθυνθείτε στο ΤΕΠ.",
    ],
    sections: [
      {
        title: "Πριν το ραντεβού",
        steps: [
          `Κλείστε ώρα από το portal ή τηλεφωνικά στα ${HOSPITAL.phones.appointments.join(" και ")}, ${HOSPITAL.secretariatHours}.`,
          "Προσκομίστε ταυτότητα ή στρατιωτική ταυτότητα, ΑΜΚΑ και, όπου χρειάζεται, παραπεμπτικό ή βεβαίωση δικαιούχου.",
          "Δηλωθείτε στη γραμματεία πριν την εξέταση.",
        ],
      },
      {
        title: "Ιατρεία με ραντεβού",
        chips: OUTPATIENT_CLINICS,
        note: "Το ακριβές ωράριο κάθε ιατρείου ενημερώνεται από τη γραμματεία κατά το κλείσιμο.",
      },
      {
        title: "Παρακλινικές εξετάσεις",
        body: [
          "Αιματολογικό, μικροβιολογικό και ακτινολογικό εξυπηρετούν εξωτερικούς ασθενείς κατόπιν παραπομπής. Φέρτε το παραπεμπτικό και δηλωθείτε στη γραμματεία.",
        ],
      },
    ],
    links: [
      { href: "/portal/book", label: "Κλείσιμο ραντεβού" },
      { href: "/departments", label: "Κλινικές" },
      { href: "/eligibility", label: "Δικαιούχοι" },
    ],
  },

  surgeryList: {
    layout: "surgeryList",
    eyebrow: "Για τον ασθενή",
    title: "Λίστα χειρουργείου",
    lead: [
      "Το νοσοκομείο διαθέτει δύο χειρουργικές αίθουσες. Το ημερήσιο πρόγραμμα ορίζεται από την κλινική που χειρουργεί.",
      "Ονομαστική λίστα χειρουργείων δεν αναρτάται δημόσια στον ιστότοπο, για λόγους προστασίας προσωπικών δεδομένων.",
    ],
    sections: [
      {
        title: "Πώς ενημερώνεστε",
        bullets: [
          "Ο ασθενής και ο συνοδός ενημερώνονται από τη γραμματεία ή την κλινική για ημερομηνία, ώρα προσέλευσης και προετοιμασία.",
          "Αλλαγές λόγω επείγοντος ή διαθεσιμότητας αίθουσας ανακοινώνονται τηλεφωνικά από την κλινική.",
          "Για προγραμματισμένη επέμβαση φέρτε τα δικαιολογητικά που σας δόθηκαν στο προεγχειρητικό ραντεβού.",
        ],
      },
      {
        title: "Επικοινωνία",
        rows: [
          {
            label: "Γραμματεία ΝΝΚ",
            value: HOSPITAL.phones.secretariat,
            phone: HOSPITAL.phones.secretariat,
          },
          {
            label: "Ραντεβού",
            value: HOSPITAL.phones.appointments.join(" · "),
            phone: HOSPITAL.phones.appointments[0],
          },
        ],
      },
    ],
    links: [
      { href: "/admission", label: "Εισαγωγή και εξιτήριο" },
      { href: "/contact", label: "Επικοινωνία" },
    ],
  },

  rights: {
    layout: "rights",
    eyebrow: "Για τον ασθενή",
    title: "Γραφείο προστασίας δικαιωμάτων",
    lead: [
      "Νοσηλευόμενοι, εξωτερικοί ασθενείς, συνοδοί και επισκέπτες μπορούν να ζητήσουν ενημέρωση, να υποβάλουν πρόταση ή να αναφέρουν πρόβλημα στην παροχή φροντίδας.",
      "Στο ΝΝΚ τα αιτήματα υποβάλλονται στη γραμματεία. Δεν υπάρχει ηλεκτρονική φόρμα για καταγγελίες που περιέχουν δεδομένα υγείας.",
    ],
    sections: [
      {
        title: "Βασικά δικαιώματα",
        bullets: [
          "Ενημέρωση για τη διάγνωση και τη θεραπεία, σε γλώσσα που καταλαβαίνετε.",
          "Συναίνεση πριν από ιατρική πράξη, εκτός επείγοντος.",
          "Απόρρητο του φακέλου. Αντίγραφα μόνο με τη διαδικασία της γραμματείας.",
          "Σεβασμός κατά την εξέταση και τη νοσηλεία.",
          "Υποβολή παραπόνου ή υποδείξεων χωρίς επηρεασμό της φροντίδας.",
        ],
      },
      {
        title: "Πού απευθύνεστε",
        body: [
          `Γραμματεία ΝΝΚ, ${HOSPITAL.secretariatHours}. Τηλέφωνο ${HOSPITAL.phones.secretariat}. Email ${HOSPITAL.email} μόνο για μη ιατρικά θέματα.`,
        ],
        rows: [
          {
            label: "Γραμματεία",
            value: HOSPITAL.phones.secretariat,
            phone: HOSPITAL.phones.secretariat,
          },
          {
            label: "Email",
            value: HOSPITAL.email,
            href: `mailto:${HOSPITAL.email}`,
          },
        ],
      },
    ],
    links: [
      { href: "/p/asthenis/parapona", label: "Παράπονα και υποδείξεις" },
      { href: "/contact", label: "Επικοινωνία" },
      { href: "/privacy", label: "Απόρρητο" },
    ],
  },

  eligibility: {
    layout: "eligibility",
    eyebrow: "Για τον ασθενή",
    title: "Δικαιούχοι",
    lead: [
      "Ως μοναδικό στρατιωτικό νοσοκομείο στην Κρήτη, το ΝΝΚ καλύπτει εν ενεργεία και εν αποστρατεία προσωπικό των τριών κλάδων, του Λιμενικού, της ΕΛ.ΑΣ. και του Πυροσβεστικού, μόνιμους και συνταξιούχους πολιτικούς υπαλλήλους του ΥΠΕΘΑ, τις οικογένειές τους, συμμαχικές δυνάμεις και τις λοιπές κατηγορίες του πίνακα ληπτών υγείας.",
      "Ο αναλυτικός πίνακας έχει προϋποθέσεις ανά κατηγορία. Πριν το ραντεβού επιβεβαιώστε το δικαίωμα στη γραμματεία. Φέρτε ταυτότητα και ΑΜΚΑ.",
    ],
    sections: [
      {
        title: "Κατηγορίες δικαιούχων",
        cards: [
          {
            title: "Εν ενεργεία και απόστρατοι",
            body: "Μόνιμο προσωπικό ΠΝ, ΣΞ, ΠΑ, ΛΣ, ΕΛ.ΑΣ., Πυροσβεστικού και κοινών σωμάτων, και το αντίστοιχο εν αποστρατεία προσωπικό. Ενδονοσοκομειακή και εξωνοσοκομειακή περίθαλψη. Η δαπάνη βαρύνει τον ασφαλιστικό φορέα.",
          },
          {
            title: "Οικογένειες",
            body: "Σύζυγοι, τέκνα, γονείς, αδέλφια και πεθερικά του στρατιωτικού προσωπικού ΠΝ, ΣΞ, ΠΑ, ΛΣ και κοινών σωμάτων. Για ΕΛ.ΑΣ. και ΠΣ ισχύουν όρια ηλικίας και σπουδών για τα τέκνα.",
          },
          {
            title: "Πολιτικό προσωπικό ΥΠΕΘΑ",
            body: "Μόνιμοι και συνταξιούχοι πολιτικοί υπάλληλοι και μέλη των οικογενειών τους. Σύζυγοι και συγγενείς α΄ βαθμού ΣΕΙΔ ΠΝ έχουν δικαίωμα νοσηλείας.",
          },
          {
            title: "Ειδικές κατηγορίες",
            body: "Επιτακτό προσωπικό, διαπιστευμένες αποστολές, ανάπηροι και τραυματίες πολέμου για την πάθηση του τραύματος, έφεδροι και κληρωτοί των γεγονότων της Κύπρου, οικογένειες πεσόντων σε διατεταγμένη υπηρεσία.",
          },
          {
            title: "Καταδυτική νόσος και υπερβαρική",
            body: "Νόσος δυτών, με δαπάνη του ασφαλιστικού φορέα. Υπερβαρική οξυγονοθεραπεία ιδιωτών με παραπομπή από κρατικά νοσοκομεία και έγκριση.",
          },
          {
            title: "Σούδα και σύμμαχοι",
            body: "Ένστολοι, οικογένειες και πολιτικό προσωπικό της Αμερικανικής Ευκολίας Σούδας που είναι στο TRICARE Europe Prime. Λοιπές συμμαχικές κατηγορίες σύμφωνα με τις ισχύουσες διαταγές.",
          },
        ],
      },
    ],
    links: [
      { href: "/outpatient", label: "Εξωτερικά ιατρεία" },
      { href: "/contact", label: "Επικοινωνία γραμματείας" },
    ],
  },

  secretariat: {
    layout: "secretariat",
    eyebrow: "Για τον ασθενή",
    title: "Κεντρική γραμματεία",
    lead: [
      "Η κεντρική γραμματεία είναι το σημείο υποδοχής για ραντεβού, εισαγωγές, εξιτήρια και διοικητικά αιτήματα.",
      `${HOSPITAL.secretariatHours}. Σαββατοκύριακο και αργίες η γραμματεία είναι κλειστή· το ΤΕΠ λειτουργεί όλο το εικοσιτετράωρο.`,
    ],
    sections: [
      {
        title: "Επικοινωνία",
        rows: [
          {
            label: "Γραμματεία ΝΝΚ",
            value: HOSPITAL.phones.secretariat,
            phone: HOSPITAL.phones.secretariat,
          },
          {
            label: "Γραμματεία διευθυντή",
            value: HOSPITAL.phones.directorate,
            phone: HOSPITAL.phones.directorate,
          },
          {
            label: "Ραντεβού εξωτερικών",
            value: HOSPITAL.phones.appointments.join(" · "),
            phone: HOSPITAL.phones.appointments[0],
          },
          {
            label: "Email",
            value: HOSPITAL.email,
            href: `mailto:${HOSPITAL.email}`,
          },
        ],
      },
      {
        title: "Τι να φέρετε",
        bullets: [
          "Ταυτότητα ή στρατιωτική ταυτότητα και ΑΜΚΑ.",
          "Παραπεμπτικό ή βεβαίωση δικαιούχου, όπου απαιτείται.",
          "Στοιχεία ραντεβού (ημερομηνία και ιατρείο).",
        ],
        note: "Αιτήματα δεδομένων υγείας δεν υποβάλλονται με email· μόνο με τη διαδικασία της γραμματείας.",
      },
    ],
    links: [
      { href: "/phones", label: "Πλήρης κατάλογος" },
      { href: "/contact", label: "Στοιχεία επικοινωνίας" },
    ],
  },

  access: {
    layout: "access",
    eyebrow: "Για τον ασθενή",
    title: "Πρόσβαση στο νοσοκομείο",
    lead: [
      `Το ΝΝΚ στεγάζεται σε κτίριο τριών ορόφων στη ${HOSPITAL.addressLine}, εντός της περιοχής της ναυτικής βάσης.`,
      "Για επείγοντα ακολουθήστε τη σήμανση ΤΕΠ. Για εξωτερικά ιατρεία δηλώστε το ραντεβού στη γραμματεία.",
    ],
    sections: [
      {
        title: "Διεύθυνση",
        rows: [
          {
            label: "Τοποθεσία",
            value: `${HOSPITAL.addressLine}, ${HOSPITAL.postalCode}`,
          },
          {
            label: "Γραμματεία",
            value: HOSPITAL.secretariatHours,
          },
        ],
      },
      {
        title: "Πριν ξεκινήσετε",
        bullets: [
          "Έχετε ταυτότητα ή στρατιωτική ταυτότητα και ΑΜΚΑ.",
          "Για εξετάσεις, το παραπεμπτικό.",
          "Για ραντεβού, την ώρα που κλείσατε. Δεν υπάρχει ανοιχτή προσέλευση στα εξωτερικά ιατρεία.",
          "Σαββατοκύριακο και αργίες η γραμματεία είναι κλειστή· το ΤΕΠ λειτουργεί 24ωρο.",
        ],
      },
      {
        title: "Χάρτης",
        body: [
          "Ανοίξτε τον χάρτη για οδηγίες προς τη Σούδα. Στην είσοδο, η γραμματεία ή το προσωπικό ΤΕΠ κατευθύνει τον ασθενή στον όροφο και την κλινική.",
        ],
      },
    ],
    links: [
      {
        href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${HOSPITAL.name} ${HOSPITAL.addressLine}`)}`,
        label: "Άνοιγμα χάρτη",
      },
      { href: "/p/asthenis/chartis", label: "Εσωτερική καθοδήγηση" },
      { href: "/phones", label: "Τηλέφωνα" },
    ],
  },

  phones: {
    layout: "phones",
    eyebrow: "Για τον ασθενή",
    title: "Τηλεφωνικός κατάλογος",
    lead: [
      `Γραμματεία ${HOSPITAL.secretariatHours}. Το ΤΕΠ και η υπερβαρική απαντούν όλο το εικοσιτετράωρο.`,
      `Email γραμματείας: ${HOSPITAL.email}. Αιτήματα δεδομένων υγείας δεν στέλνονται με email.`,
    ],
    sections: [
      {
        title: "Κεντρικές γραμμές",
        rows: [
          {
            label: "Γραμματεία διευθυντή",
            value: HOSPITAL.phones.directorate,
            phone: HOSPITAL.phones.directorate,
          },
          {
            label: "Γραμματεία ΝΝΚ",
            value: HOSPITAL.phones.secretariat,
            phone: HOSPITAL.phones.secretariat,
          },
          {
            label: "Ραντεβού εξωτερικών",
            value: HOSPITAL.phones.appointments.join(" · "),
            phone: HOSPITAL.phones.appointments[0],
          },
          {
            label: "ΤΕΠ",
            value: HOSPITAL.phones.emergency.join(" · "),
            phone: HOSPITAL.phones.emergency[0],
          },
          {
            label: "Υπερβαρική",
            value: HOSPITAL.phones.hyperbaric,
            phone: HOSPITAL.phones.hyperbaric,
          },
          {
            label: "Διακομιδή",
            value: HOSPITAL.phones.patientTransport,
            phone: HOSPITAL.phones.patientTransport,
          },
        ],
      },
      {
        title: "Κλινικές και ιατρεία",
        body: [
          "Τα περισσότερα εξωτερικά ιατρεία και κλινικές εξυπηρετούνται μέσω των γραμμών ραντεβού. Για ειδικό τμήμα, ζητήστε σύνδεση από τη γραμματεία.",
        ],
        rows: [
          {
            label: "Χειρουργικές κλινικές / ραντεβού",
            value: HOSPITAL.phones.appointments[0],
            phone: HOSPITAL.phones.appointments[0],
          },
          {
            label: "Δεύτερη γραμμή ραντεβού",
            value: HOSPITAL.phones.appointments[1],
            phone: HOSPITAL.phones.appointments[1],
          },
          {
            label: "Καταδυτική και υπερβαρική",
            value: HOSPITAL.phones.hyperbaric,
            phone: HOSPITAL.phones.hyperbaric,
          },
        ],
      },
    ],
    links: [
      { href: "/contact", label: "Επικοινωνία" },
      { href: "/emergency", label: "Επείγοντα" },
    ],
  },

  wayfinding: {
    layout: "wayfinding",
    eyebrow: "Για τον ασθενή",
    title: "Χάρτης νοσοκομείου",
    lead: [
      "Το κτίριο είναι τριών ορόφων στη Σούδα. Δεν δημοσιεύεται λεπτομερής εσωτερικός χάρτης ορόφων στον ιστότοπο.",
      "Στην είσοδο, η γραμματεία ή το προσωπικό ΤΕΠ κατευθύνει τον ασθενή στον όροφο και την κλινική.",
    ],
    sections: [
      {
        title: "Ενδεικτική κατανομή",
        cards: [
          {
            title: "Ισόγειο",
            body: "Υποδοχή, γραμματεία, ΤΕΠ και οδοντιατρική, όπου αυτό αναγράφεται στην σήμανση της κλινικής.",
          },
          {
            title: "Όροφοι",
            body: "Κλινικές, εξωτερικά ιατρεία και νοσηλευτική πτέρυγα. Ακολουθήστε τη σήμανση ή ζητήστε κατεύθυνση στην είσοδο.",
          },
          {
            title: "Υπερβαρική",
            body: `Τμήμα καταδυτικής και υπερβαρικής ιατρικής. Τηλέφωνο ${HOSPITAL.phones.hyperbaric}.`,
          },
        ],
      },
      {
        title: "Χρήσιμες υπενθυμίσεις",
        bullets: [
          "Για ραντεβού δηλωθείτε πρώτα στη γραμματεία.",
          "Για επείγοντα ακολουθήστε τη σήμανση ΤΕΠ.",
          "Συνοδοί παραμένουν στους χώρους αναμονής, εκτός αν τους καλέσει το προσωπικό.",
        ],
      },
    ],
    links: [
      { href: "/access", label: "Πρόσβαση" },
      { href: "/phones", label: "Τηλέφωνα" },
    ],
  },

  guidelines: {
    layout: "guidelines",
    eyebrow: "Για τον ασθενή",
    title: "Οδηγίες ασθενών",
    lead: [
      "Βασικές οδηγίες πριν την επίσκεψη και κατά τη νοσηλεία στο Ναυτικό Νοσοκομείο Κρήτης.",
    ],
    sections: [
      {
        title: "Ωράριο επισκεπτηρίου",
        body: [
          "Το επισκεπτήριο στη μικτή νοσηλευτική πτέρυγα γίνεται καθημερινά 17:00–19:00. Έως δύο επισκέπτες ανά ασθενή. Σε λοιμώδη περιστατικά ισχύουν οδηγίες της νοσηλευτικής υπηρεσίας.",
        ],
      },
      {
        title: "Δικαιολογητικά εξωτερικών ιατρείων",
        body: [
          "Προσκομίστε ταυτότητα ή στρατιωτική ταυτότητα, ΑΜΚΑ, και όπου απαιτείται βεβαίωση δικαιούχου. Για παρακλινικές εξετάσεις χρειάζεται παραπεμπτικό.",
        ],
      },
      {
        title: "Δεδομένα υγείας",
        body: [
          "Αιτήματα χορήγησης δεδομένων υγείας δεν υποβάλλονται από φόρμα επικοινωνίας. Απευθυνθείτε στη γραμματεία για την προβλεπόμενη διαδικασία.",
        ],
      },
    ],
    links: [
      { href: "/p/asthenis/chrisimes-plirofories", label: "Χρήσιμες πληροφορίες" },
      { href: "/admission", label: "Εισαγωγή" },
      { href: "/rights", label: "Δικαιώματα" },
    ],
  },

  usefulInfo: {
    layout: "usefulInfo",
    eyebrow: "Για τον ασθενή",
    title: "Χρήσιμες πληροφορίες",
    lead: [
      "Συνοπτικές οδηγίες πριν την επίσκεψη, τη νοσηλεία και την επικοινωνία με το νοσοκομείο.",
    ],
    sections: [
      {
        title: "Εξωτερικά ιατρεία",
        body: [
          "Μόνο με ραντεβού. Κλείστε ώρα από το portal ή τηλεφωνικά. Φέρτε ταυτότητα, ΑΜΚΑ και παραπεμπτικό όπου χρειάζεται.",
        ],
      },
      {
        title: "Επείγοντα",
        body: [
          `Το ΤΕΠ λειτουργεί 24ωρο χωρίς ραντεβού. Τηλέφωνα ${HOSPITAL.phones.emergency.join(" και ")}.`,
        ],
      },
      {
        title: "Επισκεπτήριο",
        body: [
          "Καθημερινά 17:00–19:00 στη μικτή νοσηλευτική πτέρυγα, έως δύο επισκέπτες. Σε λοιμώδη ισχύουν οδηγίες της νοσηλευτικής υπηρεσίας.",
        ],
      },
      {
        title: "Υπερβαρική και διακομιδή",
        rows: [
          {
            label: "Υπερβαρική",
            value: HOSPITAL.phones.hyperbaric,
            phone: HOSPITAL.phones.hyperbaric,
          },
          {
            label: "Διακομιδή",
            value: HOSPITAL.phones.patientTransport,
            phone: HOSPITAL.phones.patientTransport,
          },
        ],
      },
      {
        title: "Δεδομένα υγείας",
        body: [
          "Αιτήματα χορήγησης δεδομένων υγείας δεν υποβάλλονται από φόρμα επικοινωνίας. Απευθυνθείτε στη γραμματεία για την προβλεπόμενη διαδικασία.",
        ],
      },
    ],
    links: [
      { href: "/guidelines", label: "Οδηγίες ασθενών" },
      { href: "/admission", label: "Εισαγωγή" },
      { href: "/eligibility", label: "Δικαιούχοι" },
    ],
  },

  questionnaires: {
    layout: "questionnaires",
    eyebrow: "Για τον ασθενή",
    title: "Ερωτηματολόγια ικανοποίησης",
    lead: [
      "Ανώνυμα ερωτηματολόγια με βήματα, για τη βελτίωση των υπηρεσιών του ΝΝΚ. Δεν ζητούν διαγνώσεις ή δεδομένα υγείας.",
    ],
    sections: [
      {
        title: "Διαθέσιμα ερωτηματολόγια",
        cards: [
          {
            title: "Εσωτερικών ασθενών",
            body: "Νοσηλεία, υποδοχή, ιατρική και νοσηλευτική φροντίδα.",
          },
          {
            title: "Εξωτερικών ασθενών",
            body: "Εξωτερικά ιατρεία ή ΤΕΠ, χρόνοι αναμονής και συνολική εμπειρία.",
          },
          {
            title: "Αιμοδοτών",
            body: "Περιβάλλον, ενημέρωση και εξυπηρέτηση αιμοδοσίας.",
          },
        ],
      },
    ],
    links: [
      { href: "/p/asthenis/erotimatologia/esoterikon", label: "Εσωτερικών" },
      { href: "/p/asthenis/erotimatologia/exoterikon", label: "Εξωτερικών" },
      { href: "/p/asthenis/erotimatologia/aimodoton", label: "Αιμοδοτών" },
    ],
  },

  questionnaireInternal: {
    layout: "questionnaire",
    eyebrow: "Ερωτηματολόγια ικανοποίησης",
    title: "Ερωτηματολόγιο εσωτερικών ασθενών",
    lead: [
      "Παρακαλούμε να μας εκφράσετε την άποψή σας για τις υπηρεσίες του νοσοκομείου. Το ερωτηματολόγιο είναι ανώνυμο και οι πληροφορίες θα βοηθήσουν στη βελτίωση των υπηρεσιών.",
    ],
    sections: [],
  },

  questionnaireExternal: {
    layout: "questionnaire",
    eyebrow: "Ερωτηματολόγια ικανοποίησης",
    title: "Ερωτηματολόγιο εξωτερικών ασθενών",
    lead: [
      "Παρακαλούμε να μας εκφράσετε την άποψή σας για τις υπηρεσίες των εξωτερικών ιατρείων ή του ΤΕΠ. Το ερωτηματολόγιο είναι ανώνυμο.",
    ],
    sections: [],
  },

  questionnaireBlood: {
    layout: "questionnaire",
    eyebrow: "Ερωτηματολόγια ικανοποίησης",
    title: "Ερωτηματολόγιο αιμοδοτών",
    lead: [
      "Παρακαλούμε να μας εκφράσετε την άποψή σας για τις υπηρεσίες του τμήματος αιμοδοσίας. Το ερωτηματολόγιο είναι ανώνυμο.",
    ],
    sections: [],
  },

  thanks: {
    layout: "thanks",
    eyebrow: "Για τον ασθενή",
    title: "Ευχαριστήρια επιστολή",
    lead: [
      "Φόρμα ευχαριστήριας επιστολής σχετικά με την εξυπηρέτηση στο ΝΝΚ. Μην συμπεριλάβετε διαγνώσεις ή αριθμό μητρώου.",
    ],
    sections: [],
    links: [
      { href: "/p/asthenis/parapona", label: "Παράπονα και υποδείξεις" },
      { href: "/privacy", label: "Απόρρητο" },
    ],
  },

  complaints: {
    layout: "complaints",
    eyebrow: "Για τον ασθενή",
    title: "Επιστολή παραπόνων και υποδείξεων",
    lead: [
      "Φόρμα παραπόνων και υποδείξεων σχετικά με την εξυπηρέτηση στο ΝΝΚ. Μην συμπεριλάβετε διαγνώσεις ή αριθμό μητρώου. Αίτημα φακέλου μόνο μέσω γραμματείας.",
    ],
    sections: [],
    links: [
      { href: "/rights", label: "Δικαιώματα ασθενών" },
      { href: "/privacy", label: "Απόρρητο" },
    ],
  },
} as const satisfies Record<string, InfoPageContent>;

export type PatientPageKey = keyof typeof PATIENT_PAGES;

const PATH_TO_KEY: Record<string, PatientPageKey> = {
  "asthenis/lista-cheirourgeiou": "surgeryList",
  "asthenis/kentriki-grammateia": "secretariat",
  "asthenis/chartis": "wayfinding",
  "asthenis/chrisimes-plirofories": "usefulInfo",
  "asthenis/erotimatologia": "questionnaires",
  "asthenis/erotimatologia/esoterikon": "questionnaireInternal",
  "asthenis/erotimatologia/exoterikon": "questionnaireExternal",
  "asthenis/erotimatologia/aimodoton": "questionnaireBlood",
  "asthenis/efcharistia": "thanks",
  "asthenis/parapona": "complaints",
};

export function getPatientPageByPath(slug: string[]): InfoPageContent | undefined {
  const key = PATH_TO_KEY[slug.join("/")];
  return key ? PATIENT_PAGES[key] : undefined;
}
