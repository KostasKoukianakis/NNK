import Link from "next/link";
import { OpStairs } from "@/components/content/op-stairs";
import { CtaLink } from "@/components/ui/button";
import { BlueDitherImage } from "@/components/visual/blue-dither-image";
import { HOSPITAL } from "@/lib/constants";
import { OUTPATIENT_CLINICS } from "@/lib/content/patient-pages";

const BEFORE_STEPS = [
  {
    n: "01",
    title: "Κλείσιμο ώρας",
    body: `Portal ή τηλεφωνικά στα ${HOSPITAL.phones.appointments.join(" και ")}, ${HOSPITAL.secretariatHours}.`,
  },
  {
    n: "02",
    title: "Δικαιολογητικά",
    body: "Ταυτότητα ή στρατιωτική ταυτότητα, ΑΜΚΑ και, όπου χρειάζεται, παραπεμπτικό ή βεβαίωση δικαιούχου.",
  },
  {
    n: "03",
    title: "Δήλωση",
    body: "Δηλωθείτε στη γραμματεία πριν την εξέταση. Δεν υπάρχει ανοιχτή προσέλευση.",
  },
] as const;

export function OutpatientView() {
  return (
    <div className="patient-page outpatient-page">
      <div className="op-v-rules" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <section className="op-hero" aria-labelledby="op-title">
        <div className="op-hero-top">
          <h1 id="op-title" className="op-title">
            <span className="op-title-above">Εξωτερικά</span>
            <span className="sr-only"> ιατρεία</span>
          </h1>
        </div>

        <div className="op-hero-stack">
          <div className="op-hero-plate">
            <BlueDitherImage
              src="/images/systems-side.jpg"
              className="op-hero-dither"
              ink="#033a8f"
              paper="#9eb6e8"
            />

            <div className="op-hero-copy">
              <p className="op-title-on-band" aria-hidden="true">
                ιατρεία
              </p>
              <p className="op-hero-lead">
                Λειτουργούν μόνο κατόπιν ραντεβού. Περί τις{" "}
                {HOSPITAL.annualOutpatientVisits.toLocaleString("el-GR")} επισκέψεις τον χρόνο — χωρίς
                ανοιχτή προσέλευση. Για επείγοντα, το ΤΕΠ.
              </p>
            </div>

            <OpStairs columns={4} extraGap />
          </div>
        </div>
      </section>

      <section className="op-section" aria-labelledby="op-flow-heading">
        <div className="op-section-head">
          <p className="op-label">Ροή επίσκεψης</p>
          <span className="op-label-code" aria-hidden="true">
            ΝΝΚ.01
          </span>
        </div>

        <h2 id="op-flow-heading" className="op-display-split">
          <span>Πριν</span>
          <span className="op-display-split-right">το ραντεβού</span>
        </h2>

        <div className="op-rule-h" />

        <div className="op-steps">
          {BEFORE_STEPS.map((step) => (
            <article key={step.n} className="op-step">
              <p className="op-step-n">{step.n}</p>
              <h3 className="op-step-title">{step.title}</h3>
              <p className="op-step-body">{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="op-section" aria-labelledby="op-clinics-heading">
        <div className="op-section-head">
          <p className="op-label">Κατάλογος</p>
          <span className="op-label-code" aria-hidden="true">
            ΝΝΚ.02
          </span>
        </div>

        <h2 id="op-clinics-heading" className="op-display-split">
          <span>Ιατρεία</span>
          <span className="op-display-split-right">με ραντεβού</span>
        </h2>
        <p className="op-aside">
          Το ακριβές ωράριο κάθε ιατρείου ενημερώνεται από τη γραμματεία κατά το κλείσιμο.
        </p>

        <div className="op-rule-h" />

        <ul className="op-clinic-grid">
          {OUTPATIENT_CLINICS.map((clinic) => (
            <li key={clinic} className="op-clinic">
              <span className="op-clinic-name">{clinic}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="op-section op-labs" aria-labelledby="op-labs-heading">
        <div className="op-section-head">
          <p className="op-label">Εργαστήρια</p>
          <span className="op-label-code" aria-hidden="true">
            ΝΝΚ.03
          </span>
        </div>

        <h2 id="op-labs-heading" className="op-display-split">
          <span>Παρα-</span>
          <span className="op-display-split-right">κλινικές</span>
        </h2>
        <p className="op-aside">
          Αιματολογικό, μικροβιολογικό και ακτινολογικό εξυπηρετούν εξωτερικούς ασθενείς κατόπιν
          παραπομπής. Φέρτε το παραπεμπτικό και δηλωθείτε στη γραμματεία.
        </p>
      </section>

      <section className="op-cta-band" aria-label="Ενέργειες">
        <div className="op-rule-h" />
        <div className="op-cta-row">
          <CtaLink href="/portal/book" variant="default">
            Κλείσιμο ραντεβού
          </CtaLink>
          <div className="op-cta-links">
            <Link href="/departments">Κλινικές</Link>
            <Link href="/eligibility">Δικαιούχοι</Link>
            <Link href="/phones">Τηλέφωνα</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
