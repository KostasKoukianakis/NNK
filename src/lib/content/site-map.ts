import { PATIENT_SERVICES } from "@/lib/constants";
export type SiteNode = {
  slug: string;
  title: string;
  href?: string;
  body?: string[];
  children?: SiteNode[];
};

export type MenuNode = {
  slug: string;
  title: string;
  url: string;
  body: string[];
  path: string[];
  children: MenuNode[];
};

export const SITE_MENU: SiteNode[] = [
  {
    slug: "nosokomeio",
    title: "Νοσοκομείο",
    href: "/hospital",
    body: [
      "Στοιχεία διοίκησης και ιστορικού του Ναυτικού Νοσοκομείου Κρήτης.",
    ],
    children: [
      {
        slug: "istoriko",
        title: "Ιστορικό",
        href: "/hospital",
      },
      {
        slug: "dioikitis",
        title: "Διοικητής",
        href: "/hospital#dioikitis",
        body: [
          "Το νοσοκομείο είναι Ανεξάρτητη Ναυτική Υπηρεσία και υπάγεται στον Υπαρχηγό ΓΕΝ.",
          "Ονομαστικά βιογραφικά δεν αναρτώνται. Για υπηρεσιακά θέματα καλέστε τη διεύθυνση στο 28210 82510.",
        ],
      },
      {
        slug: "geniki-grammateia",
        title: "Γενική γραμματεία",
        href: "/contact",
        body: [
          "Η γραμματεία εξυπηρετεί Δευτέρα έως Παρασκευή, 08:00 με 14:00. Σαββατοκύριακα και αργίες μένει κλειστή.",
          "Τηλέφωνο 28210 82543. Από εδώ κλείνονται ραντεβού, δηλώσεις προσέλευσης και αιτήματα φακέλου. Δεν στέλνονται δεδομένα υγείας με email.",
        ],
      },
      {
        slug: "diatelesantes",
        title: "Διατελέσαντες διοικητές",
        href: "/hospital#diatelesantes",
        body: [
          "Ονομαστικός κατάλογος διατελεσάντων διοικητών δεν αναρτάται.",
          "Τα ιστορικά ορόσημα της μονάδας βρίσκονται στην ενότητα ορόσημα.",
        ],
      },
    ],
  },
  { slug: "organosi", title: "Οργάνωση", href: "/organization", children: [
    { slug: "organogramma", title: "Οργανόγραμμα", href: "/organization" },
    { slug: "iatrikh", title: "ΔΙΥ", href: "/departments", children: [
      { slug: "oles-oi-klinikes", title: "Όλες οι κλινικές και τα τμήματα", href: "/departments" },
      { slug: "pye", title: "Περιοδικός Υγειονομικός Έλεγχος", href: "/p/pye" },
      { slug: "iatreio-ponou", title: "Ιατρείο Πόνου", href: "/departments/iatreio-ponou" },
      { slug: "cheirourgikos", title: "Χειρουργικός τομέας", children: [
        { slug: "cheirourgiki", title: "Χειρουργική Κλινική", href: "/departments/cheirourgiki" },
        { slug: "orthopaidiki", title: "Ορθοπαιδική Κλινική", href: "/departments/orthopediki" },
        { slug: "ofthalmologiki", title: "Οφθαλμολογική Κλινική", href: "/departments/ofthalmologiki" },
        { slug: "orl", title: "ΩΡΛ", href: "/departments/orl" },
        { slug: "plastiki", title: "Πλαστική Χειρουργική", href: "/departments/plastiki" },
        { slug: "anaisthisiologiko", title: "Αναισθησιολογικό", href: "/departments/anaisthisiologiko" },
      ] },
      { slug: "pathologikos", title: "Παθολογικός τομέας", children: [
        { slug: "pathologiki", title: "Παθολογική Κλινική", href: "/departments/pathologiki" },
        { slug: "a-kardiologiki", title: "Καρδιολογική Κλινική", href: "/departments/kardiologiki" },
        { slug: "psychiatriki", title: "Ψυχιατρική Κλινική", href: "/departments/psychiatriki" },
        { slug: "ypervariki", title: "Καταδυτική και Υπερβαρική Ιατρική", href: "/departments/ypervariki" },
      ] },
      { slug: "ypostirixi", title: "Υποστηρικτικά τμήματα", children: [
        { slug: "fysikotherapeftirio", title: "Φυσικοθεραπευτήριο", href: "/departments/fysikotherapeftirio" },
        { slug: "aposteirosi", title: "Κεντρική Αποστείρωση", href: "/departments/aposteirosi" },
        { slug: "diaitologiko", title: "Διαιτολογικό Ιατρείο", href: "/departments/diaitologiko" },
        { slug: "psychologia", title: "Τμήμα Ψυχολογίας", href: "/departments/psychologia" },
        { slug: "odontiatriko", title: "Οδοντιατρικό", href: "/departments/odontiatriko" },
      ] },
    ] },
    { slug: "nosileftiki", title: "Διεύθυνση Νοσηλευτικής Υπηρεσίας", children: [
      { slug: "ypiresia", title: "Νοσηλευτική Υπηρεσία", href: "/p/organosi/nosileftiki" },
      { slug: "filosofia", title: "Φιλοσοφία και προτεραιότητες" },
      { slug: "organosi", title: "Οργάνωση και αρμοδιότητες" },
      { slug: "diefthyntria", title: "Διευθύντρια Νοσηλευτικής Υπηρεσίας" },
    ] },
    { slug: "dioikitiki", title: "Διεύθυνση Διοικητικής Υπηρεσίας", body: ["Διοικητική υποστήριξη της λειτουργίας του ΝΝΚ."], children: [
      { slug: "ypiresia", title: "Διοικητική Υπηρεσία", href: "/p/organosi/dioikitiki" },
      { slug: "politiko-prosopiko", title: "Τμήμα Πολιτικού Προσωπικού" },
    ] },
    { slug: "oikonomiki", title: "Διεύθυνση Οικονομικής Υπηρεσίας", body: ["Για πληροφορίες οικονομικής εξυπηρέτησης επικοινωνήστε με τη γραμματεία του ΝΝΚ στο 28210 82543."] },
    { slug: "farmakeftiki", title: "Διεύθυνση Φαρμακευτικής Υπηρεσίας", children: [
      { slug: "ypiresia", title: "Φαρμακευτική Υπηρεσία", href: "/p/organosi/farmakeftiki" },
      { slug: "stratiotiko", title: "Υποκατάστημα Στρατιωτικού Φαρμακείου", href: "/p/farmakeio" },
      { slug: "nosokomeiako", title: "Νοσοκομειακό φαρμακείο" },
    ] },
    { slug: "ekpaidefsi", title: "Γραφείο Εκπαίδευσης ΝΝΚ" },
  ] },
  { slug: "pye", title: "Περιοδικός Υγειονομικός Έλεγχος" },
  { slug: "farmakeio", title: "Στρατιωτικό φαρμακείο" },
  {
    slug: "asthenis",
    title: "Για τον ασθενή",
    body: ["Πρακτικές πληροφορίες πριν την επίσκεψη, τη νοσηλεία και το εξιτήριο."],
    children: [
      { slug: "rantevou", title: "Κλείσιμο ραντεβού", href: PATIENT_SERVICES.home },
      { slug: "logariasmos", title: "Ο λογαριασμός μου", href: PATIENT_SERVICES.home },
      { slug: "aitima-prosvasis", title: "Εγγραφή στο σύστημα ραντεβού", href: PATIENT_SERVICES.register },
      { slug: "eisagogi", title: "Διαδικασία εισαγωγής και εξιτηρίου", href: "/admission" },
      { slug: "exoterika-iatreia", title: "Εξωτερικά ιατρεία", href: "/outpatient" },
      { slug: "odigies", title: "Οδηγίες", href: "/guidelines" },
      {
        slug: "lista-cheirourgeiou",
        title: "Λίστα χειρουργείου",
        body: [
          "Δύο χειρουργικές αίθουσες. Ονομαστική λίστα δεν αναρτάται δημόσια· ενημέρωση από την κλινική.",
        ],
      },
      { slug: "dikaiomata", title: "Γραφείο προστασίας δικαιωμάτων", href: "/rights" },
      { slug: "dikaiouchoi", title: "Δικαιούχοι", href: "/eligibility" },
      {
        slug: "kentriki-grammateia",
        title: "Κεντρική γραμματεία",
        body: ["Υποδοχή για ραντεβού, εισαγωγές και διοικητικά αιτήματα."],
      },
      { slug: "prosvasi", title: "Πρόσβαση στο νοσοκομείο", href: "/access" },
      { slug: "tilefonikos-katalogos", title: "Τηλεφωνικός κατάλογος", href: "/phones" },
      {
        slug: "chrisimes-plirofories",
        title: "Χρήσιμες πληροφορίες",
        body: ["Ραντεβού, επείγοντα, επισκεπτήριο και διακομιδή."],
      },
      {
        slug: "erotimatologia",
        title: "Ερωτηματολόγια ικανοποίησης",
        body: ["Ανώνυμη ηλεκτρονική υποβολή ερωτηματολογίων στην αρμόδια υπηρεσία του ΝΝΚ."],
        children: [
          {
            slug: "esoterikon",
            title: "Εσωτερικών ασθενών",
            body: ["Δίνεται στη νοσηλευτική πτέρυγα κατά το εξιτήριο."],
          },
          {
            slug: "exoterikon",
            title: "Εξωτερικών ασθενών",
            body: ["Δίνεται στη γραμματεία μετά την εξέταση."],
          },
          {
            slug: "aimodoton",
            title: "Αιμοδοτών",
            body: ["Δίνεται στο σημείο αιμοληψίας, όταν οργανώνεται αιμοδοσία."],
          },
        ],
      },
      {
        slug: "efcharistia",
        title: "Ευχαριστήρια επιστολή",
        body: ["Ευχαριστίες στη γραμματεία ή με email, χωρίς δεδομένα υγείας."],
      },
      {
        slug: "parapona",
        title: "Επιστολή παραπόνων και υποδείξεων",
        body: ["Ηλεκτρονική υποβολή παραπόνων και υποδείξεων στην αρμόδια υπηρεσία του ΝΝΚ, χωρίς δεδομένα υγείας."],
      },
    ],
  },
  { slug: "anakoinoseis", title: "Ανακοινώσεις", href: "/announcements" },
  { slug: "epikoinonia", title: "Επικοινωνία", href: "/contact" },
];

function decorate(nodes: SiteNode[], parentPath: string[] = []): MenuNode[] {
  return nodes.map((node) => {
    const path = [...parentPath, node.slug];
    const children = node.children ? decorate(node.children, path) : [];
    return {
      slug: node.slug,
      title: node.title,
      url: node.href ?? `/p/${path.join("/")}`,
      body: node.body ?? [],
      path,
      children,
    };
  });
}

export const MENU: MenuNode[] = decorate(SITE_MENU);

export function flattenMenu(nodes: MenuNode[] = MENU): MenuNode[] {
  return nodes.flatMap((node) => [node, ...flattenMenu(node.children)]);
}

export function findPage(slug: string[]): MenuNode | undefined {
  return flattenMenu().find((node) => node.path.join("/") === slug.join("/"));
}
