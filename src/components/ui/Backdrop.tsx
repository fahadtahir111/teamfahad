/**
 * Ambient page backdrop.
 *
 * A soft, slow colour field behind the content. This replaces the rotating
 * conic-gradient borders and stacked blur layers the pages used to carry:
 * those read as generic template decoration and cost a lot of paint. One
 * fixed, static layer gives the page depth for almost nothing.
 */
export interface BackdropProps {
  /** Hex to tint the field, usually the active flavour. */
  tint?: string;
}

export function Backdrop({ tint = "#FF4A12" }: BackdropProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute -top-1/4 left-1/2 h-[70vh] w-[110vw] -translate-x-1/2 opacity-[0.18] blur-[120px]"
        style={{ background: `radial-gradient(50% 50% at 50% 50%, ${tint}, transparent 70%)` }}
      />
      <div
        className="absolute bottom-0 right-0 h-[55vh] w-[60vw] opacity-[0.10] blur-[120px]"
        style={{ background: "radial-gradient(50% 50% at 50% 50%, #98FFED, transparent 70%)" }}
      />
      {/* Fine grain stops the large flat gradients from banding. */}
      <div className="grain absolute inset-0" />
    </div>
  );
}

export default Backdrop;
