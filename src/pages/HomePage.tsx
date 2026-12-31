import { type Lang } from "../config/siteTexts";
import Hero from "../components/Hero";
import TemplatesUniverse from "../components/TemplatesUniverse";
import Disciplines from "../components/Disciplines";
import GamePromo from "../components/GamePromo";
import { GAME_LINK } from "../config/siteLinks";
import TrustStats from "../components/TrustStats";
import ProcessTimeline from "../components/ProcessTimeline";
import ContactSection from "../components/ContactSection";
import { GraffitiDivider } from "../components/art/ElectricGraffiti";

/**
 * HomePage — the editorial identity flow.
 *
 * Hero (master logo + graffiti artwork) → selected works →
 * StormBlade flagship → disciplines → stats → process → contact.
 * Electric-graffiti dividers mark the major movements. No 3D
 * environment, no journey — the site is a digital-art publication.
 */
export default function HomePage({
  lang,
  introDone = true,
}: {
  lang: Lang;
  /** the intro loader has finished — hero motion is sequenced on it */
  introDone?: boolean;
}) {
  return (
    <div className="relative">
      <Hero lang={lang} play={introDone} />

      <GraffitiDivider className="mx-auto h-10 w-full max-w-6xl px-4 opacity-70 sm:px-6" />

      <TemplatesUniverse lang={lang} />

      {/* StormBlade — the flagship, given its own full-width moment */}
      <div className="relative px-4 pb-6 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <GamePromo gameLink={GAME_LINK} lang={lang} />
        </div>
      </div>

      <Disciplines lang={lang} />

      <GraffitiDivider seed={29} className="mx-auto h-10 w-full max-w-6xl px-4 opacity-60 sm:px-6" />

      <TrustStats lang={lang} />
      <ProcessTimeline lang={lang} />
      <ContactSection lang={lang} />
    </div>
  );
}
