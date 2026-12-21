import type { Metadata } from "next";
import Link from "next/link";
import { AccessRequestForm } from "@/components/auth/access-forms";
import { HOSPITAL } from "@/lib/constants";
import { formatPhoneHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Αίτημα πρόσβασης ασθενούς",
};

export default function RegisterPage() {
  return (
    <div>
      <h1 className="text-4xl">Πρώτη φορά στις ηλεκτρονικές υπηρεσίες;</h1>
      <p className="mt-3 max-w-prose">
        Ζητήστε πρόσβαση ακόμη κι αν δεν έχετε επισκεφθεί το ΝΝΚ. Η γραμματεία θα επικοινωνήσει μαζί σας για ταυτοποίηση και έλεγχο δικαιούχου. Μετά την έγκριση θα λάβετε προσωπικό σύνδεσμο στο email σας για να ορίσετε κωδικό και να κλείσετε ραντεβού.
      </p>
      <p className="my-5">Μπορείτε επίσης να καλέσετε τη γραμματεία στο <a className="underline" href={formatPhoneHref(HOSPITAL.phones.secretariat)}>{HOSPITAL.phones.secretariat}</a>. Μην καταχωρίζετε ΑΜΚΑ, ιατρικά στοιχεία ή έγγραφα εδώ.</p>
      {process.env.NNK_DEMO_MODE === "true" && <p className="mb-6 rounded bg-[#e7ecdf] p-3 text-sm">Επίδειξη με εικονικά στοιχεία και email @example.invalid. Η αυτόματη αποστολή email θα συνδεθεί με την υπηρεσία του νοσοκομείου.</p>}
      <AccessRequestForm demo={process.env.NNK_DEMO_MODE === "true"} />
      <Link className="mt-6 inline-block font-semibold underline-offset-4 hover:underline" href="/login">
        Επιστροφή στη σύνδεση
      </Link>
    </div>
  );
}
