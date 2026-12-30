// Compressed copies of the original JPGs. Root-relative paths resolve in dev and,
// through the copy plugin in vite.config.ts, in production.
const at = (name: string) => `/src/assets/images/${name}.webp`;

export const GAME_IMAGES: Record<string, string> = {
  'tree-of-life': at('world_tree_of_life'),
  'aurevia-launch': at('world_aurevia_launch'),
  'summit-window': at('scene_summit'),
  'orbital-horizon': at('world_orbital_horizon'),
};

export const CLASSROOM_IMAGE = at('compare_classroom_workshop');
export const COUNCIL = (id: string) => at(`council_${id}`);
export const GROVE_NIGHT = at('grove_night');

// Pictures of the 3D scenes and creatures, made by tools/render-stills.mjs
export const CREATURE = (id: string) => at(id.startsWith('globe_') ? id : `creature_${id}`);
export const ISLAND = at('scene_island');
export const WORLDS = at('scene_worlds');
export const WORLDS_TALL = at('scene_worlds_tall');
export const SKY = at('scene_sky');
export const GROVE_COUNCIL = at('scene_council');
export const PEAKS = at('scene_peaks');
export const SUMMIT = at('scene_summit');
