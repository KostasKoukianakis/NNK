# Navigation and first-frame motion review

19 November 2026. Local development server at http://localhost:3100.

## Behaviour

The fullscreen menu stays over the outgoing page while an internal
destination loads. A slim progress strip marks the pending navigation.
It closes after Next commits the new pathname, so the previous page is
not exposed between the close and the destination. Same-page/hash links
close directly; modifier clicks, downloads and new-tab links retain their
normal browser behaviour. Scroll locking and the page's inert state are
restored on close.

An inline head marker activates initial CSS before the first paint.
Elements with reveal entrances are hidden before hydration, then revealed
by their own observer. Layout effects install their initial animation
state before paint. Without JavaScript the marker is absent and source
content remains visible. Reduced motion also leaves content visible.
The Hospital text is marked ready only after its SplitText entrance is
installed; its decorative clones are spans with aria-hidden, preserving
a single semantic H1. Mission text follows the same readiness contract.

PYE and Nursing hide their static particle placeholders before normal
motion starts, retaining them if the canvas or asset fails. Hospital
scroll-in dither photos follow the same rule and restore the static image
if WebGL or texture loading is unavailable. Newly navigated patient and
organization pages remount their observers using their content identity.

## Verification

Derived 67 public destinations from the actual menu, public routes and
rendered clinic/article links. Visited all 67 at 360 x 800 and at desktop
width (the first 55 at 1112px; the final 12 at 1440px). Each rendered its
page heading and none overflowed horizontally. The early mobile audit
found the Hospital heading clone duplicated the H1 element; changing
the clone to a span was then verified to leave one H1 on desktop. The
same component supplies the phone markup. Some route screenshots capture
ongoing entrances and lazy-loading images rather than settled frames.

Tested actual client menu navigation for Hospital to Contact, Contact to
Organization, PYE to Admission and Admission to Outpatient. Immediately
after selecting Admission, the old pathname still had an open, busy
menu; after the destination committed, the menu closed and document
overflow returned to its original value. Verified Back/Forward, selecting
the current page, nested menu disclosure, hash section links and language
switching. No runtime console errors were observed in the final checks.

Inspected the Hospital title and two visible milestone photographs after
the first-frame changes. Their dither canvases became ready and showed
the images; offscreen photos released their canvas contexts normally.
Inspected the PYE hero, opening, prevention and team at desktop/phone
sizes. Temporary viewport overrides were reset and temporary review
tabs were closed.

All touched navigation/motion components pass scoped ESLint. The final
diff whitespace check passes. TypeScript still reports the pre-existing
polymorphic Tag errors in src/components/ui/glass.tsx:21 and :29. This is
development verification, not a successful production build or a test
of authenticated dashboards, email delivery, reduced-motion emulation
or real-time database subscriptions.

Route captures: docs/previews/routes/route-00.jpg through route-66.jpg.
Visual overview sheets: docs/previews/routes-review-1.jpg through
routes-review-4.jpg. The PYE and patient design records contain their
separate screenshot reviews and scores.
