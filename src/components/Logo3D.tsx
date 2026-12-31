import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { RoomEnvironment } from "three-stdlib";
import * as THREE from "three";
import { onLightning } from "../lib/stormEvents";
import { hasWebGL } from "../lib/webgl";
import { getStorm, setDevMode } from "../lib/stormStore";
import { registerPerfGl } from "../lib/perfProbe";
import { getTheme } from "../lib/themeStore";
import { THEMES, createLiveTheme, easeTheme, type ThemeParams } from "../lib/themes";

/**
 * Logo3D — the Picksaw master logo (public/PICKSAW_MASTER.glb) as a
 * floating metallic object.
 * • renders the ORIGINAL GLB directly — its three nodes (PICKSAW_RING,
 *   PICKSAW_STAR, PICKSAW_CHEVRON), geometry and authored PBR material
 *   are preserved untouched. No placeholder geometry, no material
 *   overrides; the master asset on disk is never modified at runtime.
 * • rotates 3–5° toward the cursor (never spins)
 * • metallic reflections from three colored lights + a procedural
 *   studio environment (RoomEnvironment via PMREM — generated locally,
 *   no HDR fetch, fully offline). Lights/env are scene lighting only;
 *   they never alter the asset's material.
 * • lightning strikes spike the cyan rim light
 * • gentle idle float
 * • 5 quick clicks → developer mode (hidden detail)
 *
 * size prop scales the container; the canvas renders on demand when
 * offscreen and stops entirely for reduced-motion users (single frame).
 *
 * While the 66 MB master streams in (or if loading fails), the flat
 * SVG glyph shows underneath — the brand mark is never blank.
 */

/** Original master asset in public/ — served verbatim, never converted. */
const MASTER_LOGO_URL = import.meta.env.BASE_URL + "PICKSAW_MASTER.glb";
/** Framing height in world units — matches the mark this replaced. */
const LOGO_HEIGHT = 2.1;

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

function MasterLogo({
  boltRef,
  onReady,
}: {
  boltRef: React.RefObject<number>;
  onReady: () => void;
}) {
  const { scene: master } = useGLTF(MASTER_LOGO_URL);
  const { gl, scene: canvasScene, invalidate } = useThree();
  const group = useRef<THREE.Group>(null);
  const flashLight = useRef<THREE.PointLight>(null);
  const accentLight = useRef<THREE.PointLight>(null);
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const backLight = useRef<THREE.PointLight>(null);
  const live = useRef<ThemeParams>(createLiveTheme(getTheme()));
  const accentC = useRef(new THREE.Color());
  const keyC = useRef(new THREE.Color());
  const deepC = useRef(new THREE.Color());

  // One clone per mount: header + hero can render the logo at the same
  // time (an Object3D can only live in one parent), while the clone
  // shares the master's geometry/materials — the cached master scene
  // itself is never transformed or mutated.
  const clone = useMemo(() => master.clone(), [master]);

  // Center + fit from the asset's own bounding box (measured, not
  // hard-coded): the GLB's origin sits at the mark's bottom edge.
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(master);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const scale = LOGO_HEIGHT / Math.max(size.x, size.y);
    return { center, scale };
  }, [master]);

  // Procedural studio reflections so the authored metallic PBR reads
  // as metal (a metal with no envmap is near-black under lights alone).
  // Scene lighting only — the material's maps/values stay as authored.
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(RoomEnvironment(), 0.04).texture;
    canvasScene.environment = env;
    onReady();
    invalidate(); // frameloop="demand" (reduced motion) still gets its frame
    return () => {
      canvasScene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, canvasScene, invalidate, onReady]);

  // pointer target (normalized -1..1), eased in useFrame
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;

    // ease toward cursor — max ~5° tilt, gentle
    current.current.x += (target.current.x - current.current.x) * Math.min(1, delta * 4);
    current.current.y += (target.current.y - current.current.y) * Math.min(1, delta * 4);
    g.rotation.y = current.current.x * 0.09; // ≈5°
    g.rotation.x = -current.current.y * 0.05; // ≈3°

    // idle float + slight stance
    g.position.y = Math.sin(t * 0.9) * 0.05;

    // Atmosphere retint applies to the LIGHTS only (cold cyan by
    // night, warm golds at dawn, burnt orange/rose at dusk) — the
    // master's authored material is never touched. The lightning
    // flash stays cyan.
    const tp = easeTheme(live.current, THEMES[getTheme()], Math.min(delta, 0.25));
    accentC.current.setRGB(
      tp.accent[0] / 255,
      tp.accent[1] / 255,
      tp.accent[2] / 255,
      THREE.SRGBColorSpace,
    );
    keyC.current.setRGB(
      tp.sunLight[0] / 255,
      tp.sunLight[1] / 255,
      tp.sunLight[2] / 255,
      THREE.SRGBColorSpace,
    );
    deepC.current.setRGB(
      tp.holoDeep[0] / 255,
      tp.holoDeep[1] / 255,
      tp.holoDeep[2] / 255,
      THREE.SRGBColorSpace,
    );
    if (accentLight.current) accentLight.current.color.copy(accentC.current);
    if (keyLight.current) keyLight.current.color.copy(keyC.current);
    if (backLight.current) backLight.current.color.copy(deepC.current);

    // lightning decay → rim-light flare over the mark
    boltRef.current = Math.max(0, boltRef.current - delta * 2.4);
    if (flashLight.current) {
      flashLight.current.intensity = 6 + boltRef.current * 60;
    }
  });

  return (
    <group ref={group}>
      {/* key + back lights live here so they can retint per weather */}
      <ambientLight intensity={0.35} />
      <directionalLight ref={keyLight} position={[-3, 4, 3]} intensity={1.5} color="#eaf6ff" />
      <pointLight ref={backLight} position={[-2, -2, -2]} intensity={10} color="#2a6cff" />

      {/* the master logo itself — original scene, original transforms,
          original Material.004; only the fit group around it centers
          and scales it into frame */}
      <group scale={fit.scale}>
        <group position={[-fit.center.x, -fit.center.y, -fit.center.z]}>
          <primitive object={clone} />
        </group>
      </group>

      {/* lightning flash light */}
      <pointLight ref={flashLight} position={[1.4, 0.6, 1.8]} intensity={6} color="#9fe8ff" distance={9} />

      {/* atmosphere accent rim light (theme-driven) */}
      <pointLight ref={accentLight} position={[3, -1, 2]} intensity={18} color="#4fd8ff" />
    </group>
  );
}

/** Fallback P glyph when WebGL is unavailable — the brand never breaks.
 *  Stroke uses the accent CSS var so it retints with the atmosphere. */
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
}

export default function Logo3D({ size = 64, className, fill = false }: Logo3DProps) {
  const boltRef = useRef(0);
  // flips once the master GLB is in (env lit + ready to draw); until
  // then the SVG glyph underneath carries the brand mark
  const [logoReady, setLogoReady] = useState(false);
  const handleLogoReady = useCallback(() => setLogoReady(true), []);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => onLightning((i) => (boltRef.current = Math.min(1.4, i + 0.4))), []);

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

  // dev mode — 5 clicks within 2s
  const clicks = useRef<number[]>([]);
  const handleClick = () => {
    const now = performance.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 2000), now];
    if (clicks.current.length >= 5) {
      clicks.current = [];
      setDevMode(!getStorm().devMode);
    }
  };

  // Perf: on phones the header logo is a 3rd WebGL context running an
  // 8-light scene at 60 fps for a 34-42px mark — invisible benefit.
  // Mobile gets the static electric SVG (same look, zero contexts).
  const coarse =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;

  if (!hasWebGL() || coarse) {
    return (
      <div
        className={`flex items-center justify-center ${className ?? ""}`}
        style={fill ? { width: "100%", height: "100%" } : { width: size, height: size }}
        onClick={handleClick}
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
      onClick={handleClick}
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
      <Canvas
        // retina-sharp edges at negligible cost for a 34-42px canvas
        dpr={[1, 2]}
        frameloop={reduced ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0, 4.6], fov: 38 }}
        // Perf: a 34-42px canvas doesn't need MSAA; it was the only
        // remaining always-on GPU cost on desktop.
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
        style={{ background: "transparent" }}
        onCreated={(state) => registerPerfGl("logo", state.gl)}
      >
        <Suspense fallback={null}>
          <LogoModelBoundary>
            <MasterLogo boltRef={boltRef} onReady={handleLogoReady} />
          </LogoModelBoundary>
        </Suspense>
      </Canvas>
    </div>
  );
}
