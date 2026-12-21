export type DepartmentPhotograph = {
  src: string;
  alt: string;
  sourceFile: string;
  sourceFolder?: string;
  generated?: boolean;
};

const SURGERY: DepartmentPhotograph = {
  src: "/media/hospital/operating-room.jpg",
  alt: "Ιατρική ομάδα στο χειρουργείο του Ναυτικού Νοσοκομείου Κρήτης",
  sourceFile: "Χειρουργείο.jpg",
  sourceFolder: "https://drive.google.com/drive/folders/1NKm8eEbAo88TZ6Z8Fgc3UKXB46CtOj5K",
};

export const DEPARTMENT_PHOTOGRAPHY: Record<string, DepartmentPhotograph> = {
  epeigonta: {
    src: "/media/hospital/epeigonta.webp",
    alt: "Ενδεικτική απεικόνιση χώρου επειγόντων με φορείο, μόνιτορ και εξοπλισμό υποστήριξης",
    sourceFile: "Hospital Emergency Assessment Room.png",
    generated: true,
  },
  ypervariki: {
    src: "/media/hospital/ypervariki.webp",
    alt: "Ενδεικτική απεικόνιση υπερβαρικού θαλάμου με πίνακα ελέγχου σε κλινικό χώρο",
    sourceFile: "Hyperbaric Chamber Control Room.png",
    generated: true,
  },
  orthopediki: {
    src: "/media/hospital/orthopediki.webp",
    alt: "Ενδεικτική απεικόνιση ορθοπεδικού εξεταστηρίου με εξεταστική κλίνη, ακτινογραφίες και ανατομικό μοντέλο γόνατος",
    sourceFile: "Orthopedic Examination Room with Knee X-Rays.png",
    generated: true,
  },
  orl: {
    src: "/media/hospital/orl.webp",
    alt: "Ενδεικτική απεικόνιση εξεταστηρίου ΩΡΛ με εξεταστική έδρα, μονάδα εργαλείων και οθόνη ενδοσκόπησης",
    sourceFile: "Bright ENT Examination Room.png",
    generated: true,
  },
  ofthalmologiki: {
    src: "/media/hospital/ofthalmologiki.webp",
    alt: "Ενδεικτική απεικόνιση οφθαλμολογικού εξεταστηρίου με σχισμοειδή λυχνία, εξεταστική έδρα και διαγνωστικό εξοπλισμό",
    sourceFile: "Modern Ophthalmology Exam Room.png",
    generated: true,
  },
  pathologiki: {
    src: "/media/hospital/pathologiki.webp",
    alt: "Ενδεικτική απεικόνιση παθολογικού εξεταστηρίου με εξεταστική κλίνη, γραφείο και συσκευή μέτρησης ζωτικών σημείων",
    sourceFile: "Modern Medical Examination Room.png",
    generated: true,
  },
  kardiologiki: {
    src: "/media/hospital/kardiologiki.webp",
    alt: "Ενδεικτική απεικόνιση καρδιολογικού εξεταστηρίου με υπερηχογράφο καρδιάς, εξεταστική κλίνη και ηλεκτροκαρδιογράφο",
    sourceFile: "Modern Cardiology Ultrasound Exam Room.png",
    generated: true,
  },
  psychiatriki: {
    src: "/media/hospital/psychiatriki.webp",
    alt: "Ενδεικτική απεικόνιση χώρου ψυχιατρικής συμβουλευτικής με γραφείο, καθίσματα και φυσικό φωτισμό",
    sourceFile: "Bright Minimalist Office Consultation Room.png",
    generated: true,
  },
  plastiki: {
    src: "/media/hospital/plastiki.webp",
    alt: "Ενδεικτική απεικόνιση εξεταστηρίου πλαστικής χειρουργικής με εξεταστική κλίνη, κλινικό φωτιστικό και τροχήλατο υγειονομικού υλικού",
    sourceFile: "Modern Medical Examination Room (1).png",
    generated: true,
  },
  pneumonologiko: {
    src: "/media/hospital/pneumonologiko.webp",
    alt: "Ενδεικτική απεικόνιση πνευμονολογικού εξεταστηρίου με σπιρόμετρο, υπολογιστή και εξεταστική κλίνη",
    sourceFile: "Pulmonary Function Testing Room.png",
    generated: true,
  },
  anaisthisiologiko: {
    src: "/media/hospital/anaisthisiologiko.webp",
    alt: "Ενδεικτική απεικόνιση αναισθησιολογικού εξοπλισμού με μηχάνημα αναισθησίας, μόνιτορ ζωτικών σημείων και χειρουργική τράπεζα",
    sourceFile: "Modern Operating Room Anesthesia Setup.png",
    generated: true,
  },
  diaitologiko: {
    src: "/media/hospital/diaitologiko.webp",
    alt: "Ενδεικτική απεικόνιση διαιτολογικού γραφείου με χώρο συμβουλευτικής, ζυγαριά με αναστημόμετρο και αναλυτή σύστασης σώματος",
    sourceFile: "Bright Dietetics Consultation Room.png",
    generated: true,
  },
  psychologia: {
    src: "/media/hospital/psychologia.webp",
    alt: "Ενδεικτική απεικόνιση χώρου ψυχολογικής υποστήριξης με πολυθρόνες συζήτησης, γραφείο και φυσικό φωτισμό",
    sourceFile: "Modern Office Consultation Room.png",
    generated: true,
  },
  cheirourgiki: SURGERY,
  cheirourgeio: SURGERY,
  aktinologiko: {
    src: "/media/hospital/ct-scanner.jpg",
    alt: "Ο αξονικός τομογράφος στο Ακτινολογικό Τμήμα του ΝΝΚ",
    sourceFile: "Αξονικός Τομογράφος 1.jpg",
    sourceFolder: "https://drive.google.com/drive/folders/1IvxiQfZ2RL4T2gBkVpSYDaVDHAX6qUpo",
  },
  viopathologiko: {
    src: "/media/hospital/laboratory.jpg",
    alt: "Αιμοληψία στο Μικροβιολογικό του Ναυτικού Νοσοκομείου Κρήτης",
    sourceFile: "Μικροβιολογικό.jpg",
    sourceFolder: "https://drive.google.com/drive/folders/18ePK8gCXEjhnYw0UFD00TknVt9DUV4Uk",
  },
  odontiatriko: {
    src: "/media/hospital/dental.jpg",
    alt: "Οδοντιατρική έδρα και εξοπλισμός στο οδοντιατρείο του ΝΝΚ",
    sourceFile: "Οδοντιατρείο.jpg",
    sourceFolder: "https://drive.google.com/drive/folders/1mX02ZSBLKENZoj8PrvP5KSC8UWJW2RwY",
  },
};

export function getDepartmentPhotograph(slug: string): DepartmentPhotograph | undefined {
  return DEPARTMENT_PHOTOGRAPHY[slug];
}
