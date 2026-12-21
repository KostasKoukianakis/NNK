-- Seed catalog data for NNK (Ναυτικό Νοσοκομείο Κρήτης).
-- Safe to re-run: slugs are unique.

insert into nnk_demo.departments (
  name, slug, sector, location_floor, phone, is_bookable, sort_order, description, visiting_notes
)
values
  (
    'Ιατρείο Επειγόντων Περιστατικών',
    'epeigonta',
    'emergency',
    'Ισόγειο',
    '28210 82538',
    false,
    1,
    '24ωρη υποδοχή επειγόντων. Καλέστε πριν την άφιξη όταν είναι ασφαλές. Δεύτερο τηλέφωνο: 28210 82414.',
    'Δεν απαιτείται ραντεβού.'
  ),
  (
    'Τμήμα Καταδυτικής και Υπερβαρικής Ιατρικής',
    'ypervariki',
    'pathology',
    '1ος όροφος',
    '28210 82759',
    true,
    2,
    'Κάλυψη καταδυτικών ατυχημάτων στον νότιο ελλαδικό χώρο σε 24ωρη βάση. Δέχεται παραπομπές από πανεπιστημιακά και κρατικά νοσοκομεία κατόπιν έγκρισης ΓΕΝ.',
    'Επείγοντα καταδυτικά περιστατικά μέσω ΤΕΠ.'
  ),
  (
    'Κλινική Γενικής Χειρουργικής',
    'cheirourgiki',
    'surgical',
    '2ος όροφος',
    '28210 82628',
    true,
    3,
    'Εξωτερικό χειρουργικό ιατρείο και νοσηλεία. Χειρουργείο με δύο αίθουσες.',
    null
  ),
  (
    'Ορθοπεδική Κλινική',
    'orthopediki',
    'surgical',
    '2ος όροφος',
    '28210 82628',
    true,
    4,
    'Ορθοπεδικό εξωτερικό ιατρείο και κλινική.',
    null
  ),
  (
    'ΩΡΛ Κλινική',
    'orl',
    'surgical',
    '1ος όροφος',
    '28210 82628',
    true,
    5,
    'Ωτορινολαρυγγολογικό εξωτερικό ιατρείο.',
    null
  ),
  (
    'Οφθαλμολογική Κλινική',
    'ofthalmologiki',
    'surgical',
    '1ος όροφος',
    '28210 82628',
    true,
    6,
    'Οφθαλμολογικό εξωτερικό ιατρείο.',
    null
  ),
  (
    'Κλινική Πλαστικής Χειρουργικής',
    'plastiki',
    'surgical',
    '2ος όροφος',
    '28210 82628',
    true,
    7,
    'Πλαστική χειρουργική εξωτερικό ιατρείο.',
    null
  ),
  (
    'Ουρολογική Κλινική',
    'ourologiki',
    'surgical',
    '2ος όροφος',
    '28210 82628',
    true,
    8,
    'Ουρολογικό εξωτερικό ιατρείο.',
    null
  ),
  (
    'Παθολογική Κλινική',
    'pathologiki',
    'pathology',
    '1ος όροφος',
    '28210 82628',
    true,
    9,
    'Παθολογικό εξωτερικό ιατρείο και νοσηλεία στη μικτή πτέρυγα 54 κλινών.',
    null
  ),
  (
    'Καρδιολογική Κλινική',
    'kardiologiki',
    'pathology',
    '1ος όροφος',
    '28210 82628',
    true,
    10,
    'Καρδιολογικό εξωτερικό ιατρείο.',
    null
  ),
  (
    'Ψυχιατρική Κλινική',
    'psychiatriki',
    'pathology',
    '1ος όροφος',
    '28210 82628',
    true,
    11,
    'Ψυχιατρικό ιατρείο, ψυχοθεραπεία και ψυχομετρία κατόπιν ραντεβού.',
    null
  ),
  (
    'Δερματολογική Κλινική',
    'dermatologiki',
    'pathology',
    '1ος όροφος',
    '28210 82628',
    true,
    12,
    'Δερματολογικό εξωτερικό ιατρείο.',
    null
  ),
  (
    'Πνευμονολογικό Ιατρείο',
    'pnevmonologiko',
    'outpatient',
    'Ισόγειο',
    '28210 82628',
    true,
    13,
    'Εξωτερικό πνευμονολογικό ιατρείο κατόπιν ραντεβού.',
    null
  ),
  (
    'Γαστρεντερολογικό Ιατρείο',
    'gastrenterologiko',
    'outpatient',
    'Ισόγειο',
    '28210 82628',
    true,
    14,
    'Εξωτερικό γαστρεντερολογικό ιατρείο κατόπιν ραντεβού.',
    null
  ),
  (
    'Ακτινολογικό Τμήμα',
    'aktinologiko',
    'laboratory',
    'Ισόγειο',
    '28210 82628',
    false,
    15,
    'Ακτινογραφίες και υπέρηχοι. Περί τις 7.000 εξετάσεις ετησίως.',
    'Παραπεμπτικό από θεράποντα ιατρό.'
  ),
  (
    'Βιοπαθολογικό Τμήμα',
    'viopathologiko',
    'laboratory',
    'Ισόγειο',
    '28210 82628',
    false,
    16,
    'Εργαστηριακές εξετάσεις για νοσηλευόμενους και εξωτερικούς ασθενείς.',
    null
  ),
  (
    'Τμήμα Γενικής Οδοντιατρικής',
    'odontiatriko',
    'dental',
    'Ισόγειο',
    '28210 82628',
    true,
    17,
    'Οδοντιατρικό εξωτερικό ιατρείο κατόπιν ραντεβού.',
    null
  ),
  (
    'Αναισθησιολογικό Τμήμα',
    'anaisthisiologiko',
    'surgical',
    '2ος όροφος',
    '28210 82628',
    false,
    18,
    'Αναισθησία και ανάνηψη για τα δύο χειρουργεία του νοσοκομείου.',
    null
  )
on conflict (slug) do update
set
  name = excluded.name,
  description = excluded.description,
  location_floor = excluded.location_floor,
  phone = excluded.phone,
  sector = excluded.sector,
  is_bookable = excluded.is_bookable,
  sort_order = excluded.sort_order,
  visiting_notes = excluded.visiting_notes;

insert into nnk_demo.guidelines (slug, title, category, content)
values
  (
    'episkeptirio',
    'Ωράριο επισκεπτηρίου',
    'visit',
    'Το επισκεπτήριο στη μικτή νοσηλευτική πτέρυγα γίνεται καθημερινά 17:00–19:00. Έως δύο επισκέπτες ανά ασθενή. Σε λοιμώδη περιστατικά ισχύουν επιπλέον περιορισμοί από τη νοσηλευτική υπηρεσία.'
  ),
  (
    'dikaiologitika',
    'Δικαιολογητικά εξωτερικών ιατρείων',
    'outpatient',
    'Προσκομίστε ταυτότητα ή στρατιωτική ταυτότητα, ΑΜΚΑ, και όπου απαιτείται βιβλιάριο υγείας ή βεβαίωση δικαιούχου. Για παρακλινικές εξετάσεις απαιτείται παραπεμπτικό.'
  ),
  (
    'ygeia-dedomena',
    'Αιτήματα δεδομένων υγείας',
    'privacy',
    'Αιτήματα χορήγησης δεδομένων υγείας δεν υποβάλλονται μέσω φόρμας επικοινωνίας. Ακολουθείται η προβλεπόμενη διαδικασία του νοσοκομείου μέσω γραμματείας.'
  )
on conflict (slug) do update
set
  title = excluded.title,
  content = excluded.content,
  category = excluded.category,
  updated_at = now();

begin;
-- Hospital-supplied phone directory and correction note, 2026-11-25.
update nnk_demo.departments set phone='28210 82538' where slug='epeigonta';
update nnk_demo.departments set phone='28210 82539' where slug='aktinologiko';
update nnk_demo.departments set phone='28210 82753' where slug='anaisthisiologiko';
update nnk_demo.departments set phone='28210 82754' where slug='pathologiki';
update nnk_demo.departments set phone='28210 82751' where slug='kardiologiki';
update nnk_demo.departments set phone='28210 82759' where slug='ypervariki';
update nnk_demo.departments set phone='28210 82536' where slug='odontiatriko';
update nnk_demo.departments set phone='28210 82540' where slug='cheirourgiki';
update nnk_demo.departments set phone='28210 82755' where slug='viopathologiko';
update nnk_demo.departments set phone='28210 82750' where slug='pneumonologiko';
update nnk_demo.departments set phone='28210 82752' where slug='ofthalmologiki';
update nnk_demo.departments set phone='28210 82760' where slug='orthopediki';
update nnk_demo.departments set phone='28210 82649' where slug='psychiatriki';
update nnk_demo.departments set phone='28210 82780' where slug='orl';
update nnk_demo.departments set phone='28210 82537' where slug='fysikotherapeftirio';
update nnk_demo.departments set phone='28210 82756' where slug='aposteirosi';
update nnk_demo.departments set phone='28210 82795' where slug='psychologia';
update nnk_demo.departments set location_floor='1ος όροφος' where slug='orthopediki';
update nnk_demo.departments set location_floor='1ος όροφος' where slug='pneumonologiko';
update nnk_demo.departments set location_floor='1ος όροφος' where slug='viopathologiko';
update nnk_demo.departments set location_floor='1ος όροφος' where slug='odontiatriko';
update nnk_demo.departments set location_floor='1ος όροφος' where slug='diaitologiko';
update nnk_demo.departments set location_floor='1ος όροφος' where slug='psychologia';
update nnk_demo.departments set location_floor='Ισόγειο' where slug='ypervariki';
update nnk_demo.departments set description='Υπέρηχοι, ακτινογραφίες και αξονικές τομογραφίες (CT), με παραπεμπτικό.' where slug='aktinologiko';
insert into nnk_demo.departments (id,name,slug,sector,location_floor,phone,is_bookable,sort_order,description,visiting_notes,created_at) values ('00000000-0000-4000-8000-000000000023','Ιατρείο Πόνου','iatreio-ponou','surgical',null,null,false,23,'Το Ιατρείο Πόνου ανακουφίζει τους ασθενείς από τον οξύ ή χρόνιο πόνο και από το άγχος που προκαλεί ένα χρόνιο ή απειλητικό για τη ζωή νόσημα. Στόχος είναι η διαφύλαξη και η βελτιστοποίηση της ποιότητας ζωής των ασθενών και των φροντιστών τους.',null,'2026-12-07T00:00:00.000Z') on conflict (slug) do update set name=excluded.name,description=excluded.description,phone=excluded.phone;
insert into nnk_demo.departments (id,name,slug,sector,location_floor,phone,is_bookable,sort_order,description,visiting_notes,created_at) values ('00000000-0000-4000-8000-000000000024','Φυσικοθεραπευτήριο','fysikotherapeftirio','outpatient',null,'28210 82537',false,24,'Θεραπεία και προγράμματα αποκατάστασης για εξωτερικούς και νοσηλευόμενους ασθενείς, κατόπιν παραπομπής ιατρού.',null,'2026-12-07T00:00:00.000Z') on conflict (slug) do update set name=excluded.name,description=excluded.description,phone=excluded.phone;
insert into nnk_demo.departments (id,name,slug,sector,location_floor,phone,is_bookable,sort_order,description,visiting_notes,created_at) values ('00000000-0000-4000-8000-000000000025','Κεντρική Αποστείρωση','aposteirosi','surgical',null,'28210 82756',false,25,'Το τμήμα Κεντρικής Αποστείρωσης του Ναυτικού Νοσοκομείου Κρήτης (ΝΝΚ) υπάγεται στη Διεύθυνση Νοσηλευτικής Υπηρεσίας και καλύπτει τις ανάγκες αποστείρωσης όλων των επιμέρους τμημάτων του νοσηλευτικού ιδρύματος (Χειρουργείο, Αναισθησιολογικό, Τμήμα Επειγόντων Περιστατικών και Εξωτερικά Ιατρεία).',null,'2026-12-07T00:00:00.000Z') on conflict (slug) do update set name=excluded.name,description=excluded.description,phone=excluded.phone;
notify pgrst, 'reload schema';
commit;
