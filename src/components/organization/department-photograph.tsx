"use client";
import { useCms } from "@/components/cms/provider";
import type { ReactNode } from "react";
import { ImageIcon } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { HospitalEditorialImage } from "@/components/content/hospital-editorial-image";
import { getDepartmentPhotograph } from "@/lib/content/department-photography";
import styles from "./department-photograph.module.css";

export function DepartmentPhotograph({ slug, sizes = "(max-width: 760px) 100vw, 42vw" }: { slug: string; sizes?: string }) {
  const photo = useDepartmentPhoto(slug);
  return (
    <figure className={styles.figure}>
      <div className={styles.frame}>
        {photo ? <HospitalEditorialImage key={photo.src} src={photo.src} alt={photo.alt} sizes={sizes} /> : <div className={styles.placeholder}>
          <ImageIcon size={38} strokeWidth={1} aria-hidden="true" />
          <p><T>{"Φωτογραφία τμήματος"}</T></p>
          <span><T>{"Η εικόνα θα προστεθεί σύντομα."}</T></span>
        </div>}
      </div>
      {photo && <figcaption><T>{photo.generated ? "Ενδεικτική απεικόνιση τμήματος" : "Φωτογραφικό αρχείο ΝΝΚ"}</T></figcaption>}
    </figure>
  );
}

function useDepartmentPhoto(slug: string) {
  const key = `department:${slug}`;
  const file = useCms().media[key];
  const original = getDepartmentPhotograph(slug);
  if (!file) return original;
  return {
    src: file.changed || !original ? key : original.src,
    alt: file.alt || original?.alt || "",
    generated: !file.changed && original?.generated,
  };
}

export function ClinicVisual({ slug, fallback, children }: { slug: string; fallback: ReactNode; children: ReactNode }) {
  const file = useCms().media[`department:${slug}`];
  return file || getDepartmentPhotograph(slug) ? children : fallback;
}

export function ClinicImage({ slug, sizes, preload }: { slug: string; sizes: string; preload: boolean }) {
  const photo = useDepartmentPhoto(slug);
  return photo ? <HospitalEditorialImage key={photo.src} src={photo.src} alt={photo.alt} sizes={sizes} preload={preload} scrollIn /> : null;
}
