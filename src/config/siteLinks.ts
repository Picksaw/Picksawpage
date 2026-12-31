/**
 * Canonical destination links for the site.
 *
 * Single source of truth (previously GAME_LINK lived in App.tsx, which
 * forced a circular import when HomePage needed it too). Change the
 * StormBlade URL here whenever the game moves, then rebuild/redeploy.
 */
export const GAME_LINK = "https://stormblade.picksaw.ir";
