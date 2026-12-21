"use client";
import { Text as T } from "@/components/i18n/locale-provider";


import { BlueDitherImage } from "@/components/visual/blue-dither-image";

export type HistoryMilestone = {
  figure: string;
  label: string;
  body: string;
  image: string;
  place: "a" | "b" | "c";
  tall?: boolean;
};

/** Each plate has its own travel. The right one stays upright; the left spins the other way. */
const ENTER = {
  a: { y: 360, rot: -0.72 },
  c: { y: 420, rot: 0.9 },
  b: { y: 280, rot: 0 },
} as const;

export function HistoryMilestones({ items }: { items: readonly HistoryMilestone[] }) {
  return (
    <ol className="hist-miles">
      {items.map((item) => (
        <li key={item.figure} className={`hist-mile hist-mile-${item.place}`}>
          <div className={`hist-mile-photo${item.tall ? " hist-mile-photo-tall" : ""}`}>
            <BlueDitherImage
              src={item.image}
              ink="#044ab3"
              paper="#9eb6e8"
              scrollIn
              enter={ENTER[item.place]}
            />
          </div>
          <p className="hist-year"><T>{item.figure}</T></p>
          <p className="hist-mile-label"><T>{item.label}</T></p>
          <p className="hist-mile-body"><T>{item.body}</T></p>
        </li>
      ))}
    </ol>
  );
}
