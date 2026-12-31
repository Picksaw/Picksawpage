import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { RoomEnvironment } from "three-stdlib";
import * as THREE from "three";

/**
 * PicksawLogoRig — the reusable master-logo animation system.
 *
 * Renders `public/PICKSAW_MASTER.glb` exactly as authored (geometry,
 * proportions and `Material.004` untouched — see GLB_ASSET.md) and
 * choreographs its three independent nodes:
 *
 *   entrance   each part starts offset along its own axis with a
 *              slight rotation, then settles into its authored
 *              transform (staggered ring → star → chevron)
 *   idle       a sub-centimetre breathing offset per part, plus a
 *              slow ±22° yaw drift so the chrome catches the light —
 *              the mark stays assembled and alive, never spinning
 *   flare      an owner-driven pulse (hover/tap on the logo in
 *              Logo3D) briefly opens the parts along their axes and
 *              lifts the rim light, then they fall home
 *
 * The settled state is always the authored transform — animation
 * offsets are applied relative to the captured authored
 * position/quaternion and never baked into the asset. With
 * `reduced`, nothing moves at all.
 *
 * Lighting is scene-only and fixed to the identity palette —
 * electric cyan key accents, lightning-blue back rim, silver key —
 * over a procedural RoomEnvironment PMREM (no HDR fetch). Together
 * with the slow drift this reads as iridescent chrome: silver metal
 * with cyan/blue spectral shifts. Materials are never touched.
 */

/** Original master asset in public/ — served verbatim, never converted. */
export const MASTER_LOGO_URL = import.meta.env.BASE_URL + "PICKSAW_MASTER.glb";
/** Framing height in world units — matches the mark this replaced. */
const LOGO_HEIGHT = 2.1;

/** Per-part choreography in master-local units (pre-fit-scale). */
const PART_CONFIG = [
  { name: "PICKSAW_RING", dir: [-0.16, 0.05, -0.04], delay: 0.0, spin: [0.06, 0.1, 0.05] },
  { name: "PICKSAW_STAR", dir: [-0.2, -0.03, 0.05], delay: 0.18, spin: [-0.05, -0.08, 0.09] },
  { name: "PICKSAW_CHEVRON", dir: [0.19, -0.02, 0.03], delay: 0.36, spin: [0.04, 0.07, -0.06] },
] as const;

const ENTRANCE_DURATION = 1.15;
const IDLE_AMPLITUDE = 0.045;
const FLARE_AMPLITUDE = 0.5;
/** slow yaw drift — ±0.38 rad over ~48s; a turntable for chrome, not a spin */
const DRIFT_AMPLITUDE = 0.38;
const DRIFT_SPEED = 0.13;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const IDENTITY_Q = new THREE.Quaternion();

interface LogoPart {
  node: THREE.Object3D;
  authoredPos: THREE.Vector3;
  authoredQuat: THREE.Quaternion;
  dir: THREE.Vector3;
  spin: THREE.Quaternion;
  delay: number;
  phase: number;
}

export default function PicksawLogoRig({
  flareRef,
  onReady,
  reduced = false,
}: {
  /** interaction flare 0..~1.2, raised by the owner (Logo3D) and
   *  decayed here — hover/tap opens the parts; nothing else moves them */
  flareRef: React.RefObject<number>;
  onReady: () => void;
  reduced?: boolean;
}) {
  const { scene: master } = useGLTF(MASTER_LOGO_URL);
  const { gl, scene: canvasScene, invalidate } = useThree();
  const group = useRef<THREE.Group>(null);
  const flashLight = useRef<THREE.PointLight>(null);
  const startRef = useRef(-1);
  const scratchQ = useRef(new THREE.Quaternion());

  // One clone per mount: several Logo3D instances (header + hero) can
  // render at once (an Object3D lives in one parent), while the clone
  // shares the master's geometry/materials — the cached master scene
  // itself is never transformed or mutated.
  const clone = useMemo(() => master.clone(), [master]);

  // Capture each part's authored transform — every animation offset is
  // relative to these, so the mark always settles home exactly.
  const parts = useMemo<LogoPart[]>(
    () =>
      PART_CONFIG.map((cfg, i): LogoPart | null => {
        const node = clone.getObjectByName(cfg.name);
        if (!node) return null;
        return {
          node,
          authoredPos: node.position.clone(),
          authoredQuat: node.quaternion.clone(),
          dir: new THREE.Vector3(cfg.dir[0], cfg.dir[1], cfg.dir[2]),
          spin: new THREE.Quaternion().setFromEuler(
            new THREE.Euler(cfg.spin[0], cfg.spin[1], cfg.spin[2])
          ),
          delay: cfg.delay,
          phase: i * 2.1,
        };
      }).filter((p): p is LogoPart => p !== null),
    [clone]
  );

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
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;

    // ease toward cursor — max ~5° tilt, gentle; plus the slow
    // choreographed drift so the chrome keeps turning through the
    // light (spectral cyan/blue shifts on the metal)
    current.current.x += (target.current.x - current.current.x) * Math.min(1, delta * 4);
    current.current.y += (target.current.y - current.current.y) * Math.min(1, delta * 4);
    const driftY = reduced ? 0 : Math.sin(t * DRIFT_SPEED) * DRIFT_AMPLITUDE;
    const driftX = reduced ? 0 : Math.sin(t * DRIFT_SPEED * 0.7 + 1.3) * 0.06;
    g.rotation.y = current.current.x * 0.09 + driftY; // ≈5° tilt + slow drift
    g.rotation.x = -current.current.y * 0.05 + driftX; // ≈3° tilt + breath

    // idle float + slight stance
    g.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.05;

    // interaction flare decays here (owner raises it) → rim-light lift
    flareRef.current = Math.max(0, flareRef.current - delta * 2.4);
    if (flashLight.current) {
      flashLight.current.intensity = 6 + flareRef.current * 60;
    }

    // ── per-part choreography ────────────────────────────────────
    if (reduced) return;
    if (startRef.current < 0) startRef.current = t;
    const elapsed = t - startRef.current;
    const flare = Math.min(flareRef.current, 1.2);
    for (const part of parts) {
      const local = clamp01((elapsed - part.delay) / ENTRANCE_DURATION);
      const e = easeOutExpo(local);
      const idle = Math.sin(t * 0.9 + part.phase) * IDLE_AMPLITUDE;
      // entrance dominates first; idle/flare only once assembled
      const amt = 1 - e + (idle + flare * FLARE_AMPLITUDE) * e;
      part.node.position.copy(part.authoredPos).addScaledVector(part.dir, amt);
      scratchQ.current.copy(part.spin).slerp(IDENTITY_Q, e);
      part.node.quaternion.copy(part.authoredQuat).multiply(scratchQ.current);
    }
  });

  return (
    <group ref={group}>
      {/* fixed identity studio: silver key, bolt-blue back rim.
          Lights only — the authored material is never touched. */}
      <ambientLight intensity={0.35} />
      <directionalLight position={[-3, 4, 3]} intensity={1.5} color="#eaf6ff" />
      <pointLight position={[-2, -2, -2]} intensity={10} color="#176bff" />

      {/* the master logo itself — original scene, original transforms,
          original Material.004; only the fit group around it centers
          and scales it into frame */}
      <group scale={fit.scale}>
        <group position={[-fit.center.x, -fit.center.y, -fit.center.z]}>
          <primitive object={clone} />
        </group>
      </group>

      {/* flare light — lifts on interaction */}
      <pointLight ref={flashLight} position={[1.4, 0.6, 1.8]} intensity={6} color="#9fe8ff" distance={9} />

      {/* electric-cyan accent rim — the chrome's spectral edge */}
      <pointLight position={[3, -1, 2]} intensity={18} color="#00e5ff" />
    </group>
  );
}
