import type { DesignId } from "@/lib/design";

/** An aperture leads to Kadraj (close-up), a folded map leads to Atlas (from above). */
export function LensIcon({ to }: { to: DesignId }) {
  return (
    <svg className="lens-icon" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {to === "obsidian" ? (
        <><circle cx="12" cy="12" r="9.5" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M8.5 6 14.4 2.8" transform={`rotate(${a} 12 12)`} />)}<path d="M8.5 6h7l3.5 6-3.5 6h-7L5 12Z" /></>
      ) : (
        <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20ZM9 4v13.5M15 6.5V20" />
      )}
    </svg>
  );
}
