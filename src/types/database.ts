export type UserRole = "patient" | "doctor" | "admin" | "it";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed";

export type DepartmentSector =
  | "surgical"
  | "pathology"
  | "laboratory"
  | "dental"
  | "emergency"
  | "outpatient";

export interface User {
  id: string;
  role: UserRole;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  amka: string | null;
  phone: string | null;
  dob: string | null;
  rank_or_status: string | null;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  location_floor: string | null;
  slug: string;
  sector: DepartmentSector;
  phone: string | null;
  visiting_notes: string | null;
  is_bookable: boolean;
  sort_order: number;
  created_at: string;
}

export interface Doctor {
  id: string;
  user_id: string | null;
  department_id: string;
  specialty: string;
  bio: string;
  full_name: string;
  rank_title: string | null;
  is_published: boolean;
  created_at: string;
}

export interface DoctorSchedule {
  id: string;
  doctor_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  department_id: string;
  appointment_date: string;
  status: AppointmentStatus;
  attendance: "expected" | "arrived" | "no_show";
  duration_minutes: number;
  notes: string | null;
  staff_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  published_at: string | null;
  author_id: string | null;
  created_at: string;
  kind: "announcement" | "news" | "information";
  archived_at: string | null;
  version: number;
  updated_at: string;
  review_required: boolean;
  last_editor_id: string | null;
  approved_by: string | null;
  approved_version: number | null;
  media_id: string | null;
  media_alt?: string | null;
}

export interface Guideline {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  updated_at: string;
}

export interface TestResult {
  patient_name?: string | null;
  id: string;
  patient_id: string;
  title: string;
  ordered_at: string;
  released_at: string | null;
  mime_type: string;
  created_at: string;
}

export interface DepartmentWithDoctors extends Department {
  doctors: Doctor[];
}

export interface AppointmentWithRelations extends Appointment {
  patient_name: string | null;
  doctor: Pick<Doctor, "id" | "full_name" | "specialty"> | null;
  department: Pick<Department, "id" | "name" | "slug"> | null;
}
