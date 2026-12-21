# Hospital corridor asset sheet

## Intended placement

The website supplies the corridor, floor grid, camera movement, shadows and text.
These are separate cutouts placed at fixed positions along its two sides. The
camera is level, approximately 1.5 m above the floor, looking along the corridor.
It retreats without rotating. Door openings are 2.15 m high; people are roughly
1.7-1.85 m tall. Subjects on the left face slightly right towards the centre;
subjects on the right face slightly left. They should look settled in the space,
not posed as floating promotional characters.

Scene casting:

1. Care: welcoming doctor on the left, optional IV stand further back.
2. Education: senior clinician on the left and attentive colleague on the right.
3. Readiness: emergency clinician on the left, response trolley on the right.
4. Research: clinician with tablet on the right, diagnostic workstation on the left.

Cells are identified by row and column here only. No numbers should be rendered.
Keep the existing surgical images until the replacement sheet has been supplied,
checked for actual alpha transparency, extracted and positioned.

## Copy-ready generation prompt

```text
Create one production-quality transparent PNG asset sheet containing twelve
separate medical cutouts for a carefully art-directed 3D hospital corridor website.

OUTPUT AND EXTRACTION
One image, ideally 8192 x 6144 pixels if supported, landscape 4:3. Arrange exactly
12 occupied cells in a precise invisible 4-column by 3-row grid. Each cell contains
one independent complete subject. Genuine transparent alpha background everywhere
outside the subjects, including all gutters and gaps inside silhouettes. No drawn
checkerboard, no coloured background and no visible grid or cell dividers. Do not
write cell numbers, names, labels, text, signatures or logos. Leave at least 12%
empty transparent padding inside each cell. No subject, light halo, hand, foot,
wheel, cable or prop may cross a cell boundary or touch another subject. Do not
crop any part of any subject. Maintain generous empty gutters so each subject can
be cropped out as its own transparent file.

COHERENT CAMERA AND SCALE
All subjects are viewed from the same level camera, eye height 1.5 metres, natural
50 mm full-frame perspective, straight verticals and no camera roll. Full-length
people and complete equipment, including every foot and wheel. No overhead view,
no isometric view, no wide-angle distortion and no dramatic low-angle view.
Use a consistent nominal physical scale across cells: a 1.8 m adult is about
1500 pixels tall on the requested 8192-pixel-wide sheet, with shorter equipment
proportionately shorter. If output resolution differs, scale these pixel values
proportionately. Place all floor-standing subjects on the same invisible ground
baseline at 86% of their own cell height. Centre subjects horizontally in their
cells. They share the same virtual ground plane, camera, light and rendering style.
People stand with natural weight-bearing feet and anatomically credible posture.
We need front three-quarter views suitable for the sides of a corridor; do not
show the backs of the people. Never mirror medical lettering, which should be absent.

VISUAL LANGUAGE
Refined medical hologram illustrations in soft ice-cyan and pearl-white, subtle
translucent surface shading, precise delicate contour lines and restrained edge
luminosity. Clearly readable human volumes, hands, faces and clothing; believable
materials and equipment construction. Keep bodies and equipment sufficiently
solid to read as objects, not empty wireframe skeletons. Gentle neutral light from
above and camera front, consistent across every cell. No baked-in floor, room,
door, wall, horizon, backdrop, pedestal, cast shadow, smoke or atmospheric fog.
No outer rectangular glow. No giant bloom, neon aura, purple, cyberpunk styling,
sci-fi armour, blood or surgical procedures. Calm professional contemporary
hospital staff; most people wear ordinary clinical scrubs, not operating-theatre
gowns. Match the supplied visual reference's cyan linework, while replacing its
poses with the precise corridor staging below.

ROW 1, LEFT TO RIGHT
1. Welcoming doctor for the LEFT side of the corridor, approximately 1.76 m tall,
   clean scrubs and a light open clinical coat, facing camera in a front
   three-quarter pose turned 25 degrees towards image right. Feet planted, relaxed
   shoulders, one hand gently open near waist height and the other resting
   naturally. A quiet welcoming expression, no theatrical gesture. Nothing held.
2. Nurse for the RIGHT side, approximately 1.70 m tall, clean scrubs, front
   three-quarter pose turned 25 degrees towards image left. Holds a small tablet
   naturally near the waist with both hands. Calm attentive posture, both feet
   fully visible. Tablet is part of this subject, with no readable screen content.
3. Senior clinician for the LEFT side of an education scene, approximately 1.80 m
   tall, clinical coat over scrubs, front three-quarter pose turned 35 degrees
   towards image right. One hand makes a small explanatory gesture at chest level,
   other arm relaxed. Gaze directed slightly to the right at a colleague's eye
   height. No table, no floating object and no separate equipment in this cell.
4. Junior clinician for the RIGHT side of the education scene, approximately
   1.73 m tall, scrubs, front three-quarter pose turned 35 degrees towards image
   left. Attentive listening posture, hands resting together naturally near waist,
   gaze directed slightly left at the senior colleague's eye height. Separate
   silhouette, not touching another person.

ROW 2, LEFT TO RIGHT
5. Emergency clinician for the LEFT side, approximately 1.78 m tall, practical
   scrubs, front three-quarter pose turned 25 degrees towards image right. Alert
   but composed stance, one foot slightly ahead, hands relaxed and free, looking
   towards the centre of the corridor. No running pose and no imaginary handle
   grip. No surgical gown, mask or cap needed.
6. Research-oriented clinician for the RIGHT side, approximately 1.75 m tall,
   light clinical coat over scrubs, front three-quarter pose turned 25 degrees
   towards image left, holding and looking at a small tablet near the lower chest.
   Grounded relaxed posture, credible wrists and fingers, no readable screen text.
7. Compact emergency response trolley, about 1.05 m tall and 0.65 m wide, complete
   defibrillator unit on top, orderly drawers, side handle and four caster wheels.
   Front three-quarter view showing its front and right-hand side, as viewed by a
   person standing to its right at 1.5 m eye height. Positioned for the RIGHT side
   of the corridor, oriented slightly towards image left. No person, no bag on
   the floor, no loose cable extending outside the cell.
8. Portable ultrasound cart, approximately 1.35 m tall and 0.6 m wide, complete
   screen, control panel, probe holders and caster base. Front three-quarter view
   showing its front and left-hand side, as viewed by a person standing to its
   left at 1.5 m eye height. Suitable for the LEFT side, oriented slightly towards
   image right. Screen has subtle abstract medical shapes with no readable data.

ROW 3, LEFT TO RIGHT
9. Slender hospital IV stand, approximately 1.85 m tall, complete hooks, empty
   hanging hardware, stable five-caster base and all wheels. Natural three-quarter
   view at the same 1.5 m camera height. Suitable as a quiet background prop.
   No patient, no fluid bag with text, no attached tube trailing outside the cell.
10. Compact diagnostic workstation, complete desk about 0.75 m high and 1.1 m
    wide, small monitor with top at about 1.25 m, keyboard and simple enclosed
    computer housing. Front three-quarter view showing front and left-hand side,
    as viewed by someone to its left, oriented towards image right for placement
    on the LEFT side. All desk legs visible, no chair, no person, no readable UI.
11. Small clean supply trolley, about 0.9 m tall and 0.6 m wide, two shelves with a
    few neatly arranged closed medical supplies, complete frame and four wheels.
    Front three-quarter view showing front and right-hand side, oriented towards
    image left for placement on the RIGHT side. No logos, no packaging text.
12. Freestanding hand-sanitiser dispenser on a slender stable stand, approximately
    1.2 m tall, complete dispenser and weighted floor base. Front three-quarter
    view showing front and left-hand side, oriented slightly towards image right.
    No text, logo, wall mount, floor patch or decorative pedestal.

FINAL CHECK
Exactly twelve complete, non-overlapping subjects. Same camera, same lighting,
same physical scale, same cyan-white visual style. Real alpha transparency and
clean isolated silhouettes, ready for independent WebP extraction. No corridor
render: only the cutout assets.
```

## Delivery checks

- Prefer the original full-resolution PNG, not a screenshot or JPEG.
- Transparency must be an alpha channel; a painted checkerboard is not transparency.
- If the generator cannot fit twelve clean subjects, use the same camera/style
  instructions in two sheets of six, keeping physical proportions consistent.
- Keep people paired with held tablets as single cutouts; standalone furniture
  must stay separate. Separate flat cutouts support retreat and depth scaling;
  large camera rotations would need extra views or actual 3D models.
- Extraction should measure each new asset's visible bounds instead of assuming
  the existing files' 12px padding.
