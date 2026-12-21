import { PATIENT_SERVICES } from "@/lib/constants";

import { Text as T } from "@/components/i18n/locale-provider";
import { CtaLink } from "@/components/ui/button";
import { FULL_BLEED } from "@/components/ui/glass";
import { HomeHeroVideo } from "./home-hero-video";

export function HomeHero() {
  return (
    <section className="hero-fluid relative min-h-[100dvh] w-full overflow-hidden bg-[var(--blue)]">
      <HomeHeroVideo />

      <div
        className={`${FULL_BLEED} home-hero-content pointer-events-none relative z-10 flex min-h-[100dvh] items-end pb-[3em] pt-[7em]`}
      >
        <div className="pointer-events-auto max-w-[min(100%,40em)]">
          <h1 className="hero-h1 text-white">
            <span className="block"><T>{"Ναυτικό"}</T></span>
            <span className="block"><T>{"Νοσοκομείο Κρήτης"}</T></span>
          </h1>
          <CtaLink href={PATIENT_SERVICES.home} className="hero-cta"><T>{"Κλείσιμο ραντεβού"}</T></CtaLink>
        </div>
      </div>
      <div className="home-hero-wash" aria-hidden="true" />
    </section>
  );
}
