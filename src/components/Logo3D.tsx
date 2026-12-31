import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { hasWebGL } from "../lib/webgl";
import PicksawLogoRig from "./logo/PicksawLogoRig";

/**
 * Logo3D — the Picksaw master logo as a physical art object.
 *
 * Shell around <PicksawLogoRig> (src/components/logo/): this file owns
 * the DOM contract — sizing, the SVG loading/no-WebGL fallback,
 * offscreen pause, and the interaction flare signal — while the rig
 * renders the original GLB (public/PICKSAW_MASTER.glb) with its
 * independent-part assembly choreography under fixed iridescent-chrome
 * studio lighting. The master's geometry and materials are never
 * altered (see GLB_ASSET.md).
 *
 * Loading: on capable browsers the canvas mounts at idle (requestIdle
 * with a 1.5s fallback) so the 66 MB master never competes with first
 * paint; the flat glyph carries the mark until the rig is ready, and
 * forever if the load fails.
 *
 * Perf tiers: small instances (header) use the static SVG glyph on
 * coarse pointers; pass `forceCanvas` for hero-scale moments where
 * the real master must render even on touch devices.
 *
 * size prop scales the container; the canvas renders on demand when
 * offscreen and stops entirely for reduced-motion users (single frame).
 */

/** Swallow GLB load/parse errors: the SVG glyph behind the canvas stays
 *  up and the page carries on (a logo must never take the site down). */
class LogoModelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Fallback P glyph when WebGL is unavailable — the brand never breaks.
 *  Electric-cyan stroke (fixed identity accent). */
function LogoFallback({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
      style={{ color: "rgb(var(--accent))" }}
    >
      <path
        d="M20 54V12h14c8 0 13 5.5 13 13s-5 13-13 13H20"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: "drop-shadow(0 0 8px rgb(var(--accent) / 0.6))" }}
      />
    </svg>
  );
}

interface Logo3DProps {
  size?: number;
  className?: string;
  /** Fill the parent container instead of using a fixed size. */
  fill?: boolean;
  /** Render the real GLB canvas even on coarse pointers (hero scale). */
  forceCanvas?: boolean;
}

export default function Logo3D({ size = 64, className, fill = false, forceCanvas = false }: Logo3DProps) {
  // interaction flare — raised on hover/tap, decayed by the rig
  const flareRef = useRef(0);
  const raiseFlare = useCallback(() => {
    flareRef.current = Math.min(1.4, flareRef.current + 1);
  }, []);
  // flips once the master GLB is in (env lit + ready to draw); until
  // then the SVG glyph underneath carries the brand mark
  const [logoReady, setLogoReady] = useState(false);
  const handleLogoReady = useCallback(() => setLogoReady(true), []);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  // Idle-deferred mount: the 66 MB master streams in after first paint
  // (reduced-motion mounts immediately — one demand frame, no anim).
  const [mounted, setMounted] = useState(reduced);

  useEffect(() => {
    if (mounted) return;
    let idleId: number | undefined;
    const ric = (window as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
      .requestIdleCallback;
    if (ric) {
      idleId = ric.call(window, () => setMounted(true), { timeout: 2000 });
    }
    const timer = window.setTimeout(() => setMounted(true), 1500);
    return () => {
      window.clearTimeout(timer);
      const cic = (window as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
      if (idleId !== undefined && cic) cic.call(window, idleId);
    };
  }, [mounted]);

  // pause rendering when offscreen
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Perf: on phones a small header logo doesn't need a 3rd WebGL
  // context at 60 fps — it gets the static electric glyph instead.
  // Hero-scale instances pass forceCanvas and always get the master.
  const coarse =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;

  if (!hasWebGL() || (coarse && !forceCanvas)) {
    return (
      <div
        className={`flex items-center justify-center ${className ?? ""}`}
        style={fill ? { width: "100%", height: "100%" } : { width: size, height: size }}
        role="img"
        aria-label="Picksaw logo"
      >
        <LogoFallback size={Math.round((fill ? 200 : size) * 0.7)} />
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={`relative ${className ?? ""}`}
      style={fill ? { width: "100%", height: "100%" } : { width: size, height: size }}
      onPointerEnter={raiseFlare}
      onClick={raiseFlare}
      role="img"
      aria-label="Picksaw logo"
    >
      {/* loading/error glyph — visible until the master GLB draws,
          and forever if the load fails (boundary above the canvas) */}
      {!logoReady && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <LogoFallback size={Math.round((fill ? 200 : size) * 0.7)} />
        </div>
      )}
      {mounted && (
        <Canvas
          // retina-sharp edges at negligible cost for a small canvas
          dpr={[1, 2]}
          frameloop={reduced ? "demand" : visible ? "always" : "never"}
          camera={{ position: [0, 0, 4.6], fov: 38 }}
          // Perf: a small canvas doesn't need MSAA; it was the only
          // remaining always-on GPU cost on desktop.
          gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
          style={{ background: "transparent" }}
        >
          <Suspense fallback={null}>
            <LogoModelBoundary>
              <PicksawLogoRig flareRef={flareRef} onReady={handleLogoReady} reduced={reduced} />
            </LogoModelBoundary>
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
