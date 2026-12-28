/** Without JavaScript nothing turns over, so show it all. */
export function CrosswordNoscript() {
  return (
    <noscript>
      <style>{".tiles-real { opacity: 1 !important; pointer-events: auto !important } .paper-player iframe { opacity: 1 !important } .xw .square-face { visibility: visible !important }"}</style>
    </noscript>
  );
}
