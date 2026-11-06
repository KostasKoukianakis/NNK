export const RATING_5 = [
  "Κακές",
  "Μάλλον κακές",
  "Ούτε καλές ούτε κακές",
  "Μάλλον καλές",
  "Πολύ καλές",
] as const;

export const LIKELIHOOD_5 = [
  "Σίγουρα όχι",
  "Μάλλον όχι",
  "Ούτε ναι ούτε όχι",
  "Μάλλον ναι",
  "Σίγουρα ναι",
] as const;

export type FieldOption = string;

export type FormField =
  | {
      type: "radio";
      name: string;
      label: string;
      options: readonly FieldOption[];
      required?: boolean;
      layout?: "inline" | "stack";
    }
  | {
      type: "rating";
      name: string;
      label: string;
      required?: boolean;
    }
  | {
      type: "select";
      name: string;
      label: string;
      options: readonly FieldOption[];
      required?: boolean;
      /** Show only when another field equals one of these values */
      when?: { field: string; equals: readonly string[] };
    }
  | {
      type: "number";
      name: string;
      label: string;
      required?: boolean;
      min?: number;
      max?: number;
    }
  | {
      type: "text" | "email" | "tel";
      name: string;
      label: string;
      required?: boolean;
      placeholder?: string;
      when?: { field: string; equals: readonly string[] };
    }
  | {
      type: "textarea";
      name: string;
      label: string;
      required?: boolean;
      placeholder?: string;
      when?: { field: string; equals: readonly string[] };
    }
  | {
      type: "checkbox";
      name: string;
      label: string;
      required?: boolean;
    }
  | {
      type: "scale";
      name: string;
      label: string;
      min: number;
      max: number;
      required?: boolean;
    }
  | {
      type: "section";
      title: string;
    };

export type FormStep = {
  title: string;
  description?: string;
  fields: FormField[];
};

export type FeedbackFormDef = {
  id: string;
  title: string;
  lead: string;
  anonymousNote?: string;
  privacyNote?: string;
  steps: FormStep[];
  submitLabel?: string;
};

const NNK_SECTORS = [
  "Παθολογικός τομέας",
  "Χειρουργικός τομέας",
  "Καταδυτική και υπερβαρική",
  "Τμήμα επειγόντων",
  "Άλλο",
] as const;

const NNK_WARDS = [
  "Μικτή νοσηλευτική πτέρυγα",
  "ΤΕΠ",
  "Υπερβαρική",
  "Άλλο",
] as const;

const NNK_DEPARTMENTS = [
  "ΤΕΠ",
  "Εξωτερικά ιατρεία",
  "Παθολογικό",
  "Καρδιολογικό",
  "Χειρουργική",
  "Ορθοπεδική",
  "ΩΡΛ",
  "Οφθαλμολογικό",
  "Πλαστική χειρουργική",
  "Δερματολογικό",
  "Ψυχιατρικό",
  "Οδοντιατρικό",
  "Πνευμονολογικό",
  "Γαστρεντερολογικό",
  "Ουρολογικό",
  "Υπερβαρική",
  "Γραμματεία",
  "Άλλο",
] as const;

const COMPLAINT_TOPICS: Record<string, readonly string[]> = {
  "Υπηρεσίες υγείας και κλινική φροντίδα": [
    "Ποιότητα ιατρικής φροντίδας",
    "Ποιότητα νοσηλευτικής φροντίδας",
    "Επικοινωνία με το προσωπικό",
    "Τήρηση ιατρικών οδηγιών / επεξήγηση θεραπείας",
  ],
  "Εξυπηρέτηση στα εξωτερικά ιατρεία": [
    "Διαθεσιμότητα ραντεβού",
    "Χρόνος αναμονής",
    "Οργάνωση ροών",
    "Ενημέρωση ασθενών κατά την προσέλευση",
  ],
  "Διοικητικές και γραμματειακές υπηρεσίες": [
    "Εξυπηρέτηση από διοικητικό προσωπικό",
    "Έκδοση εγγράφων – καθυστερήσεις",
    "Διαδικασίες εισαγωγής / εξιτηρίου",
  ],
  "Υποδομές και εξοπλισμός": [
    "Καθαριότητα χώρων",
    "Συντήρηση εξοπλισμού",
    "Καταλληλότητα χώρων νοσηλείας",
    "Προσβασιμότητα ΑμεΑ",
  ],
  "Ψηφιακές υπηρεσίες": [
    "Λειτουργία ιστοσελίδας",
    "Ηλεκτρονικά ραντεβού",
    "Ακρίβεια και πληρότητα πληροφοριών",
  ],
  "Οργάνωση και λειτουργία": [
    "Διαχείριση χειρουργικού προγραμματισμού",
    "Οργάνωση τμημάτων και κλινικών",
    "Διαχείριση επειγόντων",
    "Διαφάνεια διαδικασιών",
  ],
  "Συμπεριφορά προσωπικού": [
    "Ιατρικό προσωπικό",
    "Νοσηλευτικό προσωπικό",
    "Διοικητικό προσωπικό",
    "Λοιπές υπηρεσίες",
  ],
  "Ασφάλεια ασθενών": ["Αναφορά ανεπιθύμητων συμβάντων", "Άλλο"],
  "Προτάσεις βελτίωσης": [
    "Υποδείξεις για οργάνωση",
    "Ψηφιακές βελτιώσεις",
    "Νέες υπηρεσίες",
    "Βελτίωση εμπειρίας ασθενούς",
  ],
  "Ποιότητα και ικανοποίηση": [
    "Γενική αξιολόγηση εμπειρίας",
    "Παρατηρήσεις για αναβάθμιση",
    "Στοιχεία που επηρεάζουν την ικανοποίηση",
  ],
};

function ratings(prefix: string, items: readonly string[]): FormField[] {
  return items.map((label, index) => ({
    type: "rating" as const,
    name: `${prefix}_${index}`,
    label,
    required: true,
  }));
}

export const FEEDBACK_FORMS = {
  questionnaireInternal: {
    id: "questionnaire-internal",
    title: "Ερωτηματολόγιο ικανοποίησης εσωτερικών ασθενών",
    lead: "Παρακαλούμε να μας εκφράσετε την άποψή σας για τις υπηρεσίες του νοσοκομείου. Το ερωτηματολόγιο είναι ανώνυμο και βοηθά στη βελτίωση των υπηρεσιών.",
    steps: [
      {
        title: "Στοιχεία ασθενούς",
        fields: [
          {
            type: "radio",
            name: "gender",
            label: "Φύλο",
            options: ["Άνδρας", "Γυναίκα", "Άλλο"],
            required: true,
            layout: "inline",
          },
          { type: "number", name: "age", label: "Ηλικία", required: true, min: 1, max: 120 },
          {
            type: "radio",
            name: "admissionType",
            label: "Είδος εισαγωγής",
            options: ["Έκτακτη", "Προγραμματισμένη"],
            required: true,
            layout: "inline",
          },
          {
            type: "select",
            name: "sector",
            label: "Ιατρικός τομέας",
            options: NNK_SECTORS,
            required: true,
          },
          {
            type: "select",
            name: "ward",
            label: "Τμήμα νοσηλείας",
            options: NNK_WARDS,
            required: true,
          },
          {
            type: "number",
            name: "days",
            label: "Διάρκεια νοσηλείας (σε ημέρες)",
            required: true,
            min: 1,
            max: 365,
          },
          {
            type: "radio",
            name: "filledBy",
            label: "Το ερωτηματολόγιο συμπληρώνεται από",
            options: ["τον ίδιο τον ασθενή", "συνοδό / συγγενή"],
            required: true,
          },
        ],
      },
      {
        title: "Υποδοχή και διαμονή",
        description: "Παρακαλούμε αξιολογήστε τις εντυπώσεις σας.",
        fields: ratings("stay", [
          "Συμπεριφορά προσωπικού στην υποδοχή",
          "Άνεση και ευχάριστο περιβάλλον",
          "Καθαριότητα θαλάμου",
          "Λειτουργία κουδουνιού / φωτισμού / τηλεφώνου",
          "Ποιότητα φαγητού",
          "Επιμέλεια σερβιρίσματος",
          "Συμπεριφορά προσωπικού τροφοδοσίας",
        ]),
      },
      {
        title: "Ιατρική παρακολούθηση",
        fields: ratings("medical", [
          "Ενημέρωση για νόσο και εξετάσεις",
          "Οδηγίες θεραπείας από ιατρούς",
          "Συμπεριφορά ιατρών",
          "Χρόνος αναμονής για εξετάσεις",
          "Συμπεριφορά προσωπικού κατά τις εξετάσεις",
        ]),
      },
      {
        title: "Νοσηλευτική φροντίδα",
        fields: ratings("nursing", [
          "Συμπεριφορά νοσηλευτών",
          "Ενημέρωση για τη νοσηλευτική φροντίδα",
          "Ποιότητα και επάρκεια νοσηλευτικής φροντίδας",
          "Αντιμετώπιση επισκεπτών / συνοδών",
        ]),
      },
      {
        title: "Γενική εξυπηρέτηση",
        fields: [
          ...ratings("general", [
            "Ταχύτητα διαδικασίας εξιτηρίου",
            "Οδηγίες κατά την έξοδο στο σπίτι",
            "Βοήθεια μετακίνησης (αν χρειάστηκε)",
            "Διευκολύνσεις και πληροφόρηση από τις γραμματείες",
          ]),
          {
            type: "textarea",
            name: "comments",
            label: "Επισημάνσεις – προτάσεις",
            placeholder: "Προαιρετικά σχόλια (χωρίς δεδομένα υγείας)",
          },
          { type: "section", title: "Προαιρετικά στοιχεία επικοινωνίας" },
          { type: "tel", name: "phone", label: "Τηλέφωνο" },
          { type: "email", name: "email", label: "Email" },
        ],
      },
    ],
  },

  questionnaireExternal: {
    id: "questionnaire-external",
    title: "Ερωτηματολόγιο ικανοποίησης εξωτερικών ασθενών",
    lead: "Παρακαλούμε να μας εκφράσετε την άποψή σας για τις υπηρεσίες των εξωτερικών ιατρείων ή του ΤΕΠ. Το ερωτηματολόγιο είναι ανώνυμο.",
    steps: [
      {
        title: "Στοιχεία ασθενούς",
        fields: [
          {
            type: "radio",
            name: "gender",
            label: "Φύλο",
            options: ["Άνδρας", "Γυναίκα", "Άλλο"],
            required: true,
            layout: "inline",
          },
          { type: "number", name: "age", label: "Ηλικία", required: true, min: 1, max: 120 },
          {
            type: "radio",
            name: "nationality",
            label: "Υπηκοότητα",
            options: ["Ελληνική", "Άλλη"],
            required: true,
            layout: "inline",
          },
          {
            type: "radio",
            name: "education",
            label: "Επίπεδο εκπαίδευσης",
            options: ["Μέχρι 3η Γυμνασίου", "Τέλειωσα το Λύκειο", "Πανεπιστήμιο ή ΤΕΙ"],
            required: true,
          },
          {
            type: "radio",
            name: "arrivalKind",
            label: "Η προσέλευση ήταν",
            options: ["Έκτακτη", "Προγραμματισμένη"],
            required: true,
            layout: "inline",
          },
          {
            type: "radio",
            name: "arrivalType",
            label: "Τύπος προσέλευσης",
            options: ["Στα επείγοντα", "Στα τακτικά εξωτερικά ιατρεία"],
            required: true,
          },
          {
            type: "radio",
            name: "filledBy",
            label: "Το ερωτηματολόγιο συμπληρώνεται από",
            options: ["τον ίδιο τον ασθενή", "συνοδό / συγγενή"],
            required: true,
          },
        ],
      },
      {
        title: "Υποδοχή και χώροι",
        fields: ratings("reception", [
          "Τηλεφωνική εξυπηρέτηση (ραντεβού, πληροφορίες)",
          "Συμπεριφορά του προσωπικού που σας υποδέχτηκε",
          "Χρόνος αναμονής στην υποδοχή",
          "Χρόνος αναμονής εντός του χώρου εξέτασης του ΤΕΠ",
          "Παροχή πληροφοριών (πού ακριβώς να πάτε κλπ.)",
          "Ύπαρξη πινακίδων που διευκολύνουν την κίνηση",
          "Καθαριότητα και λειτουργικότητα χώρων υποδοχής",
          "Ύπαρξη ελεύθερων καθισμάτων κατά την αναμονή",
          "Θερμοκρασία χώρων (θέρμανση–ψύξη)",
          "Ησυχία",
          "Καθαριότητα βοηθητικών χώρων (WC κλπ.)",
          "Προσβασιμότητα ατόμων με αναπηρία",
        ]),
      },
      {
        title: "Ταχύτητα εξυπηρέτησης",
        description: "Δεν συμπληρώνεται στα επείγοντα, αν δεν ισχύει.",
        fields: ratings("speed", [
          "Χρόνος αναμονής για ραντεβού",
          "Τήρηση της προγραμματισμένης ώρας του ραντεβού",
        ]),
      },
      {
        title: "Εξετάσεις και φροντίδα",
        fields: [
          { type: "section", title: "Κλινικές / εργαστηριακές εξετάσεις" },
          ...ratings("labs", [
            "Χρόνος αναμονής για τη διενέργεια των εξετάσεων",
            "Χρόνος έκδοσης των αποτελεσμάτων",
            "Συμπεριφορά του προσωπικού κατά τις εξετάσεις",
            "Σεβασμός της προσωπικότητας του εξεταζόμενου",
          ]),
          { type: "section", title: "Ιατρική – νοσηλευτική φροντίδα" },
          ...ratings("care", [
            "Ποιότητα ιατρικής φροντίδας",
            "Συμπεριφορά ιατρών",
            "Συμπεριφορά νοσηλευτών",
            "Ψυχολογική υποστήριξη από το νοσηλευτικό προσωπικό",
          ]),
        ],
      },
      {
        title: "Διοικητικές υπηρεσίες",
        fields: ratings("admin", [
          "Συμπεριφορά διοικητικού προσωπικού",
          "Ταχύτητα διεκπεραίωσης διαδικασιών",
          "Τρόπος αντιμετώπισης επισκεπτών ή συνοδών",
          "Εμπιστευτικότητα (προστασία προσωπικών δεδομένων)",
        ]),
      },
      {
        title: "Συνολική αξιολόγηση",
        fields: [
          {
            type: "radio",
            name: "returnAgain",
            label: "Θα επιλέγατε να έρθετε ξανά στο νοσοκομείο μας",
            options: LIKELIHOOD_5,
            required: true,
          },
          {
            type: "radio",
            name: "recommend",
            label: "Θα συστήνατε το νοσοκομείο στους φίλους και στην οικογένειά σας",
            options: LIKELIHOOD_5,
            required: true,
          },
          {
            type: "scale",
            name: "overall",
            label:
              "Σε κλίμακα από 0 έως 10, με ποιον βαθμό θα αξιολογούσατε τη συνολική σας εμπειρία (ΤΕΠ ή εξωτερικά ιατρεία)",
            min: 0,
            max: 10,
            required: true,
          },
          {
            type: "textarea",
            name: "comments",
            label: "Επισημάνσεις – προτάσεις",
            placeholder: "Προαιρετικά σχόλια (χωρίς δεδομένα υγείας)",
          },
          { type: "section", title: "Προαιρετικά στοιχεία επικοινωνίας" },
          { type: "tel", name: "phone", label: "Τηλέφωνο" },
          { type: "email", name: "email", label: "Email" },
        ],
      },
    ],
  },

  questionnaireBlood: {
    id: "questionnaire-blood",
    title: "Ερωτηματολόγιο ικανοποίησης αιμοδοτών",
    lead: "Παρακαλούμε να μας εκφράσετε την άποψή σας για τις υπηρεσίες του τμήματος αιμοδοσίας. Το ερωτηματολόγιο είναι ανώνυμο.",
    steps: [
      {
        title: "Στοιχεία αιμοδότη",
        fields: [
          {
            type: "radio",
            name: "gender",
            label: "Φύλο αιμοδότη",
            options: ["Άνδρας", "Γυναίκα"],
            required: true,
            layout: "inline",
          },
          {
            type: "radio",
            name: "donatedBefore",
            label: "Έχετε δώσει άλλη φορά αίμα",
            options: ["στο Κέντρο μας", "αλλού", "Όχι"],
            required: true,
          },
          {
            type: "radio",
            name: "donorCategory",
            label: "Κατηγορία αιμοδότη",
            options: ["Εθελοντής", "Εθελοντής Ενόπλων Δυνάμεων", "Συγγενής"],
            required: true,
          },
          {
            type: "radio",
            name: "filledBy",
            label: "Ποιος συμπληρώνει το ερωτηματολόγιο;",
            options: ["Ο ίδιος ο αιμοδότης", "Συγγενής ή συνοδός"],
            required: true,
          },
        ],
      },
      {
        title: "Περιβάλλον",
        fields: ratings("env", [
          "Άνετο και ευχάριστο περιβάλλον",
          "Επιμέλεια και καθαριότητα χώρων",
          "Λειτουργικότητα βοηθητικών εγκαταστάσεων και χώρων αναμονής",
        ]),
      },
      {
        title: "Ιατρική ενημέρωση",
        fields: ratings("medinfo", [
          "Ενημέρωση για την αιμοδοσία, τις εξετάσεις και τα ερωτήματά σας",
          "Οδηγίες από τους ιατρούς πριν και μετά την αιμοδοσία",
          "Φιλική και ευγενική συμπεριφορά ιατρών",
        ]),
      },
      {
        title: "Νοσηλευτική φροντίδα",
        fields: ratings("nurse", [
          "Χρόνος αναμονής για την πραγματοποίηση της αιμοδοσίας",
          "Φιλική και ευγενική συμπεριφορά νοσηλευτών",
          "Ενημέρωση σχετικά με τη νοσηλευτική φροντίδα",
          "Ποιότητα νοσηλευτικής φροντίδας",
        ]),
      },
      {
        title: "Γενική εξυπηρέτηση",
        fields: ratings("svc", [
          "Ταχύτητα διεκπεραίωσης της αιμοδοσίας",
          "Οδηγίες που δόθηκαν για μετά την αιμοδοσία",
          "Ποιότητα γεύματος",
        ]),
      },
      {
        title: "Επισημάνσεις – προτάσεις",
        fields: [
          {
            type: "textarea",
            name: "comments",
            label: "Επισημάνσεις – προτάσεις",
            placeholder: "Προαιρετικά σχόλια",
          },
        ],
      },
    ],
  },

  thanks: {
    id: "thanks-letter",
    title: "Ευχαριστήρια επιστολή",
    lead: "Παρακαλούμε να μας εκφράσετε την άποψή σας για τις υπηρεσίες του νοσοκομείου.",
    privacyNote:
      "Μην συμπεριλάβετε διαγνώσεις, εξετάσεις ή αριθμό μητρώου. Για θέματα υγείας απευθυνθείτε στη γραμματεία.",
    steps: [
      {
        title: "Στοιχεία",
        fields: [
          { type: "text", name: "firstName", label: "Όνομα", required: true },
          { type: "text", name: "lastName", label: "Επίθετο", required: true },
          { type: "text", name: "fatherName", label: "Πατρώνυμο" },
          {
            type: "text",
            name: "address",
            label: "Διεύθυνση",
            placeholder: "Οδός, αριθμός, πόλη",
          },
          { type: "email", name: "email", label: "Email", required: true },
          { type: "tel", name: "phone", label: "Τηλέφωνο" },
          {
            type: "radio",
            name: "role",
            label: "Ιδιότητα",
            options: ["Ασθενής", "Συγγενής", "Άλλη"],
            required: true,
            layout: "inline",
          },
          {
            type: "radio",
            name: "concerns",
            label: "Αφορά",
            options: ["Εσωτερικό ασθενή", "Εξωτερικό ασθενή"],
            required: true,
            layout: "inline",
          },
        ],
      },
      {
        title: "Επιστολή",
        fields: [
          {
            type: "select",
            name: "department",
            label: "Τμήμα ή κλινική",
            options: NNK_DEPARTMENTS,
            required: true,
          },
          {
            type: "textarea",
            name: "departmentOther",
            label: "Σε ποιο τμήμα/κλινική αναφέρεστε",
            when: { field: "department", equals: ["Άλλο"] },
          },
          { type: "text", name: "subject", label: "Θέμα", required: true },
          {
            type: "textarea",
            name: "body",
            label: "Κείμενο επιστολής",
            required: true,
            placeholder: "Χωρίς δεδομένα υγείας",
          },
          {
            type: "checkbox",
            name: "privacy",
            label: "Έχω διαβάσει και συμφωνώ με την πολιτική απορρήτου",
            required: true,
          },
        ],
      },
    ],
  },

  complaints: {
    id: "complaints-letter",
    title: "Επιστολή παραπόνων και υποδείξεων",
    lead: "Παρακαλούμε να μας εκφράσετε την άποψή σας για τις υπηρεσίες του νοσοκομείου.",
    privacyNote:
      "Μην συμπεριλάβετε διαγνώσεις, εξετάσεις ή αριθμό μητρώου. Αίτημα αντιγράφου φακέλου μόνο μέσω γραμματείας.",
    steps: [
      {
        title: "Στοιχεία",
        fields: [
          { type: "text", name: "firstName", label: "Όνομα", required: true },
          { type: "text", name: "lastName", label: "Επίθετο", required: true },
          { type: "text", name: "fatherName", label: "Πατρώνυμο" },
          {
            type: "text",
            name: "address",
            label: "Διεύθυνση",
            placeholder: "Οδός, αριθμός, πόλη",
          },
          { type: "email", name: "email", label: "Email", required: true },
          { type: "tel", name: "phone", label: "Τηλέφωνο" },
          {
            type: "radio",
            name: "role",
            label: "Ιδιότητα",
            options: ["Ασθενής", "Συγγενής", "Άλλη"],
            required: true,
            layout: "inline",
          },
          {
            type: "radio",
            name: "concerns",
            label: "Αφορά",
            options: ["Εσωτερικό ασθενή", "Εξωτερικό ασθενή"],
            required: true,
            layout: "inline",
          },
        ],
      },
      {
        title: "Θέμα",
        fields: [
          {
            type: "select",
            name: "topic",
            label: "Κατηγορία",
            options: Object.keys(COMPLAINT_TOPICS),
            required: true,
          },
          ...Object.entries(COMPLAINT_TOPICS).map(
            ([topic, options]): FormField => ({
              type: "select",
              name: `sub_${topic.slice(0, 24).replace(/\W+/g, "_")}`,
              label: topic,
              options,
              required: true,
              when: { field: "topic", equals: [topic] },
            }),
          ),
          {
            type: "textarea",
            name: "body",
            label: "Κείμενο επιστολής",
            required: true,
            placeholder: "Περιγραφή χωρίς δεδομένα υγείας",
          },
          {
            type: "checkbox",
            name: "privacy",
            label: "Έχω διαβάσει και συμφωνώ με την πολιτική απορρήτου",
            required: true,
          },
        ],
      },
    ],
  },
} as const satisfies Record<string, FeedbackFormDef>;

export type FeedbackFormKey = keyof typeof FEEDBACK_FORMS;

const PATH_TO_FORM: Record<string, FeedbackFormKey> = {
  "asthenis/erotimatologia/esoterikon": "questionnaireInternal",
  "asthenis/erotimatologia/exoterikon": "questionnaireExternal",
  "asthenis/erotimatologia/aimodoton": "questionnaireBlood",
  "asthenis/efcharistia": "thanks",
  "asthenis/parapona": "complaints",
};

export function getFeedbackFormByPath(slug: string[]): FeedbackFormDef | undefined {
  const key = PATH_TO_FORM[slug.join("/")];
  return key ? FEEDBACK_FORMS[key] : undefined;
}
