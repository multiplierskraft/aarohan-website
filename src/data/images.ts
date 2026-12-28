// Compressed copies of the original JPGs. Root-relative paths resolve in dev and,
// through the copy plugin in vite.config.ts, in production.
const at = (name: string) => `/src/assets/images/${name}.webp`;

export const WORLD_IMAGES: Record<string, string> = {
  'tree-of-life': at('world_tree_of_life'),
  'aurevia-launch': at('world_aurevia_launch'),
  'summit-window': at('world_summit_window'),
  'orbital-horizon': at('world_orbital_horizon'),
};

export const USE_CASE_IMAGES: Record<string, string> = {
  'first-time': at('usecase_first_time_managers'),
  'senior-offsites': at('usecase_senior_offsites'),
  hipo: at('usecase_hipo_pipeline'),
  change: at('usecase_change_transformation'),
  kickoff: at('usecase_programme_kickoff'),
};

export const CLASSROOM_IMAGE = at('compare_classroom_workshop');
export const FOREST_IMAGE = at('compare_aarohan_forest');

export const COUNCIL = (id: string) => at(`council_${id}`);
export const GROVE_NIGHT = at('grove_night');
export const GROVE_DAWN = at('grove_dawn');
