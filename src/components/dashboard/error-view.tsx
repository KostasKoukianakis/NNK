"use client";
export function DashboardError({ reset }: { reset: () => void }) {
  return <div className="rounded-lg border border-[#b7cce0] bg-white p-8 text-[#103f79]"><h2 className="text-3xl">Η καρτέλα δεν φορτώθηκε.</h2><p className="my-5">Δοκιμάστε ξανά σε λίγο. Αν το πρόβλημα συνεχίζεται, επικοινωνήστε με τη γραμματεία.</p><button type="button" className="dash-button" onClick={reset}>Δοκιμή ξανά</button></div>;
}
