# NNK content sources

## Update reviewed on 2026-12-07

- Source folder: https://drive.google.com/drive/folders/11F4crP2qVqAzQ7z-HhY3B-8bxCLt0GT8
- The hospital's `Σχόλια Διορθώσεις.txt` dated 2026-11-25 supplies the organization, navigation, floor, transport, media and external booking changes.
- Imported the clinic telephone directory plus the new ENT, Pain Clinic, Physiotherapy, Central Sterilization, Education and Finance texts. Dietetics and periodic health screening were compared with the existing content.
- The director reports to the Deputy Chief of the Navy General Staff. Education is under the deputy director; periodic health screening and the Pain Clinic are under the Medical Service. Central Sterilization is under the Nursing Service, as its own source explicitly states.
- Use `Γραφείο Εκπαίδευσης ΝΝΚ` in navigation and the chart, following the correction note; the attached text also calls it a Directorate.
- The Dietetics document and the new Respiratory Medicine directory both provide `28210 82750`. Preserve both supplied numbers pending hospital clarification. No replacement number was invented.
- Patient registration and booking links use https://ekelynnk.opsyed.army.gr/ and its observed `/register` page. The old patient URLs redirect there; the website's dashboard now receives public form submissions.
- Imported `Δντης/Δντης ΝΝΚ.jpg` as optimized WebP, with responsive sizes and the existing image helpers. Removed the two PYE portraits showing civilian clothing; retain their names and roles.
- The new `NNK trailer.mp4` is 1920x1080 and 03:32.12 long. The public 720p presentation retains audio and requires user playback. The silent hero uses six five-second excerpts starting at 00:31, 01:31, 02:15, 02:31, 03:02 and 03:14, with a separate 768px mobile version. The silent footer uses 01:00-01:18. Posters are WebP. Original sources and retired photographs remain in ignored `.demo/drive-source/20261207/`, outside published assets.

The following sections record the earlier import and superseded media choices.

Imported on 2026-11-11 from the user-provided site_NNK Drive folder.

- Διεύθυνση Ιατρικής Υπηρεσίας/Ορθοπαιδική Κλινική/ορθοπαιδικη κλινική.docx
- Διεύθυνση Ιατρικής Υπηρεσίας/Ψυχολογικό/Τμήμα Ψυχολογίας.odt
- Διεύθυνση Ιατρικής Υπηρεσίας/Χειρουργικη Κλινική/ΔΙΕΥΘΥΝΤΗΣ ΧΕΙΡΟΥΡΓΙΚΗΣ ΚΛΙΝΙΚΗΣ.docx
- Διεύθυνση Νοσηλευτικής Υπηρεσίας/Τρόποι Επικοινωνίας.docx
- Διεύθυνση Νοσηλευτικής Υπηρεσίας/ΝΑΥΤΙΚΟ ΝΟΣΟΚΟΜΕΙΟ ΚΡΗΤΗ1 ΔΝΥ.docx
- Διεύθυνση Ιατρικής Υπηρεσίας/Ψυχιατρική Κλινική/ΨΥΧΙΑΤΡΙΚΗ ΚΛΙΝΙΚΗ ΝΝΚ.docx
- Διεύθυνση Ιατρικής Υπηρεσίας/Χειρουργικη Κλινική/Χειρουργική Κλινική.docx
- Διεύθυνση Ιατρικής Υπηρεσίας/Παθολογική Κλινική/ΣΥΝΤΟΜΟ ΒΙΟΓΡΑΦΙΚΟ ΗΛΙΑ ΜΑΖΟΚΟΠΑΚΗ.docx
- Διεύθυνση Νοσηλευτικής Υπηρεσίας/ΝΑΥΤΙΚΟ ΝΟΣΟΚΟΜΕΙΟ ΚΡΗΤΗ1 ΔΝΥ 1.docx
- Διευθυνση Φαρμακευτικής Υπηρεσίας/Γενικά Φαρμακείο.docx
- Πληροφορίες-Αποστολή-Κοινωνική Προσφορά-Τηλ.docx
- Διεύθυνση Νοσηλευτικής Υπηρεσίας/ΒΙΟΓΡΑΦΙΚΟ ΔΝΥ ΝΝΚ.docx
- Διεύθυνση Ιατρικής Υπηρεσίας/Διαιτολογικό/ΔΙΑΙΤΟΛΟΓΙΚΟ ΙΑΤΡΕΙΟ.odt
- Διεύθυνση Νοσηλευτικής Υπηρεσίας/Οργανωση ΔΝΥ.docx
- Διεύθυνση Διοικητικής Υπηρεσίας/Τμήμα Πολιτικού Προσωπικού/ΤΜΗΜΑ ΠΟΛΙΤΙΚΟΥ ΠΡΟΣΩΠΙΚΟΥ (Δ1-VI).docx
- Διεύθυνση Ιατρικής Υπηρεσίας/Καρδιολογική Κλινική/Ιστοσελίδα ΝΝΚ - Καρδιολογική Κλινική ΝΝΚ.docx
- Διεύθυνση Ιατρικής Υπηρεσίας/Οφθαλμολογική Κλινική/ΟΦθΑΛΜΟΛΟΓΙΚΉ ΚΛΙΝΙΚΉ.docx
- ΝΝΚ ΑΠΟΣΤΟΛΗ.docx
- Περιοδική Υγειονομική Εξέταση/Ιστοσελίδα ΝΝΚ - Τμήμα ΠΥΕ.docx

## Editorial decisions

- The update note explicitly removes dermatology, gastroenterology and urology and adds dietetics. Apply this to database-backed catalogs as well as fallbacks.
- Two nursing documents cover different topics; both are retained as philosophy and organization pages.
- Omit the unresolved “Ψυχολόγοι: (;)” placeholder; use the named staff in the psychology document.
- Pharmacy source includes a mistaken Athens reference; use the explicit NNK location and contact details.
- The economic service folder and two administrative subfolders contain no documents. Existing information is retained without inventing staff or responsibilities.
- The general information document links the official site; it does not supply a new phone directory.
- No automatic synchronization with Drive is configured.

## Hospital page photography

- `public/media/hospital/hospital-exterior.jpg` is a still at 00:35 from the imported `nnk-presentation.mp4`. It shows the current hospital, not an archival photograph.
- `public/media/hospital/editorial/*-blue.webp` are blue ordered-dither derivatives of the imported photographs. The original color images remain available for hover and profile views.
- No archival photograph for the 1964 foundation or portrait of the hospital director is available in the imported assets; these positions use labeled placeholders.
- `nnk-hero-montage.mp4` is a silent 36.52-second homepage montage with eight five-second excerpts and half-second crossfades: 00:35–00:40 (exterior), 02:07–02:12 (CT scanner), 02:21–02:26 (laboratory staff), 02:38–02:43 (microscope), 02:45–02:50 (laboratory equipment), 01:41–01:46 (clinical notes), 03:02–03:07 (sterile preparation), and 03:17–03:22 (exterior). It replaces the earlier four-part `nnk-hero.mp4` edit. The homepage preserves its title and appointment link; the exterior photograph remains the initial and reduced-motion fallback.
- `nnk-footer-clinical.mp4` is a separate silent 17-second excerpt, 01:17–01:34, showing clinical staff and equipment. None of its source range appears in the hero montage. `nnk-footer-clinical-poster.jpg` is a still from this excerpt. This replaces the earlier `nnk-background.mp4` footer edit. Both videos pause out of view; reduced-motion and data-saving preferences retain their posters unless playback is requested.
