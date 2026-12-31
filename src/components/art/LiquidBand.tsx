import { useEffect, useRef, useState } from "react";
import { LiquidMetal } from "@paper-design/shaders-react";

/**
 * LiquidBand — a contained iridescent liquid-metal surface.
 *
 * Paper Design's liquid-metal WebGL shader (@paper-design/shaders-react,
 * Apache License 2.0 — see docs/THIRD_PARTY_LICENSES.md), tuned to the
 * identity palette: silver-cyan tint over near-black with chromatic
 * shift (the spectral split that reads as iridescent chrome). It is a
 * thin surface band — never a full-bleed background — so the GLB mark
 * remains the only 3D object on the site.
 *
 * Perf/posture: mounts only while on screen (IntersectionObserver),
 * pixel ratio capped at 1 with a modest pixel budget, and renders a
 * static gradient for reduced-motion users / no-WebGL.
 */
export default function LiquidBand({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => setVisible(e.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className={className}
      style={{
        background:
          "linear-gradient(100deg, #0a0f16 0%, rgb(var(--pk-bolt) / 0.35) 34%, rgb(var(--pk-electric) / 0.5) 52%, #9fd8e8 68%, #050505 100%)",
      }}
    >
      {visible && !reduced && (
        <LiquidMetal
          style={{ width: "100%", height: "100%", display: "block" }}
          colorBack="#050505"
          colorTint="#8fd4e8"
          shape="none"
          scale={1.15}
          speed={0.32}
          repetition={1.1}
          shiftRed={0.55}
          shiftBlue={0.85}
          contour={0.5}
          softness={0.35}
          distortion={0.12}
          angle={78}
          minPixelRatio={1}
          maxPixelCount={320_000}
        />
      )}
    </div>
  );
}
