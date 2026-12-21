# Patient information: a current of care

## Direction and references

Redesign every destination under the patient navigation, keeping all source information and existing questionnaires. The visitor needs to find practical instructions quickly, including when stressed or reading on a phone. The separate internal-map destination is temporarily withdrawn; its old URL redirects to the full-width map on Access. The visual direction is calm, luminous and precise, using the hospital's existing Source Sans family and blueprint language.

Reference study: OriginKit's public Ribbon Glow preview and documentation describe layered sine-warped light with pointer response. The implementation here is an original, smaller WebGL shader inspired by that movement, using pale blue pigment and contour lines rather than the reference's dark neon palette. MotionSites' Sections gallery (Animated Cards, Glow Features, Beauty Categories and NexaCore Process) suggests changes of scale and composition across sections. The free Stillmind, Halo and Email Landing Page examples inform the layered hero, stagger timing and asymmetric information panels. No premium source or outside assets are required.

## Scope and source

Use `PATIENT_PAGES` for admission, outpatient, guidelines, rights, eligibility, surgery information, secretariat, access, phone directory, wayfinding, useful information, questionnaire index, three questionnaires, thanks and complaints. Build the patient overview from the actual menu node. Keep direct URLs, aliases, metadata, external map destination, telephone links and all questionnaire definitions. Preserve `op-clinics-heading` because footer links already target it.

## Tokens and geometry

- Paper `#eef4fa`, ink `#044ab3`, strong ink `#073a78`, secondary text `#526b85`, hairline `rgba(4,74,179,.17)`, coral `#c66453`.
- Content width 1440px, outer gutters `clamp(20px,4.5vw,80px)`; desktop hero grid 60% / 40%, with all text in normal flow.
- Full-width hero starts at the top of the document behind the fixed header. Top clearance 140px desktop and 112px mobile. Height at least 660px desktop, natural height on mobile. Breadcrumb 15px with 44px link targets.
- H1 `clamp(48px,6.9vw,108px)`, weight 400, line height 1.01, tracking -.045em, maximum 13 characters per visual line. Long questionnaire titles use `clamp(42px,5.5vw,82px)`.
- Lead 20–23px desktop, 18px mobile, line height 1.55, width 62ch. Section heading `clamp(32px,3.6vw,54px)`, body 19px/1.65. Labels and footnotes never below 15px.
- No decorative numbering and no arrow icons on ordinary information. Standard hospital `CtaLink`, default variant and large size, for primary actions.

## Signature hero

A single pale blue light ribbon crosses the open right side. Fourteen curved bands, soft pigment, thin blue contours and a faint 48px grid build depth. A large outline symbol varies by page family: cross for care, shield for rights/eligibility, receiver for contact, location for access, and speech outline for feedback. These are supporting silhouettes, aria-hidden, never presented as data or controls. A white-to-transparent text scrim protects the left side. Bottom fade joins the hero to the page paper. Content enters in 700ms, easing cubic-bezier(.22,1,.36,1), delays 0/100/200ms, moving only 18px. Navigation and text remain still during pointer movement.

Shader is a small dependency-free WebGL1 full-screen triangle: device resolution capped at 1.25 and canvas width capped at 1440px, 30fps desktop / 20fps mobile, no textures, no post-processing. Pointer uniforms are eased at .06 per frame, maximum displacement .07. Pause offscreen and when document is hidden. Reduced motion draws one static frame and ignores pointer; a CSS radial/ribbon fallback is always underneath. Context loss cancels frames; restoration rebuilds resources. Unmount removes observers/listeners and deletes shaders, buffers and program. The background has no visible playback controls, as requested; reduced motion renders a static frame.

## Information compositions

Sections containing steps, checklists, eligibility categories or clinic names use horizontal information rails. Each native scrolling rail shows roughly three cards on desktop, two on tablet and one with a 28px peek on mobile. Columns are at least 300px wide on desktop, gap 24px, scroll-snap start. Previous/next controls move one card, disable at the edges, and a slim indicator follows scroll progress. No autoplay or scroll hijacking.

Each card combines a blue isometric object scene above a white information sheet. Reuse the homepage's actual hospital illustrations, selected by the subject: identification badge, appointment calendar, referral clipboard, rights shield, medicine, ambulance, surgical table or location. Render front and rear planes 9px/10px apart, with perspective 850px, baseline rotateX 8deg and rotateY -17deg. The front is brighter and its shadow falls 10px/16px; a fine floor grid grounds it. On pointer movement the object turns up to 8deg and tilts up to 5deg. Objects assemble once on entry in 900ms, with a 90ms offset for the front plane. Reduced motion disables assembly and pointer movement. No standalone decorative plus symbols remain.

All complete source instructions remain in the cards. Added short headings explain each icon; they do not replace the source text. Ordinary paragraphs and contact directories retain the spacious editorial split so that phone numbers and urgent instructions stay directly readable. The phone directory includes accent-insensitive search over Greek/translated labels and number strings; every number is independently callable.

Access includes a live, lazy-loaded Google Maps iframe for the hospital in Souda, full viewport width, height clamp(400px,46vw,640px), 440px on phones. A grayscale/sepia/blue hue treatment integrates the map with the palette while keeping labels, attribution and interactive controls visible. The existing external directions link remains available.

Questionnaire and letter pages begin directly with a centered form sheet, maximum 980px width, top clearance 128px desktop / 110px mobile. Only the existing form title and its necessary anonymous-data or health-data guidance sit inside the sheet. No outside hero, icon, side rail, breadcrumb or secondary CTA. The shader is fixed behind the form at viewport resolution, so long forms cannot grow its render target. Existing steps and validation remain; next/back scroll to the form itself. Mobile hides tiny step labels but preserves accessible button names and 44px step controls.

The overview groups real destinations by preparation, hospital stay and patient voice. Every menu destination remains reachable except the temporarily removed internal-map page. Menu and language controls share the navbar's blue glass material, with a 27px globe and a clear active-language state.

## Responsive and acceptance

At 900px, use one column for hero and editorial sections; keep the ribbon visible as a lower-right crop. At 640px, H1 minimum 42px, body 18px, gutter 20px; information rails become a single card with a peek of the next; directories stack labels above numbers; the questionnaire index uses a single column. Forms remain readable without horizontal scrolling at 360px. Reduced motion cancels entrances, drawing and smoothing.

Verify all 17 navigation destinations and aliases. Compare normalized source paragraphs, cards, list items and contact values against rendered Greek pages. Verify English headings and navigation, independently callable phone numbers, map targets, questionnaire progression and error feedback. Run scoped ESLint and TypeScript, distinguishing existing errors. Capture desktop and mobile heroes plus information and form sections, score ten dimensions and fix the three weakest before delivery. Save before/after screenshots under `docs/previews/`.

## Final review, 19 November 2026

Visited all 17 active patient destinations on desktop and at 360px.
Compared the rendered Greek instructions and contact values with their
source; the source content remains available. Verified questionnaire
validation, next/back progression and value preservation with fictitious
data without submitting a response. English UI and language switching
were checked. The Access map loads the hospital in Souda with Google
attribution and controls. Number search and its empty result state were
checked. Every number has its own telephone link. The retired map URL
redirects to the Access map, and its menu entry is removed.

Screenshot/fix passes improved small phone controls to 44px, made each
directory number independently callable and moved step navigation's
scroll target from the page top to the form. Final form previews have
no visible shader pause button. The user's reduced-motion preference
still disables animation automatically; this was checked in source,
without browser preference emulation. The existing form completion UI
is local state; this work does not add questionnaire delivery/storage.

No horizontal overflow was observed at 360px. Shared menu navigation
between patient pages now waits for the destination before uncovering
it. Browser Back/Forward and choosing the already-open page were checked.

Review scores: first glance 8, signature 8, typography 8, composition 8,
colour/light 8, media integration 8, motion 8, mobile 8, copy 9, polish 8.
Average 8.1; no category below 7. Scoped ESLint and whitespace checks
pass. Existing TypeScript errors in src/components/ui/glass.tsx block
a clean project-wide typecheck; no production-build success is claimed.

Final desktop and mobile form, Access rail and map screenshots are in
docs/previews/patients-*.jpg. Navigation checks across all 67 public
destinations are recorded in navigation-motion-qa.md.
