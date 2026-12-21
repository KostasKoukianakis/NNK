"""Build the hospital IT handover documents without credentials or demo data."""

from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.opc.constants import RELATIONSHIP_TYPE as RT

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs/handover/NNK-IT"


def p(text):
    return ("paragraph", text)


def h(text):
    return ("heading", text)


def bullets(*items):
    return ("bullets", items)


def table(headers, rows, widths=None):
    return ("table", (headers, rows, widths))


TECHNICAL = [
 p("Η νέα έκδοση λειτουργεί τοπικά με Next.js και Strapi. Το δημόσιο demo στο Vercel χρησιμοποιεί ακόμη το προηγούμενο σύστημα. Για τη μετάβαση χρειάζονται μόνιμη φιλοξενία του CMS, εγκεκριμένα ονόματα χώρου και χωριστό περιβάλλον δοκιμών."),
 h("1. Διαχείριση περιεχομένου και υποβολών"),
 table(["Περιοχή", "Λειτουργίες στο Strapi"], [
  ["Σελίδες", "Οι 66 σελίδες οργανώνονται σε δέντρο με βάση το μενού του ιστοτόπου. Ο συντάκτης βλέπει κείμενα και εικόνες με τη σειρά της σελίδας και επεξεργάζεται ελληνικά, αγγλικά, βίντεο, συνδέσμους και στοιχεία SEO."],
  ["Κλινικές", "Οι 21 δημοσιευμένες κλινικές και υπηρεσίες συνδέονται με τις σελίδες τους. Η δημοσίευση ενημερώνει και τον κατάλογο με τον τομέα, το τηλέφωνο, τον όροφο, την περιγραφή, τις οδηγίες επίσκεψης και τη φωτογραφία."],
  ["Νέα και δημοσιεύσεις", "Δίγλωσσα άρθρα με κατηγορία, εικόνα εξωφύλλου, ημερομηνία και επιλογή προβολής. Υποστηρίζονται πρόχειρα και δημοσίευση."],
  ["Ρυθμίσεις ιστοσελίδας", "Στοιχεία επικοινωνίας, σύνδεσμοι μενού και υποσέλιδου, παραπομπή στο εξωτερικό σύστημα ραντεβού."],
  ["Απαντήσεις φορμών", "Επικοινωνία, παράπονα, ευχαριστίες και ερωτηματολόγια εσωτερικών ασθενών, εξωτερικών ασθενών και αιμοδοτών. Οι εξουσιοδοτημένοι υπάλληλοι αλλάζουν μόνο κατάσταση και εσωτερικές σημειώσεις."],
  ["Διαχείριση email", "Κοινές ρυθμίσεις και έξι κανόνες ανά φόρμα. Οι ειδοποιήσεις παραμένουν απενεργοποιημένες μέχρι να εγκριθούν ο αποστολέας και η υπηρεσία SMTP."]
 ], [1.5,5.0]),
 p("Η δομή των ειδικών σελίδων και οι ερωτήσεις των φορμών ορίζονται στον κώδικα. Οι συντάκτες μπορούν να προσθέτουν ενημερωτικές σελίδες κάτω από /p/. Η αλλαγή γονέα στο CMS δεν αναδιαμορφώνει αυτόματα το δημόσιο μενού."),
 ('heading', '2. Αρχιτεκτονική'),
 ('table',
  (['Στοιχείο', 'Χρήση'],
   [['Next.js 16.4.6',
     'Δημόσια ιστοσελίδα με React 19.2.8. Μπορεί να παραμείνει στο Vercel. Ελέγχει τις εισόδους φορμών και '
     'επικοινωνεί με το CMS από τον server.'],
    ['Strapi 5.67.0',
     'Ξεχωριστή εφαρμογή Node.js 24 με native admin και δικό της σύνολο εξαρτήσεων React 18. Χρειάζεται '
     'μόνιμη υπηρεσία.'],
    ['PostgreSQL 17',
     'Αποκλειστική βάση ΝΝΚ για περιεχόμενο, λογαριασμούς CMS, υποβολές, counters προστασίας και κατάσταση '
     'ειδοποιήσεων.'],
    ['Αρχεία',
     'Μόνιμος χώρος uploads. Οι νέες εικόνες μετατρέπονται σε WebP και παράγονται μεγέθη 480/960/1600. Τα '
     'βίντεο εξυπηρετούνται με υποστήριξη byte ranges.'],
    ['Εξωτερικός πάροχος',
     'Οι λογαριασμοί ασθενών, η εγγραφή και τα ραντεβού παραμένουν στο επίσημο σύστημα κρατήσεων.']],
   [1.5, 5.0])),
 ('paragraph',
  'Ο διακομιστής Next.js επικοινωνεί με το Strapi μέσω HTTPS. Το Strapi εκτελείται ως μόνιμη υπηρεσία και έχει πρόσβαση στη βάση και στα αρχεία. Η βάση παραμένει σε ιδιωτικό δίκτυο.'),
 ('heading', '3. Πρόσβαση και δεδομένα'),
 ('bullets',
  ('Ο επισκέπτης διαβάζει μόνο δημοσιευμένο περιεχόμενο. Τα δημόσια API επιστρέφουν επιλεγμένα πεδία και δεν '
   'διαθέτουν γενικές διαδρομές CRUD για τις υποβολές.',
   'Ο NNK Content editor διαχειρίζεται δημόσιο περιεχόμενο και πολυμέσα. Ο NNK Email manager ρυθμίζει ειδοποιήσεις. Ακόμη και με τους δύο ρόλους μαζί, ο χρήστης δεν διαβάζει υποβολές.',
   'Ο NNK Form reviewer διαβάζει υποβολές και ενημερώνει την πορεία τους. Η πρόσβαση χορηγείται χωριστά από τον διαχειριστή σε ονομαστικούς λογαριασμούς.',
   'Οι φόρμες ελέγχονται με Zod, ALTCHA, όρια μεγέθους και προέλευσης, μόνιμους counters και μία χρήση '
   'αποδεικτικού. Το ίδιο αναγνωριστικό υποβολής δεν δημιουργεί διπλότυπα, ακόμη και με ταυτόχρονα αιτήματα.',
   'Σε λειτουργία Strapi, οι παλιές διαδρομές dashboard/λογαριασμών ανακατευθύνονται στο CMS και τα παλιά '
   'API ραντεβού/αποτελεσμάτων επιστρέφουν 410. Η παλιά προνομιακή πρόσβαση Supabase απενεργοποιείται.',
   'Η διαγραφή και η διάρκεια διατήρησης υποβολών χρειάζονται πολιτική του νοσοκομείου και εξουσιοδοτημένη '
   'διαδικασία βάσης. Δεν τεκμαίρεται εγκατάσταση enterprise audit logs, SSO ή MFA.')),
 ('heading', '4. Απαιτήσεις υποδομής και ρυθμίσεων'),
 ('paragraph',
  'Προτείνεται Linux με Docker, Node.js 24 LTS, PostgreSQL 17, μόνιμο αποθηκευτικό χώρο, HTTPS και ασφαλή φύλαξη κλειδιών. Ενδεικτικά, για το CMS και τη βάση προτείνονται 2 vCPU, 4 GB RAM και 30 GB SSD. Για τη δημιουργία του πακέτου εφαρμογής προτείνονται 8 GB RAM σε χωριστό περιβάλλον. Η τελική διαστασιολόγηση απαιτεί μέτρηση φόρτου και όγκου πολυμέσων.'),
 ('paragraph',
  'Ο proxy δεν εκθέτει τη βάση στο διαδίκτυο και αντικαθιστά client-supplied forwarded headers με αξιόπιστη '
  'διεύθυνση επισκέπτη. Αντίγραφα βάσης και uploads λαμβάνονται μαζί. Η συχνότητα, η διατήρηση, ο χρόνος '
  'ανάκτησης και η δοκιμή επαναφοράς συμφωνούνται με το ΙΤ.'),
 ('table',
  (['Πλευρά', 'Απαραίτητες ρυθμίσεις'],
   [['Frontend',
     'NNK_BACKEND=strapi, STRAPI_URL, STRAPI_ADMIN_URL, NNK_STRAPI_INTEGRATION_SECRET, NNK_ANTIBOT_SECRET '
     'και NNK_SITE_URL. Τα μυστικά δεν είναι NEXT_PUBLIC μεταβλητές.'],
    ['CMS',
     'CMS_PUBLIC_URL, σύνδεση βάσης, APP_KEYS, μυστικά admin/API/transfer/encryption και '
     'NNK_INTEGRATION_SECRET. Το integration secret αντιστοιχεί στο server-only κλειδί του frontend.'],
    ['Email',
     'SMTP_HOST/PORT/SECURE/USER/PASSWORD και EMAIL_FROM μόνο στον server. Απαιτούνται και '
     'EMAIL_DELIVERY_ENABLED=true και ενεργή ρύθμιση CMS.']],
   [1.3, 5.2])),
 ('heading', '5. Ειδοποιήσεις και λειτουργία'),
 ('paragraph',
  'Η υποβολή αποθηκεύεται πριν από την ειδοποίηση. Κάθε φόρμα δέχεται έως 20 παραλήπτες, θέμα, πρότυπο και διεύθυνση απάντησης. Τα κενά πεδία χρησιμοποιούν τις κοινές τιμές. Μια φόρμα μπορεί να εξαιρεθεί από την αποστολή.'),
 p('Το πρότυπο μπορεί να περιλαμβάνει σύνδεσμο προς το προστατευμένο CMS. Το σύστημα δεν εισάγει απαντήσεις στο email. Η ουρά σταματά μετά από πέντε αποτυχημένες προσπάθειες. Σε διακοπή μετά την αποδοχή από το SMTP μπορεί να σταλεί δεύτερη ειδοποίηση. Οι υποβολές της περιόδου απενεργοποίησης δεν αποστέλλονται αναδρομικά.'),
 ('heading', '6. Μετάβαση και εκκρεμότητες'),
 ('bullets',
  ('Το ΙΤ ορίζει υπεύθυνο υποδομής, ονόματα DNS για ιστότοπο και CMS, πιστοποιητικά TLS και τρόπο πρόσβασης των διαχειριστών. Η ομάδα ανάπτυξης εγκαθιστά ξεχωριστό περιβάλλον δοκιμών με συνθετικά δεδομένα.',
   'Το Νοσοκομείο εγκρίνει υπευθύνους ανά ρόλο, παραλήπτες ανά φόρμα, αποστολέα, πολιτική διατήρησης και διαγραφής, συχνότητα αντιγράφων και στόχο επαναφοράς. Τα διαπιστευτήρια παραδίδονται μέσω ασφαλούς καναλιού.',
   'Πριν από την παραγωγή απαιτούνται δοκιμή επαναφοράς βάσης και αρχείων, έλεγχος φόρτου, δοκιμαστική παράδοση SMTP και ανεξάρτητο pentest. Η ομάδα αξιολογεί τα ευρήματα εξαρτήσεων και τεκμηριώνει διορθώσεις και επανέλεγχο.',
   'Κατά τη μετάβαση η ομάδα ανάπτυξης επαληθεύει τις ανακοινώσεις και μεταφέρει ιδιωτικά τυχόν εκκρεμείς υποβολές. Πριν από την αλλαγή κρατά αντίγραφο και συμφωνεί με το ΙΤ σχέδιο επιστροφής στην προηγούμενη έκδοση.')),
 ('links',
  [('Δημόσιο demo', 'https://nnk-demo.vercel.app/'),
   ('Εξωτερικό σύστημα ασθενών', 'https://ekelynnk.opsyed.army.gr/'),
   ('Τεκμηρίωση Strapi', 'https://docs.strapi.io/')])]

PENTEST = [('paragraph',
  'Η ομάδα ελέγχου χρειάζεται απομονωμένο περιβάλλον της νέας αρχιτεκτονικής Next.js και Strapi, με '
  'αποκλειστική βάση και συνθετικά δεδομένα. Το παρόν αποτελεί παράδοση πεδίου και απαιτήσεων, όχι έκθεση '
  'ολοκληρωμένου pentest ή πιστοποίηση ασφάλειας.'),
 ('heading', '1. Περιβάλλον και εξουσιοδότηση'),
 ('paragraph',
  'Το δημόσιο demo εξακολουθεί να λειτουργεί με το παλιό backend. Δεν αποτελεί απόδειξη της εγκατάστασης '
  'Strapi. Πριν από ενεργό έλεγχο συμφωνούνται οι ακριβείς διευθύνσεις frontend/CMS, η έκδοση, ο υπεύθυνος '
  'διακοπής, το χρονικό παράθυρο και η επιτρεπόμενη ένταση. Το αντίγραφο δοκιμών δεν περιέχει πραγματικές '
  'υποβολές ή λογαριασμούς ασθενών.'),
 ('heading', '2. Προτεινόμενο πεδίο'),
 ('table',
  (['Περιοχή', 'Λειτουργίες'],
   [['Frontend', 'Δημόσιες σελίδες, ελληνικά/αγγλικά, δυναμικές ανακοινώσεις, νέες CMS σελίδες και media.'],
    ['Φόρμες', 'POST /api/contact, POST /api/feedback, GET /api/challenge και POST /api/preferences.'],
    ['Δημόσιο CMS API',
     'GET /api/website/content, /api/website/articles και /api/website/directory, μόνο για δημοσιευμένα '
     'επιλεγμένα πεδία.'],
    ['Ιδιωτική διασύνδεση',
     'POST /api/website/private/submission, /attempt και /captcha, με server-to-server ταυτοποίηση.'],
    ['Native admin', 'Σύνδεση, συνεδρία, λογαριασμοί, RBAC, Content Manager και Media Library του Strapi.'],
    ['Παλαιές διευθύνσεις',
     'Redirects /admin, /login, /account, /auth και απενεργοποιημένα API ραντεβού/αποτελεσμάτων στη '
     'λειτουργία Strapi.']],
   [1.55, 4.95])),
 ('heading', '3. Ρόλοι και αναμενόμενα αποτελέσματα'),
 ('bullets',
  ('Ο επισκέπτης βλέπει δημοσιευμένο περιεχόμενο και υποβάλλει φόρμες.',
   'Ο NNK Content editor επεξεργάζεται περιεχόμενο και πολυμέσα.',
   'Ο NNK Email manager αλλάζει τους παραλήπτες και τα πρότυπα των έξι φορμών. Ο συνδυασμός του με τον ρόλο συντάκτη δεν επιτρέπει ανάγνωση απαντήσεων.',
   'Ο NNK Form reviewer βλέπει απαντήσεις και αλλάζει μόνο κατάσταση και σημειώσεις. Ο Super Admin διαχειρίζεται ρόλους και λογαριασμούς.')),
 ('heading', '4. Έλεγχοι εφαρμογής'),
 ('table',
  (['Αντικείμενο', 'Αναμενόμενη συμπεριφορά'],
   [['Δημοσίευση',
     'Το δημόσιο API εμφανίζει μόνο δημοσιευμένες εκδόσεις. Τα πρόχειρα κλινικής δεν αλλάζουν τον κατάλογο. Οι μελλοντικές ανακοινώσεις παραμένουν κρυφές.'],
    ['Δικαιώματα',
     'Το native admin εφαρμόζει διαχωρισμό ρόλων. Η μυστική διασύνδεση δεν αντικαθιστά τους ελέγχους '
     'περιεχομένου και δεν δέχεται ανώνυμα writes.'],
    ['Παραλαβή',
     'Έγκυρες και οριοθετημένες είσοδοι, επιτρεπόμενες τιμές, σωστή προέλευση, λήξη και μία χρήση CAPTCHA. '
     'Διπλές ή ταυτόχρονες υποβολές δεν δημιουργούν διπλότυπα.'],
    ['Απαντήσεις',
     'Οι αρχικές απαντήσεις δεν αλλάζουν μέσω Content Manager ή document API. Η αποτυχία αποθήκευσης δεν '
     'εμφανίζει επιτυχία στον επισκέπτη.'],
    ['Media',
     'Επικυρωμένα uploads, μετατροπή raster σε WebP, περιορισμένος proxy αρχείων, ασφαλής προβολή Markdown '
     'χωρίς εκτέλεση HTML. Τα uploads θεωρούνται δημόσια, όχι χώρος φακέλων ασθενών.'],
    ['Email',
     'Αποθήκευση πριν από αποστολή, ελάχιστη ειδοποίηση χωρίς απαντήσεις, κατάσταση αποτυχίας, καθυστέρηση '
     'επανάληψης και όριο προσπαθειών.'],
    ['Συνεδρίες/υποδομή',
     'TLS, cookie/session ρυθμίσεις, logout, ασφαλή redirects, HTTP headers, private no-store, περιορισμένη '
     'βάση και διαχείριση μυστικών στο τελικό περιβάλλον.']],
   [1.5, 5.0])),
 ('heading', '5. Υφιστάμενη επαλήθευση και όρια'),
 ('paragraph',
  'Στο τοπικό περιβάλλον επαληθεύτηκαν οι 21 αντιστοιχίσεις κλινικών, η εμφάνιση των έξι κανόνων email και η πρόσβαση συντάκτη με πρόσθετο ρόλο email. Το CMS επέτρεψε ανάγνωση ρυθμίσεων (HTTP 200) και απέρριψε την πρόσβαση στις υποβολές (HTTP 403). Η αποστολή παραμένει κλειστή.'),
 p('Προηγούμενοι λειτουργικοί έλεγχοι κάλυψαν δημοσίευση, αρχεία WebP, έξι φόρμες, διατήρηση απαντήσεων και προσομοίωση επιτυχίας και αποτυχίας SMTP. Εκκρεμούν επαλήθευση στο τελικό περιβάλλον, πραγματική δοκιμή SMTP και ανεξάρτητο pentest.'),
 p('Η καταγραφή npm audit του CMS στις 21/12/2026 αναφέρει 13 ευρήματα υψηλής και 15 μέτριας σοβαρότητας. Πρόκειται για αναφορά εξαρτήσεων. Απαιτούνται νέα καταγραφή στην έκδοση προς έλεγχο, αξιολόγηση της επίπτωσης και τεκμηρίωση της αντιμετώπισης.'),
 ('heading', '6. Εξωτερικά συστήματα και παράδοση'),
 ('paragraph',
  'Εξαιρούνται οι υπηρεσίες τρίτων, όπως ραντεβού, Google Maps, SMTP και πλατφόρμες φιλοξενίας, εκτός αν δοθεί χωριστή γραπτή άδεια. Ο έλεγχος καλύπτει τους '
  'συνδέσμους και ρυθμίσεις ενσωμάτωσης. Δεν χρησιμοποιούνται πραγματικά ιατρικά δεδομένα ή καταστροφικές '
  'δοκιμές στο δημόσιο demo.'),
 ('paragraph',
  'Για κάθε εύρημα ζητούνται επηρεαζόμενη λειτουργία/έκδοση, προϋποθέσεις, αναμενόμενο και πραγματικό '
  'αποτέλεσμα, τεκμήρια με συνθετικά ή καλυμμένα δεδομένα, σοβαρότητα και προτεινόμενη αποκατάσταση. Μετά '
  'τις διορθώσεις ακολουθεί επανέλεγχος, αφαίρεση δοκιμαστικών προσβάσεων και σαφής απόφαση αποδοχής από το '
  'νοσοκομείο.'),
 ('links',
  [('OWASP ASVS', 'https://owasp.org/www-project-application-security-verification-standard/'),
   ('OWASP WSTG', 'https://owasp.org/www-project-web-security-testing-guide/')])]


def style_font(style, size=12, bold=False):
    style.font.name = "Times New Roman"
    style.font.size = Pt(size)
    style.font.bold = bold
    style.font.color.rgb = RGBColor(0, 0, 0)
    rpr = style.element.get_or_add_rPr()
    fonts = rpr.find(qn("w:rFonts"))
    if fonts is None:
        fonts = OxmlElement("w:rFonts")
        rpr.insert(0, fonts)
    for key in list(fonts.attrib):
        if "Theme" in key:
            del fonts.attrib[key]
    for key in ("ascii", "hAnsi", "eastAsia", "cs"):
        fonts.set(qn("w:" + key), "Times New Roman")


def add_link(paragraph, label, url):
    link = OxmlElement("w:hyperlink")
    link.set(qn("r:id"), paragraph.part.relate_to(url, RT.HYPERLINK, is_external=True))
    run = OxmlElement("w:r")
    props = OxmlElement("w:rPr")
    font = OxmlElement("w:rFonts")
    font.set(qn("w:ascii"), "Times New Roman")
    font.set(qn("w:hAnsi"), "Times New Roman")
    props.append(font)
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "174A7E")
    props.append(color)
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    props.append(underline)
    run.append(props)
    text = OxmlElement("w:t")
    text.text = label
    run.append(text)
    link.append(run)
    paragraph._p.append(link)


def add_table(doc, payload):
    headers, rows, widths = payload
    t = doc.add_table(rows=1, cols=len(headers))
    t.autofit = False
    widths = widths or [6.5 / len(headers)] * len(headers)
    for col, width in zip(t.columns, widths):
        col.width = Inches(width)
    for cell, label, width in zip(t.rows[0].cells, headers, widths):
        cell.width = Inches(width)
        cell.text = label
        for run in cell.paragraphs[0].runs:
            run.bold = True
        shd = OxmlElement("w:shd")
        shd.set(qn("w:fill"), "EEEEEE")
        cell._tc.get_or_add_tcPr().append(shd)
    repeat = OxmlElement("w:tblHeader")
    t.rows[0]._tr.get_or_add_trPr().append(repeat)
    for row in rows:
        for cell, text, width in zip(t.add_row().cells, row, widths):
            cell.width = Inches(width)
            cell.text = text
    props = t._tbl.tblPr
    borders = OxmlElement("w:tblBorders")
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        e = OxmlElement("w:" + edge)
        for k, v in (("val", "single"), ("sz", "4"), ("color", "D9D9D9")):
            e.set(qn("w:" + k), v)
        borders.append(e)
    props.append(borders)
    for row in t.rows:
        for cell in row.cells:
            margin = OxmlElement("w:tcMar")
            for edge in ("top", "bottom", "left", "right"):
                e = OxmlElement("w:" + edge)
                e.set(qn("w:w"), "90")
                e.set(qn("w:type"), "dxa")
                margin.append(e)
            cell._tc.get_or_add_tcPr().append(margin)
            for para in cell.paragraphs:
                para.paragraph_format.space_after = Pt(3)
                para.paragraph_format.keep_with_next = False
    for cell in t.rows[0].cells:
        for para in cell.paragraphs:
            para.paragraph_format.keep_with_next = True
    for row in t.rows[1:]:
        row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
    if headers[0] == "Επιλογή":
        t.rows[-1]._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
    doc.add_paragraph().paragraph_format.space_after = Pt(0)


def build(filename, title, subtitle, blocks):
    doc = Document()
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = section.bottom_margin = Inches(1)
    section.left_margin = section.right_margin = Inches(1)
    for name in ("Normal", "Title", "Subtitle", "Heading 1", "Heading 2", "List Bullet", "Header", "Footer"):
        style_font(doc.styles[name], 12)
    normal = doc.styles["Normal"].paragraph_format
    normal.line_spacing = 1.1
    normal.space_before = Pt(0)
    normal.space_after = Pt(6)
    style_font(doc.styles["Title"], 18, True)
    style_font(doc.styles["Heading 1"], 15, True)
    style_font(doc.styles["Heading 2"], 13, True)
    for name in ("Heading 1", "Heading 2"):
        fmt = doc.styles[name].paragraph_format
        fmt.space_before = Pt(12)
        fmt.space_after = Pt(6)
        fmt.keep_with_next = True
        fmt.keep_together = True
    for border in doc.styles["Title"].element.xpath("./w:pPr/w:pBdr/w:bottom"):
        border.set(qn("w:val"), "nil")
    style_font(doc.styles["Header"], 10)
    style_font(doc.styles["Footer"], 10)
    section.header.paragraphs[0].text = "Ναυτικό Νοσοκομείο Κρήτης"
    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.LEFT
    footer.add_run("ΝΝΚ - Τεχνική παράδοση")
    tab = OxmlElement("w:ptab")
    for k, v in (("alignment", "right"), ("relativeTo", "margin"), ("leader", "none")):
        tab.set(qn("w:" + k), v)
    footer.add_run()._r.append(tab)
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), "PAGE")
    footer._p.append(field)
    doc.add_paragraph(title, style="Title")
    doc.add_paragraph(subtitle, style="Subtitle")
    for kind, value in blocks:
        if kind == "paragraph":
            doc.add_paragraph(value)
        elif kind == "heading":
            heading = doc.add_heading(value, level=1)
            if value.startswith(("2. Αρχιτεκτονική", "4. Απαιτήσεις", "6. Μετάβαση", "3. Ρόλοι", "5. Υφιστάμενη")):
                heading.paragraph_format.page_break_before = True
        elif kind == "bullets":
            for text in value:
                doc.add_paragraph(text, style="List Bullet")
        elif kind == "table":
            add_table(doc, value)
        elif kind == "links":
            para = doc.add_paragraph()
            for index, (label, url) in enumerate(value):
                if index:
                    para.add_run("   •   ")
                add_link(para, label, url)
    doc.core_properties.author = "Ομάδα ανάπτυξης ιστοτόπου ΝΝΚ"
    doc.core_properties.title = title
    doc.core_properties.subject = subtitle
    doc.core_properties.comments = ""
    OUTPUT.mkdir(parents=True, exist_ok=True)
    path = OUTPUT / filename
    doc.save(path)
    print(path)


if __name__ == "__main__":
    build("NNK-Technical-Specifications.docx", "ΝΝΚ | Τεχνικές προδιαγραφές", "Απαιτήσεις φιλοξενίας, δεδομένων και λειτουργίας", TECHNICAL)
    build("NNK-Pentest-Handover.docx", "ΝΝΚ | Προετοιμασία pentest", "Προτεινόμενο πεδίο και παράδοση στην ομάδα ελέγχου", PENTEST)
