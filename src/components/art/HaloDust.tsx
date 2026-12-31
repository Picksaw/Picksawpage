import { useState } from "react";
import Particles, {
  ParticlesProvider,
  type IParticlesProps,
} from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

/**
 * HaloDust — a confined field of slow electric motes (tsParticles, MIT).
 *
 * This is the ONLY particle use on the site, and it is deliberately
 * disciplined: ~26 motes, opacity ≤ .5, no links, no interactions,
 * no glow orbs — clipped by a radial mask so the field exists only
 * inside the hero logo's halo, like dust in a gallery spotlight.
 * It never renders for reduced-motion users (the static spray ring
 * and arcs carry the composition alone).
 *
 * Engine: @tsparticles/slim (MIT) via @tsparticles/react (MIT).
 * See docs/THIRD_PARTY_LICENSES.md.
 */

const OPTIONS: IParticlesProps["options"] = {
  fullScreen: { enable: false },
  fpsLimit: 30,
  detectRetina: false,
  particles: {
    number: { value: 26, density: { enable: false } },
    color: { value: ["#00E5FF", "#7DD3FC", "#176BFF"] },
    links: { enable: false },
    move: {
      enable: true,
      speed: 0.35,
      direction: "none",
      random: true,
      straight: false,
      outModes: { default: "bounce" },
    },
    opacity: {
      value: { min: 0.12, max: 0.45 },
      animation: { enable: true, speed: 0.35, sync: false },
    },
    size: { value: { min: 0.6, max: 1.9 } },
  },
  interactivity: {
    events: {
      onHover: { enable: false },
      onClick: { enable: false },
    },
  },
};

export default function HaloDust({ className }: { className?: string }) {
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  if (reduced) return null;

  const mask =
    "radial-gradient(circle at 50% 50%, black 30%, transparent 68%)";
  const style = {
    WebkitMaskImage: mask,
    maskImage: mask,
  } as React.CSSProperties;

  return (
    <div aria-hidden className={className} style={style}>
      <ParticlesProvider
        init={async (engine) => {
          await loadSlim(engine);
        }}
      >
        <Particles
          id="picksaw-halo-dust"
          options={OPTIONS}
          style={{ width: "100%", height: "100%" }}
        />
      </ParticlesProvider>
    </div>
  );
}
