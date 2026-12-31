import { type Lang } from "../config/siteTexts";
import AboutSection from "../components/AboutSection";
import Logo3D from "../components/Logo3D";
import { SprayRing } from "../components/art/ElectricGraffiti";
import Reveal from "../components/Reveal";

/**
 * AboutPage — the editorial About (/about).
 *
 * A quiet publication spread: the master logo as a small art object
 * over a sprayed ring, then the full About section (identity,
 * disciplines, meaning, style, skills) at reading width.
 */
export default function AboutPage({ lang }: { lang: Lang }) {
  return (
    <div className="relative overflow-hidden pt-32 sm:pt-36">
      {/* spray halo behind the mark */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
        <SprayRing className="h-72 w-72 opacity-70 sm:h-80 sm:w-80" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal>
          <div className="mx-auto h-40 w-40 sm:h-48 sm:w-48">
            <Logo3D fill forceCanvas />
          </div>
        </Reveal>
        <AboutSection lang={lang} />
      </div>
    </div>
  );
}
