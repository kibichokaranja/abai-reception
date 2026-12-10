export function PoweredByFooter() {
  // Entire footer is non-interactive so it never steals clicks from dashboard
  // actions (Edit / Delete / Approve) that sit near the bottom-right.
  return (
    <footer className="pointer-events-none fixed bottom-0 right-0 z-10 p-3 sm:p-4">
      <p className="rounded-lg bg-abai-navy/90 px-3 py-2 text-sm font-semibold tracking-wide text-white shadow-md sm:text-base">
        Powered by Orbit
        <span className="text-[#ff4fa3]">X</span>
        Solutions
      </p>
    </footer>
  );
}
