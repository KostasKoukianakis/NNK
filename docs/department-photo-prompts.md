# Φωτογραφίες κλινικών και prompts συμπλήρωσης

Έλεγχος: 18 Νοεμβρίου 2026.

## Πώς χρησιμοποιούνται

Για κάθε prompt δώσε ως image reference την αναφερόμενη πρωτότυπη έγχρωμη φωτογραφία. Μην δώσεις screenshot του μπλε εφέ ή το σχέδιο blueprint. Τα πρωτότυπα βρίσκονται στο `public/media/hospital/`. Το εφέ της σελίδας εφαρμόζεται ξεχωριστά και στο hover εμφανίζεται το φυσικό χρώμα.

Δημιούργησε ένα αρχείο ανά τμήμα, όχι contact sheet. Ζητάμε οριζόντια αναλογία 4:3, όπως στα πρωτότυπα. Κράτησε το αποτέλεσμα ως ενδεικτική απεικόνιση υπηρεσίας, όχι ως τεκμηριωμένη φωτογραφία του πραγματικού χώρου του ΝΝΚ.

## Υπάρχουσες φωτογραφίες του Drive

| Τμήμα / χρήση | Αρχείο στο project | Πηγή στο Drive |
| --- | --- | --- |
| Γενική Χειρουργική και Χειρουργείο | `operating-room.jpg` | Χειρουργείο / Χειρουργείο.jpg |
| Ακτινολογικό | `ct-scanner.jpg` | Ακτινολογικό / Αξονικός Τομογράφος 1.jpg |
| Ακτινολογικό, εναλλακτικό κοντινότερο καρέ | `ct-room.jpg` | Ακτινολογικό / Αξονικός Τομογράφος 2.jpg |
| Βιοπαθολογικό / Μικροβιολογικό, αιμοληψία | `laboratory.jpg` | Μικροβιολογικό / Μικροβιολογικό.jpg |
| Οδοντιατρικό | `dental.jpg` | Οδοντιατρικό / Οδοντιατρείο.jpg |

Οι πέντε πρωτότυπες εικόνες επιβεβαιώθηκαν ως ίδια αρχεία με το ήδη κατεβασμένο αρχείο του Drive. Τα πορτρέτα των διευθυντών Χειρουργικής και Παθολογικής διατηρούνται για την παρουσίαση προσωπικού. Δεν χρησιμοποιούνται ως εικόνες χώρων.

## Τι λείπει

Παραλήφθηκαν και τοποθετήθηκαν και οι 13 παραγόμενες εικόνες, μαζί με τις αντίστοιχες εκδόσεις εφέ στον φάκελο `public/media/hospital/editorial/`. Εμφανίζονται στο ευρετήριο και στις σελίδες των τμημάτων ως ενδεικτικές απεικονίσεις. Όλα τα τμήματα διαθέτουν πλέον εικόνα, από το φωτογραφικό αρχείο ή από αυτή τη σειρά.

| Prompt | Αρχείο που παραλήφθηκε | WebP στο project |
| --- | --- | --- |
| 1. Επείγοντα | `Hospital Emergency Assessment Room.png` | `public/media/hospital/epeigonta.webp` |
| 2. Υπερβαρική | `Hyperbaric Chamber Control Room.png` | `public/media/hospital/ypervariki.webp` |
| 3. Ορθοπεδική | `Orthopedic Examination Room with Knee X-Rays.png` | `public/media/hospital/orthopediki.webp` |
| 4. ΩΡΛ | `Bright ENT Examination Room.png` | `public/media/hospital/orl.webp` |
| 5. Οφθαλμολογική | `Modern Ophthalmology Exam Room.png` | `public/media/hospital/ofthalmologiki.webp` |
| 6. Παθολογική | `Modern Medical Examination Room.png` | `public/media/hospital/pathologiki.webp` |
| 7. Καρδιολογική | `Modern Cardiology Ultrasound Exam Room.png` | `public/media/hospital/kardiologiki.webp` |
| 8. Ψυχιατρική | `Bright Minimalist Office Consultation Room.png` | `public/media/hospital/psychiatriki.webp` |
| 9. Πλαστική Χειρουργική | `Modern Medical Examination Room (1).png` | `public/media/hospital/plastiki.webp` |
| 10. Πνευμονολογικό | `Pulmonary Function Testing Room.png` | `public/media/hospital/pneumonologiko.webp` |
| 11. Αναισθησιολογικό | `Modern Operating Room Anesthesia Setup.png` | `public/media/hospital/anaisthisiologiko.webp` |
| 12. Διαιτολογικό | `Bright Dietetics Consultation Room.png` | `public/media/hospital/diaitologiko.webp` |
| 13. Ψυχολογία | `Modern Office Consultation Room.png` | `public/media/hospital/psychologia.webp` |

Στους φακέλους Ορθοπεδικής, Οφθαλμολογικής, Καρδιολογικής, Ψυχιατρικής, Ψυχολογικού και Διαιτολογικού υπάρχουν έγγραφα, χωρίς ξεχωριστές φωτογραφίες χώρων. Τα έγγραφα του τοπικού αρχείου δεν περιέχουν ενσωματωμένες εικόνες. Στην Παθολογική υπάρχει πορτρέτο στελέχους. Οι φάκελοι Υπερβαρικής και ΩΡΛ είναι κενοί. Για Επείγοντα, Πλαστική, Πνευμονολογικό και Αναισθησιολογικό δεν βρέθηκε ξεχωριστή φωτογραφία στο υλικό της Ιατρικής Υπηρεσίας.

## Έτοιμα prompts

### 1. Ιατρείο Επειγόντων Περιστατικών

- Reference: `public/media/hospital/ct-scanner.jpg`
- Προτεινόμενο όνομα αρχείου: `epeigonta.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
A modest, functional emergency assessment bay in a Greek public hospital. One examination stretcher with side rails, a wall-mounted vital-sign monitor, a small stainless-steel trolley and a compact emergency equipment cart. Pale cream walls, practical beige hospital flooring, a blue privacy curtain partly visible at one edge, standard suspended ceiling and fluorescent fixtures. Show the whole treatment position from the entrance at a natural three-quarter angle. Unoccupied, no patient, no dramatic emergency, no blood. Keep the arrangement practical and medically plausible, with sufficient working clearance around the stretcher.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 2. Καταδυτική και Υπερβαρική Ιατρική

- Reference: `public/media/hospital/ct-scanner.jpg`
- Προτεινόμενο όνομα αρχείου: `ypervariki.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
A real, practical hyperbaric medicine treatment room in a Greek naval/public hospital. A horizontal, human-scale, steel multiplace hyperbaric chamber with a cylindrical pressure vessel, small circular observation portholes, a thick circular access door shown closed and externally mounted pressure-control equipment. The chamber rests on sturdy floor supports. Show the full chamber from the front-left at a three-quarter angle, with the circular entrance at the left and its cylindrical body extending to the right. Pale cream walls, beige clinical flooring, suspended ceiling and ordinary fluorescent lighting, with modest real-world room proportions. No patient inside, no operating theatre, no scanner bore, no glass capsule, no submarine scene. Equipment must be mechanically coherent; do not imply a specific manufacturer or an exact model installed at the real hospital.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 3. Ορθοπεδική Κλινική

- Reference: `public/media/hospital/dental.jpg`
- Προτεινόμενο όνομα αρχείου: `orthopediki.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied orthopaedic outpatient examination room in a Greek public hospital. One standard examination couch upholstered in muted blue, a mobile examination lamp, a small stainless-steel instrument trolley, a compact cabinet and one anatomical knee-joint model on a work surface. A simple radiograph viewing panel may appear discreetly on the back wall, with no readable patient details. White practical storage cupboards, pale neutral walls, a window providing a little daylight and a standard clinical ceiling. Photograph from the doorway at a natural three-quarter angle so the couch and working space are clearly visible. This is an outpatient room, not an operating theatre or physiotherapy gym.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 4. ΩΡΛ Κλινική

- Reference: `public/media/hospital/dental.jpg`
- Προτεινόμενο όνομα αρχείου: `orl.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied ear, nose and throat outpatient examination room in a Greek public hospital. One upright adjustable ENT examination chair upholstered in muted blue, a compact ENT treatment unit with instrument holders and suction tubing, a small endoscopy monitor and practical white storage cabinets. Show the chair and treatment unit together from the doorway at a natural three-quarter angle. Pale cream/white walls, a simple hospital floor, suspended ceiling and ordinary clinical lighting. The setup must be recognisably ENT, with no dental spittoon, no dental drill arm, no surgical theatre and no oversized futuristic equipment.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 5. Οφθαλμολογική Κλινική

- Reference: `public/media/hospital/dental.jpg`
- Προτεινόμενο όνομα αρχείου: `ofthalmologiki.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied ophthalmology examination room in a Greek public hospital. A clinically plausible slit-lamp biomicroscope with chin rest on its adjustable instrument table, a blue examination chair, a compact autorefractor on a second small table and a wall-mounted visual-acuity chart in the background. Keep the eye chart out of sharp focus so it has no artificial readable lettering. Show a natural three-quarter view with the slit lamp as the main subject. Neutral walls, practical storage and standard hospital ceiling lights. No dentist equipment, no laser-surgery spectacle, no futuristic interfaces.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 6. Παθολογική Κλινική

- Reference: `public/media/hospital/ct-scanner.jpg`
- Προτεινόμενο όνομα αρχείου: `pathologiki.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied internal-medicine examination room in a Greek public hospital. A blue upholstered examination couch near the wall, a compact wheeled blood-pressure and vital-sign device, a small desk with a closed paper file, a simple chair and a white cabinet. A folded white examination sheet and an ordinary wall-mounted diagnostic set provide restrained clinical detail. Photograph at standing eye height from the entrance, showing the couch and room in natural three-quarter perspective. Modest proportions, cream walls, beige hospital flooring, fluorescent lighting softened by daylight. No luxury private-clinic furniture, no operating equipment and no patient information.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 7. Καρδιολογική Κλινική

- Reference: `public/media/hospital/ct-scanner.jpg`
- Προτεινόμενο όνομα αρχείου: `kardiologiki.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied cardiology examination room in a Greek public hospital. A conventional ultrasound/echocardiography machine with a real control console and probe holders stands beside a blue upholstered examination couch. Include a separate compact ECG device on a small medical trolley, with its leads neatly gathered. Equipment screens can show discreet generic waveforms without readable text or patient identifiers. Show the couch and devices from the doorway at a natural three-quarter angle. Cream walls, beige flooring, practical cabinetry and a suspended ceiling with ordinary clinical lights. Do not enlarge the machines or turn the room into an intensive-care unit.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 8. Ψυχιατρική Κλινική

- Reference: `public/media/hospital/dental.jpg`
- Προτεινόμενο όνομα αρχείου: `psychiatriki.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied psychiatry consultation room within a modest Greek public hospital. A simple light-wood desk, one clinician chair and two visitor chairs, a closed storage cabinet and a small neutral wall picture. Comfortable but institutional, with pale walls, restrained blue upholstery and natural daylight mixed with ordinary ceiling lighting. Show a candid, unstaged three-quarter room view from the doorway. No examination machines, no treatment bed, no padded walls, no restraints and no stereotypical psychoanalysis couch. No people, no readable documents or signage, no luxury therapy-studio styling.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 9. Κλινική Πλαστικής Χειρουργικής

- Reference: `public/media/hospital/dental.jpg`
- Προτεινόμενο όνομα αρχείου: `plastiki.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied reconstructive/plastic-surgery outpatient examination and minor-procedure room in a Greek public hospital. One blue examination couch, a compact adjustable clinical examination lamp, a stainless-steel dressing trolley and white practical cabinets. A few sealed sterile dressing packs are neatly arranged, with no exposed surgical instruments as a dramatic display. Neutral clinical walls, ordinary hospital flooring, suspended ceiling and realistic fluorescent/daylight mix. Natural standing-height three-quarter view from the doorway. The emphasis is reconstructive medical care, not cosmetic advertising: no beauty products, no spa, no glamorous private clinic, no before-and-after portraits and no patient.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 10. Πνευμονολογικό Ιατρείο

- Reference: `public/media/hospital/ct-scanner.jpg`
- Προτεινόμενο όνομα αρχείου: `pneumonologiko.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied pulmonology outpatient room in a Greek public hospital. A compact clinical spirometer with its hygienic mouthpiece/tubing beside a patient chair, a small instrument table, a blue examination couch and an ordinary medical cabinet. A simple pulse oximeter can rest on the table. Show a believable working arrangement at standing eye height from the doorway with the spirometry station as the main subject. Pale cream walls, beige hospital flooring, suspended ceiling and everyday clinical lighting. No intensive-care ventilator, no MRI/CT scanner, no giant lung models and no patient.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 11. Αναισθησιολογικό Τμήμα

- Reference: `public/media/hospital/operating-room.jpg`
- Προτεινόμενο όνομα αρχείου: `anaisthisiologiko.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied anaesthesia work area beside a standard operating table in a modest Greek public hospital theatre. The main subject is one coherent conventional anaesthesia workstation: medical ventilator, breathing circuit, reservoir bag and patient monitor, all physically connected in a plausible way. The edge of a green-draped operating table and part of an overhead surgical light are visible, with muted light-blue tiled walls and a standard suspended ceiling like the reference photograph. Photograph from a natural three-quarter standing viewpoint. Avoid close-up needles, no patient, no visible surgical procedure and no artificial readable monitor labels. Keep the equipment ordinary, with no futuristic redesign.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 12. Διαιτολογικό Ιατρείο

- Reference: `public/media/hospital/dental.jpg`
- Προτεινόμενο όνομα αρχείου: `diaitologiko.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied clinical dietetics consultation room inside a modest Greek public hospital. A simple desk with clinician and visitor chairs, one professional standing height-and-weight scale and a compact body-composition assessment device placed plausibly near a wall. A closed paper folder and an ordinary cabinet are the only small desk details. Neutral walls, restrained blue chair upholstery, daylight from a side window and practical overhead lighting. Natural standing-height three-quarter room photograph. No bowls of fruit, no food styling, no gym or wellness studio, no exaggerated fitness equipment, no readable patient records and no person.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```

### 13. Τμήμα Ψυχολογίας

- Reference: `public/media/hospital/dental.jpg`
- Προτεινόμενο όνομα αρχείου: `psychologia.webp`

```text
Use the attached real hospital photograph as the visual reference for the photographic style, materials, lighting, colour balance, degree of wear and overall realism. Create a single natural-colour documentary interior photograph of a modest, well-maintained Greek public hospital. Match the reference's everyday clinical atmosphere and equipment generation; do not upgrade it into a luxury clinic. Full-frame landscape photograph, 4:3 aspect ratio, preferably 3072 x 2304 px. Standing camera at approximately 1.5 m, 28-35 mm equivalent lens, straight verticals, believable room scale, realistic three-quarter perspective, deep enough focus to read the equipment. Soft fluorescent light mixed with restrained daylight, natural whites, cream/beige surfaces, muted clinical blue and green details, gentle shadows, modest contrast and subtle photographic texture. Authentic, slightly unstaged framing, no ultra-wide distortion, no fisheye and no dramatic cinematic lighting.

SCENE:
An unoccupied psychology consultation room within a modest Greek public hospital. Two comfortable but ordinary chairs angled slightly toward each other, a small side table, a practical desk at one side and a closed filing cabinet. Muted blue upholstery, pale neutral walls, soft natural daylight mixed with ordinary hospital ceiling lighting, quiet and functional rather than luxurious. Show a believable three-quarter view from the doorway, with clear working space and restrained details. No medical treatment machines, no diagnostic couch, no padded walls, no dramatic therapy symbolism, no people, no readable documents or motivational wall text.

OUTPUT CONSTRAINTS: one continuous photographic scene, no collage, no split panels, no montage. No captions, no logos, no watermarks, no readable labels or patient details, no invented hospital signage. No transparent background. No blueprint drawing, no wireframe, no hologram, no illustration, no CGI/3D-render appearance, no monochrome blue filter, no heavy HDR and no glossy stock-photo look. Preserve a complete, useful view of the main equipment with a little room around it for a modest crop. The reference controls visual style; it does not require copying equipment that belongs to a different specialty.
```
