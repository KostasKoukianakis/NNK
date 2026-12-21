import type { Department } from "@/types/database";

export const CLINIC_DIRECTORY = [
  {
    "slug": "epeigonta",
    "label": "Τμήμα Επειγόντων Περιστατικών",
    "phone": "28210 82538"
  },
  {
    "slug": "aktinologiko",
    "label": "Ακτινολογικό",
    "phone": "28210 82539"
  },
  {
    "slug": "anaisthisiologiko",
    "label": "Αναισθησιολογικό",
    "phone": "28210 82753"
  },
  {
    "slug": "pathologiki",
    "label": "Παθολογικό ιατρείο",
    "phone": "28210 82754"
  },
  {
    "slug": "kardiologiki",
    "label": "Καρδιολογικό ιατρείο",
    "phone": "28210 82751"
  },
  {
    "slug": "ypervariki",
    "label": "Υπερβαρικός Θάλαμος",
    "phone": "28210 82759"
  },
  {
    "slug": "odontiatriko",
    "label": "Οδοντιατρικό ιατρείο",
    "phone": "28210 82536"
  },
  {
    "slug": "cheirourgiki",
    "label": "Χειρουργικό ιατρείο",
    "phone": "28210 82540"
  },
  {
    "slug": "viopathologiko",
    "label": "Μικροβιολογικό",
    "phone": "28210 82755"
  },
  {
    "slug": "pneumonologiko",
    "label": "Πνευμονολογικό ιατρείο",
    "phone": "28210 82750"
  },
  {
    "slug": "ofthalmologiki",
    "label": "Οφθαλμολογικό ιατρείο",
    "phone": "28210 82752"
  },
  {
    "slug": "orthopediki",
    "label": "Ορθοπεδικό ιατρείο",
    "phone": "28210 82760"
  },
  {
    "slug": "psychiatriki",
    "label": "Ψυχιατρικό ιατρείο",
    "phone": "28210 82649"
  },
  {
    "slug": "orl",
    "label": "Ωτορινολαρυγγολογικό ιατρείο",
    "phone": "28210 82780"
  },
  {
    "slug": "fysikotherapeftirio",
    "label": "Φυσικοθεραπευτήριο",
    "phone": "28210 82537"
  },
  {
    "slug": "aposteirosi",
    "label": "Κεντρική Αποστείρωση",
    "phone": "28210 82756"
  },
  {
    "slug": "ward",
    "label": "Παθολογική – Χειρουργική Κλινική",
    "phone": "28210 82621"
  },
  {
    "slug": "psychologia",
    "label": "Ψυχολόγος",
    "phone": "28210 82795"
  }
] as const;

const FLOORS: Record<string, string> = {
  "orthopediki": "1ος όροφος",
  "pneumonologiko": "1ος όροφος",
  "viopathologiko": "1ος όροφος",
  "odontiatriko": "1ος όροφος",
  "diaitologiko": "1ος όροφος",
  "psychologia": "1ος όροφος",
  "ypervariki": "Ισόγειο"
};

export function applyClinicDirectory<T extends Department>(department: T): T {
  const entry = CLINIC_DIRECTORY.find(row => row.slug === department.slug);
  return { ...department, phone: entry?.phone ?? department.phone, location_floor: FLOORS[department.slug] ?? department.location_floor };
}
