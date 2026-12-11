import { useState } from "react";

/** Slim strip shown only in static demo builds, with a way back to the seed data. */
export function DemoBanner() {
  const [busy, setBusy] = useState(false);
  const reset = async () => {
    setBusy(true);
    const { resetDemoData } = await import("./backend");
    resetDemoData();
    window.location.reload();
  };
  return (
    <div className="flex items-center justify-center gap-3 bg-emerald px-4 py-1.5 text-[12px] text-canvas" data-testid="demo-banner">
      <span>Live demo · your changes stay in this browser</span>
      <button onClick={reset} disabled={busy} className="min-h-7 rounded-full border border-canvas/40 px-2.5 font-semibold" data-testid="button-reset-demo">
        Reset demo
      </button>
    </div>
  );
}
