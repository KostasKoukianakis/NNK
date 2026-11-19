import { HOSPITAL } from "@/lib/constants";

export interface HospitalContact {
  email: string;
  addressLine: string;
  postalCode: string;
  secretariatHours: string;
  phones: {
    directorate: string;
    secretariat: string;
    appointments: string[];
    emergency: string[];
    hyperbaric: string;
    patientTransport: string;
  };
}
export type Hospital = Omit<typeof HOSPITAL, keyof HospitalContact> &
  HospitalContact;
export const DEFAULT_CONTACT: HospitalContact = {
  email: HOSPITAL.email,
  addressLine: HOSPITAL.addressLine,
  postalCode: HOSPITAL.postalCode,
  secretariatHours: HOSPITAL.secretariatHours,
  phones: {
    ...HOSPITAL.phones,
    appointments: [...HOSPITAL.phones.appointments],
    emergency: [...HOSPITAL.phones.emergency],
  },
};
export function replaceContactText<T>(value: T, contact: HospitalContact): T {
  const replacements: [string, string][] = [];
  for (const key of [
    "email",
    "addressLine",
    "postalCode",
    "secretariatHours",
  ] as const)
    replacements.push([DEFAULT_CONTACT[key], contact[key]]);
  for (const key of Object.keys(
    DEFAULT_CONTACT.phones,
  ) as (keyof HospitalContact["phones"])[]) {
    const old = DEFAULT_CONTACT.phones[key],
      next = contact.phones[key];
    if (typeof old === "string" && typeof next === "string")
      replacements.push([old, next]);
    else if (Array.isArray(old) && Array.isArray(next))
      old.forEach((v, i) => replacements.push([v, next[i] ?? next[0]]));
  }
  function walk(v: unknown): unknown {
    if (typeof v === "string")
      return replacements.reduce(
        (s, [old, next]) => s.split(old).join(next),
        v,
      );
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object")
      return Object.fromEntries(
        Object.entries(v).map(([k, item]) => [k, walk(item)]),
      );
    return v;
  }
  return walk(value) as T;
}
