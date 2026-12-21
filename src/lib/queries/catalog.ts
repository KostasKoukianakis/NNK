import {
  getFallbackDepartmentBySlug,
  getFallbackDepartments,
  getFallbackDoctors,
} from "@/lib/content/departments";
import { isSupabaseConfigured } from "@/lib/utils";
import type { Department, DepartmentWithDoctors, Doctor } from "@/types/database";
import { createClient } from "@/utils/supabase/server";
import { applyClinicDirectory } from "@/lib/content/clinic-directory";
import { CLINIC_PAGES } from "@/lib/content/hospital-services";
import { cache } from "react";
import { cmsFetch, usingStrapi } from "@/lib/cms/client";
const cmsDirectory = cache(() => cmsFetch<{ departments: Department[]; doctors: Doctor[] }>("directory"));

const RETIRED_CLINICS = new Set(["ourologiki", "dermatologiki", "gastrenterologiko"]);

export async function listDepartments(): Promise<Department[]> {
  if (usingStrapi()) return (await cmsDirectory()).departments;
  if (!isSupabaseConfigured()) {
    return getFallbackDepartments();
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("departments")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return getFallbackDepartments();
  }

  const active = data.filter((department) => !RETIRED_CLINICS.has(department.slug)).map(department => ({ ...applyClinicDirectory(department), description: CLINIC_PAGES[department.slug]?.lead[0] ?? department.description }));
  const existing = new Set(active.map((department) => department.slug));
  // Newly documented services stay informational until their database booking setup exists.
  return [...active, ...getFallbackDepartments().filter((department) =>
    ["diaitologiko", "psychologia", "iatreio-ponou", "fysikotherapeftirio", "aposteirosi"].includes(department.slug) && !existing.has(department.slug)
  )];
}

export async function getDepartmentBySlug(
  slug: string,
): Promise<DepartmentWithDoctors | null> {
  if (usingStrapi()) {
    const { departments, doctors } = await cmsDirectory();
    const department = departments.find(d => d.slug === slug);
    return department ? { ...department, doctors: doctors.filter(d => d.department_id === department.id) } : null;
  }
  if (RETIRED_CLINICS.has(slug)) return null;
  if (!isSupabaseConfigured()) {
    return getFallbackDepartmentBySlug(slug);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("departments")
    .select("*, doctors(*)")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) {
    return getFallbackDepartmentBySlug(slug);
  }

  return { ...applyClinicDirectory(data), description: CLINIC_PAGES[data.slug]?.lead[0] ?? data.description } as DepartmentWithDoctors;
}

export async function listPublishedDoctors(): Promise<Doctor[]> {
  if (usingStrapi()) return (await cmsDirectory()).doctors;
  if (!isSupabaseConfigured()) {
    return getFallbackDoctors();
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("doctors")
    .select("*")
    .eq("is_published", true)
    .order("full_name", { ascending: true });

  if (error || !data) {
    return getFallbackDoctors();
  }

  return data;
}
