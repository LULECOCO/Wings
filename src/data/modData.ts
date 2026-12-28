export type Locale = 'es' | 'en';

export type MutationId = 'wings' | 'invisibility' | 'laser';
export type SkillId = 'halo' | 'ground_boost' | 'long_beam' | 'optic_flash';
export type ArmorSetId = 'none' | 'xeno' | 'optic';

export interface ModConstants {
  modId: string;
  modName: string;
  version: string;
  author: string;
  minecraftVersion: string;
  fabricLoader: string;
  fabricApi: string;
  javaVersion: number;
  geckolib: string;
  playerAnimator: string;
  birthMutationChance: number;
  chamberXpCost: number;
  beamBaseRange: number;
  beamLongRangeBonus: number;
  maxHeat: number;
  heatGainBase: number;
  heatGainFullSuit: number;
  heatCoolBase: number;
  heatCoolFullSuit: number;
  haloCooldownTicks: number;
  flashCooldownTicks: number;
  boostCooldownTicks: number;
  soldierAttackBonus: number;
  soldierSpeedBonusPct: number;
  soldierScaleBonusPct: number;
  soldierHealthBonus: number;
  xenoFlySpeed: number;
  baseFlySpeed: number;
}

export const MOD_CONSTANTS: ModConstants = {
  modId: 'alasmod',
  modName: 'Alas de Arcángel',
  version: '1.11.0',
  author: 'Samuel',
  minecraftVersion: '1.21.1',
  fabricLoader: '>=0.16.0 (0.16.9)',
  fabricApi: '0.116.5+1.21.1',
  javaVersion: 21,
  geckolib: '4.9.5',
  playerAnimator: '2.0.4+1.21.1 (beta)',
  birthMutationChance: 0.27,
  chamberXpCost: 30,
  beamBaseRange: 40,
  beamLongRangeBonus: 12,
  maxHeat: 220,
  heatGainBase: 2,
  heatGainFullSuit: 1,
  heatCoolBase: 2,
  heatCoolFullSuit: 5,
  haloCooldownTicks: 80,
  flashCooldownTicks: 120,
  boostCooldownTicks: 42,
  soldierAttackBonus: 6,
  soldierSpeedBonusPct: 20,
  soldierScaleBonusPct: 15,
  soldierHealthBonus: 10,
  xenoFlySpeed: 0.09,
  baseFlySpeed: 0.05,
};

export interface SkillNode {
  id: SkillId;
  cost: number;
  prerequisite: SkillId | null;
  keybind: string;
  cooldownSec: number | null;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const CYCLOPS_SKILLS: SkillNode[] = [
  {
    id: 'halo',
    cost: 5,
    prerequisite: null,
    keybind: 'C',
    cooldownSec: 4.0,
    name: { es: 'Halo luminoso', en: 'Light Halo' },
    description: {
      es: 'Genera un anillo de partículas END_ROD y chispas alrededor del jugador.',
      en: 'Creates a ring of END_ROD and electric spark particles around the player.',
    },
  },
  {
    id: 'ground_boost',
    cost: 8,
    prerequisite: 'halo',
    keybind: 'V (↓)',
    cooldownSec: 2.1,
    name: { es: 'Propulsión óptica', en: 'Optic Propulsion' },
    description: {
      es: 'Con intensidad 3 o mayor, apunta el rayo al suelo (y ≤ -0.35) para impulsarte hacia arriba.',
      en: 'At intensity 3+, aim the beam at the ground (y ≤ -0.35) to launch yourself upward.',
    },
  },
  {
    id: 'long_beam',
    cost: 10,
    prerequisite: 'halo',
    keybind: 'X',
    cooldownSec: null,
    name: { es: 'Rayo de largo alcance', en: 'Long-Range Beam' },
    description: {
      es: 'Alterna alcance ampliado de 40 a 52 bloques y añade +1 intensidad visual (máx. 5).',
      en: 'Toggles extended beam range from 40 to 52 blocks and adds +1 visual intensity (max 5).',
    },
  },
  {
    id: 'optic_flash',
    cost: 15,
    prerequisite: 'long_beam',
    keybind: 'B',
    cooldownSec: 6.0,
    name: { es: 'Destello óptico', en: 'Optic Flash' },
    description: {
      es: 'Emite un destello luminoso y chispas a 8 bloques en la dirección que miras.',
      en: 'Triggers a bright light flash and sparks 8 blocks along your line of sight.',
    },
  },
];

export interface RecipeItem {
  id: string;
  category: 'power' | 'serum' | 'xeno' | 'optic';
  texture: string;
  name: Record<Locale, string>;
  type: 'shaped' | 'shapeless';
  pattern?: string[];
  legend?: Record<string, { id: string; label: Record<Locale, string>; color: string; short: string }>;
  ingredients?: { id: string; label: Record<Locale, string>; color: string; short: string }[];
  note: Record<Locale, string>;
}

const ING = {
  feather: { id: 'minecraft:feather', label: { es: 'Pluma', en: 'Feather' }, color: '#e2e8f0', short: 'PL' },
  gold: { id: 'minecraft:gold_ingot', label: { es: 'Lingote de oro', en: 'Gold Ingot' }, color: '#facc15', short: 'AU' },
  diamond: { id: 'minecraft:diamond', label: { es: 'Diamante', en: 'Diamond' }, color: '#38bdf8', short: 'DM' },
  iron: { id: 'minecraft:iron_ingot', label: { es: 'Lingote de hierro', en: 'Iron Ingot' }, color: '#cbd5e1', short: 'FE' },
  glass: { id: 'minecraft:glass', label: { es: 'Cristal', en: 'Glass' }, color: '#bae6fd', short: 'GL' },
  redstone_block: { id: 'minecraft:redstone_block', label: { es: 'Bloque de redstone', en: 'Redstone Block' }, color: '#dc2626', short: 'RB' },
  redstone: { id: 'minecraft:redstone', label: { es: 'Redstone', en: 'Redstone' }, color: '#ef4444', short: 'RS' },
  lapis: { id: 'minecraft:lapis_lazuli', label: { es: 'Lapislázuli', en: 'Lapis Lazuli' }, color: '#2563eb', short: 'LP' },
  nether_wart: { id: 'minecraft:nether_wart', label: { es: 'Verruga del Nether', en: 'Nether Wart' }, color: '#b91c1c', short: 'NW' },
  bottle: { id: 'minecraft:glass_bottle', label: { es: 'Frasco de cristal', en: 'Glass Bottle' }, color: '#93c5fd', short: 'BT' },
  golden_apple: { id: 'minecraft:golden_apple', label: { es: 'Manzana dorada', en: 'Golden Apple' }, color: '#eab308', short: 'GA' },
  blaze_powder: { id: 'minecraft:blaze_powder', label: { es: 'Polvo de blaze', en: 'Blaze Powder' }, color: '#f97316', short: 'BP' },
};

export const MOD_RECIPES: RecipeItem[] = [
  {
    id: 'alas_arcangel',
    category: 'power',
    texture: '/assets/alasmod/item/alas_arcangel.png',
    name: { es: 'Alas de Arcángel', en: 'Archangel Wings' },
    type: 'shaped',
    pattern: ['FGF', 'FDF', 'F F'],
    legend: { F: ING.feather, G: ING.gold, D: ING.diamond },
    note: {
      es: 'Ranura de pecho. Ignífugas. Otorgan vuelo estilo creativo y partículas END_ROD.',
      en: 'Chest slot. Fireproof. Grants creative-style flight with END_ROD particles.',
    },
  },
  {
    id: 'suero_mutante',
    category: 'serum',
    texture: '/assets/alasmod/item/suero_mutante.png',
    name: { es: 'Jeringa de suero mutante', en: 'Mutant Serum Syringe' },
    type: 'shaped',
    pattern: [' G ', 'NBN', ' R '],
    legend: { G: ING.gold, N: ING.nether_wart, B: ING.bottle, R: ING.redstone },
    note: {
      es: 'Concede una mutación aleatoria que no tengas aún. No se consume si ya tienes las 3.',
      en: 'Grants a random mutation you do not yet have. Not consumed if you own all 3.',
    },
  },
  {
    id: 'suero_supersoldado',
    category: 'serum',
    texture: '/assets/alasmod/item/suero_supersoldado.png',
    name: { es: 'Suero de supersoldado', en: 'Super Soldier Serum' },
    type: 'shapeless',
    ingredients: [ING.bottle, ING.golden_apple, ING.blaze_powder, ING.diamond],
    note: {
      es: '+6 daño, +20% velocidad, +15% tamaño, +10 vida máx. y Resistencia I.',
      en: '+6 attack damage, +20% speed, +15% scale, +10 max HP, and Resistance I.',
    },
  },
  {
    id: 'camara_suero',
    category: 'serum',
    texture: '/assets/alasmod/block/camara_side.png',
    name: { es: 'Cámara de suero', en: 'Serum Chamber' },
    type: 'shaped',
    pattern: ['IGI', 'GRG', 'IDI'],
    legend: { I: ING.iron, G: ING.glass, R: ING.redstone_block, D: ING.diamond },
    note: {
      es: 'Bloque interactivo. Aplica el suero de supersoldado a cambio de 30 niveles de XP.',
      en: 'Interactive block. Applies Super Soldier Serum for 30 XP levels.',
    },
  },
  {
    id: 'optico_mascara',
    category: 'optic',
    texture: '/assets/alasmod/item/optico_mascara.png',
    name: { es: 'Visor de Cíclope', en: 'Cyclops Visor' },
    type: 'shaped',
    pattern: ['DLD', 'D D', '   '],
    legend: { D: ING.diamond, L: ING.redstone },
    note: { es: 'Armadura 3, Dureza 2. Parte del conjunto térmico de Cíclope.', en: 'Armor 3, Toughness 2. Part of the Cyclops thermal suit.' },
  },
  {
    id: 'optico_pechera',
    category: 'optic',
    texture: '/assets/alasmod/item/optico_pechera.png',
    name: { es: 'Pechera del traje de Cíclope', en: 'Cyclops Suit Chestplate' },
    type: 'shaped',
    pattern: ['D D', 'DLD', 'DDD'],
    legend: { D: ING.diamond, L: ING.redstone },
    note: { es: 'Armadura 8, Dureza 2. Reduce calor/tick a la mitad con el traje completo.', en: 'Armor 8, Toughness 2. Halves heat/tick when wearing the full suit.' },
  },
  {
    id: 'optico_pantalon',
    category: 'optic',
    texture: '/assets/alasmod/item/optico_pantalon.png',
    name: { es: 'Pantalón del traje de Cíclope', en: 'Cyclops Suit Leggings' },
    type: 'shaped',
    pattern: ['DLD', 'D D', 'D D'],
    legend: { D: ING.diamond, L: ING.redstone },
    note: { es: 'Armadura 6, Dureza 2. Enfriamiento 2.5x más rápido con el traje completo.', en: 'Armor 6, Toughness 2. Cools 2.5x faster with the full suit.' },
  },
  {
    id: 'optico_botas',
    category: 'optic',
    texture: '/assets/alasmod/item/optico_botas.png',
    name: { es: 'Botas del traje de Cíclope', en: 'Cyclops Suit Boots' },
    type: 'shaped',
    pattern: ['   ', 'L L', 'D D'],
    legend: { D: ING.diamond, L: ING.redstone },
    note: { es: 'Armadura 3, Dureza 2. El traje no otorga el poder óptico sin la mutación.', en: 'Armor 3, Toughness 2. Suit does not grant optic power without mutation.' },
  },
  {
    id: 'traje_capucha',
    category: 'xeno',
    texture: '/assets/alasmod/item/traje_capucha.png',
    name: { es: 'Capucha Xeno Heroes', en: 'Capucha Xeno Heroes' },
    type: 'shaped',
    pattern: ['DLD', 'D D', '   '],
    legend: { D: ING.diamond, L: ING.lapis },
    note: { es: 'Armadura 3, Dureza 2. Conjunto completo mejora vuelo y sigilo.', en: 'Armor 3, Toughness 2. Full set boosts flight and stealth.' },
  },
  {
    id: 'traje_pechera',
    category: 'xeno',
    texture: '/assets/alasmod/item/traje_pechera.png',
    name: { es: 'Pechera Xeno Heroes', en: 'Pechera Xeno Heroes' },
    type: 'shaped',
    pattern: ['D D', 'DLD', 'DDD'],
    legend: { D: ING.diamond, L: ING.lapis },
    note: { es: 'Armadura 8, Dureza 2. Aumenta velocidad de vuelo de 0.05 a 0.09.', en: 'Armor 8, Toughness 2. Boosts fly speed from 0.05 to 0.09.' },
  },
  {
    id: 'traje_pantalon',
    category: 'xeno',
    texture: '/assets/alasmod/item/traje_pantalon.png',
    name: { es: 'Pantalón Xeno Heroes', en: 'Pantalón Xeno Heroes' },
    type: 'shaped',
    pattern: ['DLD', 'D D', 'D D'],
    legend: { D: ING.diamond, L: ING.lapis },
    note: { es: 'Armadura 6, Dureza 2. Otorga Velocidad II al ser invisible.', en: 'Armor 6, Toughness 2. Grants Speed II while invisible.' },
  },
  {
    id: 'traje_botas',
    category: 'xeno',
    texture: '/assets/alasmod/item/traje_botas.png',
    name: { es: 'Botas Xeno Heroes', en: 'Botas Xeno Heroes' },
    type: 'shaped',
    pattern: ['   ', 'L L', 'D D'],
    legend: { D: ING.diamond, L: ING.lapis },
    note: { es: 'Armadura 3, Dureza 2. Conjunto azul y diamante de 20 puntos de armadura.', en: 'Armor 3, Toughness 2. 20 total armor points across the full set.' },
  },
];

export const KEYBINDS: { key: string; es: string; en: string }[] = [
  { key: 'V (hold)', es: 'Emitir rayo óptico visual', en: 'Fire visual optic beam' },
  { key: 'Shift + Wheel', es: 'Cambiar intensidad del rayo (1–5)', en: 'Adjust beam intensity (1–5)' },
  { key: 'G', es: 'Cerrar/abrir ojos (sin traje completo)', en: 'Close/open eyes (without full suit)' },
  { key: 'R', es: 'Activar/desactivar invisibilidad', en: 'Toggle invisibility' },
  { key: 'K', es: 'Abrir árbol de habilidades de Cíclope', en: 'Open Cyclops skill tree' },
  { key: 'C', es: 'Halo luminoso (requiere desbloqueo)', en: 'Light halo (unlock required)' },
  { key: 'B', es: 'Destello óptico (requiere desbloqueo)', en: 'Optic flash (unlock required)' },
  { key: 'X', es: 'Alternar alcance ampliado (40 → 52)', en: 'Toggle long range (40 → 52)' },
  { key: 'Space ×2', es: 'Volar con Alas de Arcángel', en: 'Fly with Archangel Wings' },
];

export const ROADMAP_ITEMS: { done: boolean; es: string; en: string }[] = [
  { done: true, es: 'Declarar GeckoLib 4.9.5 (Fabric) en Gradle y fabric.mod.json', en: 'Declare GeckoLib 4.9.5 (Fabric) in Gradle and fabric.mod.json' },
  { done: true, es: 'Declarar Player Animator 2.0.4+1.21.1 (Fabric, beta)', en: 'Declare Player Animator 2.0.4+1.21.1 (Fabric, beta)' },
  { done: false, es: 'Ejecutar GitHub Actions y resolver errores de compilación', en: 'Run GitHub Actions and resolve compilation errors' },
  { done: false, es: 'Probar arranque con las dependencias instaladas', en: 'Test runtime boot with dependencies installed' },
  { done: false, es: 'Diseñar registro central de poderes y migrar datos existentes', en: 'Design central power registry and migrate existing data' },
  { done: false, es: 'Centralizar progresión y árboles de habilidades', en: 'Centralize progression and skill trees' },
  { done: false, es: 'Revisar sincronización y persistencia en pruebas multijugador', en: 'Verify multiplayer sync and persistence' },
  { done: false, es: 'Integrar animaciones de jugador con Player Animator', en: 'Integrate player animations with Player Animator' },
  { done: false, es: 'Crear modelos animados con GeckoLib', en: 'Create animated models with GeckoLib' },
  { done: false, es: 'Medir rendimiento y ofrecer ajustes de partículas', en: 'Measure performance and add particle settings' },
];
