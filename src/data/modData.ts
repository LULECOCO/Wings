export type HeroCategory = 'all' | 'xmen' | 'beta' | 'especial';

export type SlotKey = 'Z' | 'X' | 'C' | 'V' | 'R' | 'G' | 'B' | 'H';

export const SLOT_KEYS: SlotKey[] = ['Z', 'X', 'C', 'V', 'R', 'G', 'B', 'H'];

export const GENERAL_STAT_XP_COSTS = [3, 5, 8, 12, 16] as const;

export interface AbilityDef {
  id: string;
  heroId: string;
  heroName: string;
  name: string;
  shortLabel: string;
  description: string;
  cooldownSec: number;
  holdable?: boolean;
  accent: string;
  statBonusType: 'vida' | 'dano' | 'resistencia' | 'velocidad';
}

export interface HeroDef {
  id: string;
  commandId: string;
  name: string;
  alias: string;
  category: Exclude<HeroCategory, 'all'>;
  version: string;
  accent: string;
  summary: string;
  serumItem?: string;
  linkedItem?: string;
  suitPieces: string[];
  achievement?: string;
  previewImage?: string;
  pixelated?: boolean;
  abilities: AbilityDef[];
}

export interface SkillNodeDef {
  id: string;
  heroId: string;
  heroName: string;
  tag: string;
  name: string;
  description: string;
  xpCost: number;
  effectLabel: string;
}

export interface PreviewAsset {
  id: string;
  title: string;
  caption: string;
  category: 'modelos' | 'items' | 'comparativa';
  src: string;
  version: string;
  pixelated: boolean;
}

export interface ClothConfigState {
  showAbilityHud: boolean;
  showComicClawTint: boolean;
  compactHudLabels: boolean;
}

export const HEROES: HeroDef[] = [
  {
    id: 'arcangel',
    commandId: 'alas_arcangel',
    name: 'Alas de Arcángel',
    alias: 'Vuelo mutante clásico',
    category: 'xmen',
    version: '1.0+',
    accent: '#38bdf8',
    summary: 'Poder original del mod (ID interno alasmod). Permite planeo, impulso vertical y combate aéreo sostenido.',
    serumItem: 'alasmod:suero_arcangel',
    suitPieces: ['Alas 3D acopladas'],
    abilities: [
      {
        id: 'arcangel_vuelo',
        heroId: 'arcangel',
        heroName: 'Arcángel',
        name: 'Despliegue de Alas',
        shortLabel: 'Alas',
        description: 'Activa el vuelo sostenido con impulso inicial en el aire.',
        cooldownSec: 4,
        accent: '#38bdf8',
        statBonusType: 'velocidad',
      },
      {
        id: 'arcangel_picada',
        heroId: 'arcangel',
        heroName: 'Arcángel',
        name: 'Picada Aérea',
        shortLabel: 'Picada',
        description: 'Acelera hacia adelante y golpea objetivos en trayectoria.',
        cooldownSec: 6,
        accent: '#38bdf8',
        statBonusType: 'velocidad',
      },
    ],
  },
  {
    id: 'invisibilidad',
    commandId: 'invisibilidad',
    name: 'Invisibilidad',
    alias: 'Sigilo total',
    category: 'especial',
    version: '1.0+',
    accent: '#94a3b8',
    summary: 'Oculta el cuerpo del jugador, reduce detección de enemigos y potencia ataques sorpresa desde sigilo.',
    serumItem: 'alasmod:suero_invisibilidad',
    suitPieces: ['Sin armadura obligatoria'],
    abilities: [
      {
        id: 'invis_ocultar',
        heroId: 'invisibilidad',
        heroName: 'Invisibilidad',
        name: 'Manto Invisible',
        shortLabel: 'Sigilo',
        description: 'Alterna camuflaje completo para evadir mobs y jugadores.',
        cooldownSec: 5,
        holdable: true,
        accent: '#94a3b8',
        statBonusType: 'velocidad',
      },
    ],
  },
  {
    id: 'ciclope',
    commandId: 'ciclope',
    name: 'Cíclope',
    alias: 'Poder óptico · Scott Summers',
    category: 'xmen',
    version: '1.14.0',
    accent: '#ef4444',
    summary: 'Arnés diagonal amarillo y emblema X roja. Disparo láser óptico mantenible compatible con los tags alasmod_ciclope_skill_*.',
    serumItem: 'alasmod:suero_ciclope',
    linkedItem: 'alasmod:cuarzo_rubi',
    suitPieces: ['Visor de cuarzo rubí', 'Pechera con arnés diagonal', 'Pantalón azul marino', 'Botas amarillas'],
    achievement: 'Fíjate cómo me proyecto',
    previewImage: '/previews/armaduras_xmen_3d.png',
    abilities: [
      {
        id: 'ciclope_rayo',
        heroId: 'ciclope',
        heroName: 'Cíclope',
        name: 'Rayo Óptico',
        shortLabel: 'Rayo',
        description: 'Haz continuo mantenible de energía cinética roja.',
        cooldownSec: 3,
        holdable: true,
        accent: '#ef4444',
        statBonusType: 'dano',
      },
      {
        id: 'ciclope_barrido',
        heroId: 'ciclope',
        heroName: 'Cíclope',
        name: 'Descarga Máxima',
        shortLabel: 'Máxima',
        description: 'Ráfaga concentrada que empuja bloques y objetivos.',
        cooldownSec: 10,
        accent: '#ef4444',
        statBonusType: 'dano',
      },
    ],
  },
  {
    id: 'wolverine',
    commandId: 'wolverine',
    name: 'Wolverine',
    alias: 'Factor curativo · Arma X',
    category: 'xmen',
    version: '1.15.0-beta',
    accent: '#eab308',
    summary: 'Garras rediseñadas en 4 segmentos curvos hacia la palma con animación viva (respiración, carrera y ataque). Mejorable con alasmod:garras_adamantium.',
    serumItem: 'alasmod:suero_wolverine',
    linkedItem: 'alasmod:garras_adamantium',
    suitPieces: ['Máscara clásica con aletas', 'Pechera rayas amarillas/negras', 'Cinturón rojo X', 'Botas azules'],
    achievement: 'Papi · Arma X',
    previewImage: '/previews/wolverine_claws_compare.png',
    abilities: [
      {
        id: 'wolverine_garras',
        heroId: 'wolverine',
        heroName: 'Wolverine',
        name: 'Desenvainar Garras',
        shortLabel: 'Garras',
        description: 'Extiende o retrae las garras curvas de 4 segmentos (metal con Adamantium).',
        cooldownSec: 2,
        accent: '#eab308',
        statBonusType: 'dano',
      },
      {
        id: 'wolverine_furia',
        heroId: 'wolverine',
        heroName: 'Wolverine',
        name: 'Estocada Berserker',
        shortLabel: 'Berserker',
        description: 'Embestida feroz con daño aumentado y chispas metálicas.',
        cooldownSec: 7,
        accent: '#eab308',
        statBonusType: 'vida',
      },
    ],
  },
  {
    id: 'jean_grey',
    commandId: 'jean_grey',
    name: 'Jean Grey / Fénix',
    alias: 'Telequinesis cósmica',
    category: 'xmen',
    version: '1.14.0',
    accent: '#f97316',
    summary: 'Textura cómic naranja-dorado y azul marino. Combina control telequinético y energía Fénix.',
    serumItem: 'alasmod:suero_jean',
    suitPieces: ['Diadema Fénix', 'Pechera naranja-dorada', 'Pantalón azul marino', 'Botas doradas'],
    previewImage: '/previews/armaduras_xmen_3d.png',
    abilities: [
      {
        id: 'jean_empuje',
        heroId: 'jean_grey',
        heroName: 'Jean Grey',
        name: 'Pulso Telequinético',
        shortLabel: 'Telequinesis',
        description: 'Proyecta enemigos hacia atrás con una onda mental.',
        cooldownSec: 6,
        accent: '#f97316',
        statBonusType: 'dano',
      },
      {
        id: 'jean_fenix',
        heroId: 'jean_grey',
        heroName: 'Jean Grey',
        name: 'Ascensión Fénix',
        shortLabel: 'Fénix',
        description: 'Libera llamas psíquicas de área alrededor del jugador.',
        cooldownSec: 12,
        accent: '#f97316',
        statBonusType: 'vida',
      },
    ],
  },
  {
    id: 'bestia',
    commandId: 'bestia',
    name: 'Bestia',
    alias: 'Pelaje azul cobalto · Hank McCoy',
    category: 'xmen',
    version: '1.14.0',
    accent: '#2563eb',
    summary: 'Modelo 3D con pelaje azul cobalto esculpido y fuerza atlética para saltos acrobáticos y combate cuerpo a cuerpo.',
    serumItem: 'alasmod:suero_bestia',
    suitPieces: ['Cabeza azul con orejas', 'Torso esculpido', 'Cinturón amarillo X'],
    previewImage: '/previews/bestia_3d_vistas.png',
    abilities: [
      {
        id: 'bestia_salto',
        heroId: 'bestia',
        heroName: 'Bestia',
        name: 'Salto Acrobático',
        shortLabel: 'Salto',
        description: 'Impulso explosivo que permite cubrir grandes distancias.',
        cooldownSec: 4,
        accent: '#2563eb',
        statBonusType: 'velocidad',
      },
      {
        id: 'bestia_impacto',
        heroId: 'bestia',
        heroName: 'Bestia',
        name: 'Zarpazo Sísmico',
        shortLabel: 'Zarpazo',
        description: 'Golpe descendente con derribo en área corta.',
        cooldownSec: 8,
        accent: '#2563eb',
        statBonusType: 'resistencia',
      },
    ],
  },
  {
    id: 'iceman',
    commandId: 'iceman',
    name: 'Iceman',
    alias: 'Crioquinesis · Bobby Drake',
    category: 'xmen',
    version: '1.14.0',
    accent: '#22d3ee',
    summary: 'Forma cristalina translúcida con espinas de hielo y tabla deslizadora. Vinculado a cristal_hielo.',
    serumItem: 'alasmod:suero_iceman',
    linkedItem: 'alasmod:cristal_hielo',
    suitPieces: ['Forma de hielo 3D', 'Cresta de cristal', 'Tabla de deslizamiento'],
    previewImage: '/previews/iceman_3d_vistas.png',
    abilities: [
      {
        id: 'iceman_deslizar',
        heroId: 'iceman',
        heroName: 'Iceman',
        name: 'Rampa de Hielo',
        shortLabel: 'Rampa',
        description: 'Genera un camino helado bajo tus pies para desplazarte.',
        cooldownSec: 5,
        holdable: true,
        accent: '#22d3ee',
        statBonusType: 'velocidad',
      },
      {
        id: 'iceman_estaca',
        heroId: 'iceman',
        heroName: 'Iceman',
        name: 'Lanza Glacial',
        shortLabel: 'Glacial',
        description: 'Dispara fragmentos de hielo que ralentizan al objetivo.',
        cooldownSec: 4,
        accent: '#22d3ee',
        statBonusType: 'resistencia',
      },
    ],
  },
  {
    id: 'gambit',
    commandId: 'gambit',
    name: 'Gambito',
    alias: 'Energía cinética · Remy LeBeau',
    category: 'xmen',
    version: '1.14.0',
    accent: '#ec4899',
    summary: 'Gabardina marrón, pecho magenta acanalado, pantalón negro y botas azul cobalto. Usa carta, carta_cinetica y baston_gambit.',
    serumItem: 'alasmod:suero_gambit',
    linkedItem: 'alasmod:baston_gambit',
    suitPieces: ['Capucha negra', 'Gabardina marrón/magenta', 'Pantalón oscuro', 'Botas azul cobalto'],
    previewImage: '/previews/gambit_3d_vistas.png',
    abilities: [
      {
        id: 'gambit_carta',
        heroId: 'gambit',
        heroName: 'Gambito',
        name: 'Carta Cinética',
        shortLabel: 'Carta',
        description: 'Lanza un naipe cargado que detona al impactar.',
        cooldownSec: 2,
        accent: '#ec4899',
        statBonusType: 'dano',
      },
      {
        id: 'gambit_baston',
        heroId: 'gambit',
        heroName: 'Gambito',
        name: 'Barrido de Bastón',
        shortLabel: 'Bastón',
        description: 'Giro cinético con empuje de área y defensa breve.',
        cooldownSec: 6,
        accent: '#ec4899',
        statBonusType: 'velocidad',
      },
    ],
  },
  {
    id: 'shangchi',
    commandId: 'shangchi',
    name: 'Shang-Chi',
    alias: 'Maestro de los Diez Anillos',
    category: 'especial',
    version: '1.14.0',
    accent: '#f59e0b',
    summary: 'Poder ligado al objeto diez_anillos. Túnica de dragón roja y dorada con los diez anillos orbitando ambos brazos.',
    linkedItem: 'alasmod:diez_anillos',
    suitPieces: ['Cinta roja con gema', 'Túnica de dragón', 'Diez anillos dorados en brazos'],
    previewImage: '/previews/shangchi_3d_vistas.png',
    abilities: [
      {
        id: 'shangchi_anillos',
        heroId: 'shangchi',
        heroName: 'Shang-Chi',
        name: 'Ráfaga de Anillos',
        shortLabel: 'Anillos',
        description: 'Lanza anillos de energía dorada en cadena hacia el objetivo.',
        cooldownSec: 4,
        accent: '#f59e0b',
        statBonusType: 'dano',
      },
      {
        id: 'shangchi_escudo',
        heroId: 'shangchi',
        heroName: 'Shang-Chi',
        name: 'Guardia de Dragón',
        shortLabel: 'Guardia',
        description: 'Bloqueo rotatorio con reducción de daño temporal.',
        cooldownSec: 8,
        accent: '#f59e0b',
        statBonusType: 'resistencia',
      },
    ],
  },
  {
    id: 'mystique',
    commandId: 'mystique',
    name: 'Mística / Mystique',
    alias: 'Metamorfosis total',
    category: 'xmen',
    version: '1.14.0',
    accent: '#3b82f6',
    summary: 'Copia la apariencia de cualquier entidad cercana o la skin de otro jugador en el servidor.',
    serumItem: 'alasmod:suero_mystique',
    suitPieces: ['Cabello rojo carmesí', 'Piel escamada azul', 'Traje blanco clásico'],
    previewImage: '/previews/mystique_3d_vistas.png',
    abilities: [
      {
        id: 'mystique_copiar',
        heroId: 'mystique',
        heroName: 'Mística',
        name: 'Copiar Forma',
        shortLabel: 'Copiar',
        description: 'Asume la forma de la entidad o jugador al que apuntas.',
        cooldownSec: 6,
        accent: '#3b82f6',
        statBonusType: 'velocidad',
      },
    ],
  },
  {
    id: 'rogue',
    commandId: 'rogue',
    name: 'Rogue (Anna Marie)',
    alias: 'Absorción de poderes',
    category: 'xmen',
    version: '1.14.0',
    accent: '#10b981',
    summary: 'Conserva tu propia skin bajo el traje de 4 piezas (rogue_banda/pechera/pantalon/botas), con chaqueta verde oliva y aura esmeralda/dorada RogueAuraFeature.',
    serumItem: 'alasmod:suero_rogue',
    suitPieces: ['rogue_banda (mechón blanco)', 'rogue_pechera', 'rogue_pantalon', 'rogue_botas'],
    previewImage: '/previews/rogue_3d_vistas.png',
    abilities: [
      {
        id: 'rogue_absorber',
        heroId: 'rogue',
        heroName: 'Rogue',
        name: 'Absorber',
        shortLabel: 'Absorber',
        description: 'Copia temporalmente el poder del mutante o entidad objetivo.',
        cooldownSec: 12,
        accent: '#10b981',
        statBonusType: 'vida',
      },
      {
        id: 'rogue_drenar',
        heroId: 'rogue',
        heroName: 'Rogue',
        name: 'Toque Drenante',
        shortLabel: 'Drenar',
        description: 'Drena salud en cuerpo a cuerpo y activa aura esmeralda.',
        cooldownSec: 5,
        accent: '#10b981',
        statBonusType: 'dano',
      },
      {
        id: 'rogue_impulso',
        heroId: 'rogue',
        heroName: 'Rogue',
        name: 'Impulso Aéreo / Superfuerza',
        shortLabel: 'Impulso',
        description: 'Vuelo corto con potencia de golpe incrementada.',
        cooldownSec: 7,
        accent: '#10b981',
        statBonusType: 'resistencia',
      },
    ],
  },
  {
    id: 'supersoldado',
    commandId: 'supersoldado',
    name: 'Supersoldado',
    alias: 'Mejora física integral',
    category: 'especial',
    version: '1.0+',
    accent: '#60a5fa',
    summary: 'Eleva resistencia, regeneración y velocidad base sin depender de proyectiles.',
    serumItem: 'alasmod:suero_supersoldado',
    suitPieces: ['Sin armadura obligatoria'],
    abilities: [
      {
        id: 'super_carga',
        heroId: 'supersoldado',
        heroName: 'Supersoldado',
        name: 'Carga Táctica',
        shortLabel: 'Carga',
        description: 'Sprint reforzado que aumenta defensa y empuje.',
        cooldownSec: 6,
        accent: '#60a5fa',
        statBonusType: 'resistencia',
      },
    ],
  },
  {
    id: 'magneto',
    commandId: 'magneto',
    name: 'Magneto',
    alias: 'Erik Lehnsherr · MC-SUPERS Beta',
    category: 'beta',
    version: '1.15.0-beta',
    accent: '#c026d3',
    summary: 'Vuelo magnético, pulso electromagnético, tormenta de esquirlas, escudo EM con anillos magenta y capa púrpura ondeante.',
    serumItem: 'alasmod:suero_magneto',
    suitPieces: ['magneto_casco', 'magneto_pechera (capa púrpura)', 'magneto_pantalon', 'magneto_botas'],
    achievement: 'No soy un hombre, soy un mutante',
    previewImage: '/previews/magneto_xavier_3d.png',
    abilities: [
      {
        id: 'magneto_vuelo',
        heroId: 'magneto',
        heroName: 'Magneto',
        name: 'Vuelo Magnético',
        shortLabel: 'Vuelo EM',
        description: 'Levitación sostenida manipulada por campos magnéticos.',
        cooldownSec: 4,
        holdable: true,
        accent: '#c026d3',
        statBonusType: 'velocidad',
      },
      {
        id: 'magneto_pulso',
        heroId: 'magneto',
        heroName: 'Magneto',
        name: 'Pulso Electromagnético',
        shortLabel: 'Pulso EM',
        description: 'Onda radial que repele entidades metálicas y proyectiles.',
        cooldownSec: 9,
        accent: '#c026d3',
        statBonusType: 'dano',
      },
      {
        id: 'magneto_esquirlas',
        heroId: 'magneto',
        heroName: 'Magneto',
        name: 'Tormenta de Esquirlas',
        shortLabel: 'Esquirlas',
        description: 'Lanza múltiples fragmentos de metal en abanico.',
        cooldownSec: 7,
        accent: '#c026d3',
        statBonusType: 'dano',
      },
      {
        id: 'magneto_escudo',
        heroId: 'magneto',
        heroName: 'Magneto',
        name: 'Escudo EM',
        shortLabel: 'Escudo EM',
        description: 'Anillos magenta que mitigan daño entrante.',
        cooldownSec: 11,
        holdable: true,
        accent: '#c026d3',
        statBonusType: 'resistencia',
      },
    ],
  },
  {
    id: 'xavier',
    commandId: 'xavier',
    name: 'Profesor X',
    alias: 'Charles Xavier · MC-SUPERS Beta',
    category: 'beta',
    version: '1.15.0-beta',
    accent: '#06b6d4',
    summary: 'Congelación mental en área, escaneo Cerebro, ráfaga psíquica y aura cyan Cerebro con traje de 4 piezas.',
    serumItem: 'alasmod:suero_xavier',
    suitPieces: ['charles_cerebro', 'charles_saco', 'charles_pantalon', 'charles_zapatos'],
    achievement: 'A mí, mis X-Men',
    previewImage: '/previews/magneto_xavier_3d.png',
    abilities: [
      {
        id: 'xavier_congelacion',
        heroId: 'xavier',
        heroName: 'Profesor X',
        name: 'Congelación Mental',
        shortLabel: 'Congelar',
        description: 'Inmoviliza temporalmente a las entidades dentro del radio.',
        cooldownSec: 12,
        accent: '#06b6d4',
        statBonusType: 'resistencia',
      },
      {
        id: 'xavier_cerebro',
        heroId: 'xavier',
        heroName: 'Profesor X',
        name: 'Escaneo Cerebro',
        shortLabel: 'Cerebro',
        description: 'Resalta entidades cercanas con aura cyan de localización.',
        cooldownSec: 8,
        accent: '#06b6d4',
        statBonusType: 'velocidad',
      },
      {
        id: 'xavier_rafaga',
        heroId: 'xavier',
        heroName: 'Profesor X',
        name: 'Ráfaga Psíquica',
        shortLabel: 'Psíquica',
        description: 'Impacto mental directo que ignora armadura ligera.',
        cooldownSec: 5,
        accent: '#06b6d4',
        statBonusType: 'dano',
      },
    ],
  },
];

export const ALL_ABILITIES: AbilityDef[] = HEROES.flatMap((h) => h.abilities);

export const DEFAULT_LOADOUT: Record<SlotKey, string | null> = {
  Z: 'ciclope_rayo',
  X: 'wolverine_garras',
  C: 'magneto_pulso',
  V: 'xavier_congelacion',
  R: 'rogue_absorber',
  G: 'iceman_deslizar',
  B: 'gambit_carta',
  H: 'arcangel_vuelo',
};

// 23 specific nodes across the 12 core powers as documented in README.md
export const SKILL_NODES: SkillNodeDef[] = [
  { id: 'alas_1', heroId: 'arcangel', heroName: 'Alas', tag: 'alasmod_alas_skill_impulso', name: 'Aleteo Reforzado', description: 'Mayor velocidad vertical al despegar.', xpCost: 4, effectLabel: '+20% impulso' },
  { id: 'alas_2', heroId: 'arcangel', heroName: 'Alas', tag: 'alasmod_alas_skill_planeo', name: 'Estabilidad Aérea', description: 'Reduce el daño por caída al aterrizar.', xpCost: 6, effectLabel: '-40% caída' },
  { id: 'inv_1', heroId: 'invisibilidad', heroName: 'Invisibilidad', tag: 'alasmod_invis_skill_sigilo', name: 'Eco Silencioso', description: 'Atenúa pasos y rango de detección.', xpCost: 4, effectLabel: '-35% aggro' },
  { id: 'inv_2', heroId: 'invisibilidad', heroName: 'Invisibilidad', tag: 'alasmod_invis_skill_emboscada', name: 'Golpe de Sombra', description: 'Bonificación al primer golpe saliendo de sigilo.', xpCost: 7, effectLabel: '+25% daño' },
  { id: 'cic_1', heroId: 'ciclope', heroName: 'Cíclope', tag: 'alasmod_ciclope_skill_alcance', name: 'Foco de Rubí', description: 'Aumenta el alcance del rayo óptico mantenible.', xpCost: 5, effectLabel: '+8 bloques' },
  { id: 'cic_2', heroId: 'ciclope', heroName: 'Cíclope', tag: 'alasmod_ciclope_skill_potencia', name: 'Presión Cinética', description: 'Incrementa empuje y daño sostenido.', xpCost: 8, effectLabel: '+30% empuje' },
  { id: 'wol_1', heroId: 'wolverine', heroName: 'Wolverine', tag: 'alasmod_wolverine_skill_regen', name: 'Factor Curativo', description: 'Acelera regeneración natural fuera de combate.', xpCost: 5, effectLabel: '+Regen II' },
  { id: 'wol_2', heroId: 'wolverine', heroName: 'Wolverine', tag: 'alasmod_wolverine_skill_arma_x', name: 'Garras de Adamantium', description: 'Mejora metálica 3D con chispas y cooldown reducido.', xpCost: 12, effectLabel: 'Arma X' },
  { id: 'jean_1', heroId: 'jean_grey', heroName: 'Jean Grey', tag: 'alasmod_jean_skill_radio', name: 'Onda Telequinética', description: 'Amplía el radio del pulso mental.', xpCost: 5, effectLabel: '+3m radio' },
  { id: 'jean_2', heroId: 'jean_grey', heroName: 'Jean Grey', tag: 'alasmod_jean_skill_fenix', name: 'Cenizas del Fénix', description: 'Reduce el enfriamiento de Ascensión Fénix.', xpCost: 9, effectLabel: '-2.5s CD' },
  { id: 'bes_1', heroId: 'bestia', heroName: 'Bestia', tag: 'alasmod_bestia_skill_salto', name: 'Impulso Felino', description: 'Aumenta altura de salto y agilidad.', xpCost: 4, effectLabel: '+1.5 altura' },
  { id: 'bes_2', heroId: 'bestia', heroName: 'Bestia', tag: 'alasmod_bestia_skill_zarpazo', name: 'Impacto Cobalt', description: 'Mayor radio en el Zarpazo Sísmico.', xpCost: 6, effectLabel: '+2m área' },
  { id: 'ice_1', heroId: 'iceman', heroName: 'Iceman', tag: 'alasmod_iceman_skill_rampa', name: 'Pista Cristalina', description: 'Extiende la duración del hielo generado.', xpCost: 4, effectLabel: '+4s hielo' },
  { id: 'ice_2', heroId: 'iceman', heroName: 'Iceman', tag: 'alasmod_iceman_skill_escarcha', name: 'Núcleo Bajo Cero', description: 'Aumenta la ralentización de Lanza Glacial.', xpCost: 7, effectLabel: 'Lentitud III' },
  { id: 'gam_1', heroId: 'gambit', heroName: 'Gambito', tag: 'alasmod_gambit_skill_recarga', name: 'Mano Rápida', description: 'Reduce el cooldown entre cartas cinéticas.', xpCost: 5, effectLabel: '-0.6s CD' },
  { id: 'gam_2', heroId: 'gambit', heroName: 'Gambito', tag: 'alasmod_gambit_skill_explosion', name: 'Carga Púrpura', description: 'Incrementa el radio de detonación magenta.', xpCost: 8, effectLabel: '+25% radio' },
  { id: 'sha_1', heroId: 'shangchi', heroName: 'Shang-Chi', tag: 'alasmod_shangchi_skill_combo', name: 'Ritmo de Diez Anillos', description: 'Añade energía a cada golpe consecutivo.', xpCost: 5, effectLabel: '+15% combo' },
  { id: 'sha_2', heroId: 'shangchi', heroName: 'Shang-Chi', tag: 'alasmod_shangchi_skill_guardia', name: 'Escudo de Jade', description: 'Extiende la duración de Guardia de Dragón.', xpCost: 7, effectLabel: '+2s escudo' },
  { id: 'mys_1', heroId: 'mystique', heroName: 'Mística', tag: 'alasmod_mystique_skill_alcance', name: 'Lectura Rápida', description: 'Amplía la distancia para copiar entidades o skins.', xpCost: 4, effectLabel: '+6 bloques' },
  { id: 'rog_1', heroId: 'rogue', heroName: 'Rogue', tag: 'alasmod_rogue_skill_duracion', name: 'Retención Esmeralda', description: 'Mantiene el poder absorbido durante más tiempo.', xpCost: 6, effectLabel: '+15s duración' },
  { id: 'rog_2', heroId: 'rogue', heroName: 'Rogue', tag: 'alasmod_rogue_skill_drenaje', name: 'Sifón Dorado', description: 'Aumenta la curación de Toque Drenante.', xpCost: 7, effectLabel: '+2 corazones' },
  { id: 'sup_1', heroId: 'supersoldado', heroName: 'Supersoldado', tag: 'alasmod_super_skill_vigor', name: 'Resistencia de Élite', description: 'Menor desgaste de comida al esprintar.', xpCost: 5, effectLabel: '-30% fatiga' },
  { id: 'sup_2', heroId: 'supersoldado', heroName: 'Supersoldado', tag: 'alasmod_super_skill_choque', name: 'Impacto Táctico', description: 'Empuje adicional durante Carga Táctica.', xpCost: 6, effectLabel: '+35% empuje' },
];

export const GENERAL_STATS = [
  { id: 'vida', name: 'Vida', unit: '♥ extra', perRank: '+2 HP (+1 corazón)' },
  { id: 'dano', name: 'Daño', unit: '% daño', perRank: '+8% daño de habilidad' },
  { id: 'resistencia', name: 'Resistencia', unit: '% mit.', perRank: '+6% mitigación' },
  { id: 'velocidad', name: 'Velocidad', unit: '% vel.', perRank: '+5% movilidad' },
] as const;

export const PREVIEW_ASSETS: PreviewAsset[] = [
  {
    id: 'armaduras',
    title: 'Armaduras X-Men 3D',
    caption: 'Cíclope, Wolverine, Jean Grey, Gambito, Rogue y Bestia con texturas estilo cómic.',
    category: 'modelos',
    src: '/previews/armaduras_xmen_3d.png',
    version: '1.14.0',
    pixelated: false,
  },
  {
    id: 'magneto_xavier',
    title: 'Magneto y Profesor X',
    caption: 'Trajes completos de 4 piezas, capa púrpura ondeante y sueros de la beta MC-SUPERS.',
    category: 'modelos',
    src: '/previews/magneto_xavier_3d.png',
    version: '1.15.0-beta',
    pixelated: false,
  },
  {
    id: 'wolverine_claws',
    title: 'Garras de Wolverine Rediseñadas',
    caption: '4 segmentos curvos hacia la palma, 45% más cortas y proporcionales al brazo.',
    category: 'comparativa',
    src: '/previews/wolverine_claws_compare.png',
    version: '1.15.0-beta',
    pixelated: false,
  },
  {
    id: 'adamantium',
    title: 'Bloque y Garras de Adamantium',
    caption: 'Crafteo 9× lingotes ↔ bloque, ítem garras_adamantium y comparativa visual en Wolverine.',
    category: 'comparativa',
    src: '/previews/adamantium_preview.png',
    version: '1.14.0',
    pixelated: true,
  },
  {
    id: 'bestia',
    title: 'Bestia — Vistas 3D',
    caption: 'Pelaje azul cobalto esculpido y cinturón clásico.',
    category: 'modelos',
    src: '/previews/bestia_3d_vistas.png',
    version: '1.14.0',
    pixelated: false,
  },
  {
    id: 'gambit',
    title: 'Gambito — Vistas 3D',
    caption: 'Gabardina marrón, pecho magenta acanalado y botas azul cobalto.',
    category: 'modelos',
    src: '/previews/gambit_3d_vistas.png',
    version: '1.14.0',
    pixelated: false,
  },
  {
    id: 'iceman',
    title: 'Iceman — Vistas 3D',
    caption: 'Textura glacial translúcida con espinas dorsales y tabla de hielo.',
    category: 'modelos',
    src: '/previews/iceman_3d_vistas.png',
    version: '1.14.0',
    pixelated: false,
  },
  {
    id: 'rogue',
    title: 'Rogue — Vistas 3D',
    caption: 'Chaqueta verde oliva recortada y banda con mechón blanco respetando tu skin.',
    category: 'modelos',
    src: '/previews/rogue_3d_vistas.png',
    version: '1.14.0',
    pixelated: false,
  },
  {
    id: 'mystique',
    title: 'Mística — Vistas 3D',
    caption: 'Apariencia clásica e ícono de habilidad de metamorfosis.',
    category: 'modelos',
    src: '/previews/mystique_3d_vistas.png',
    version: '1.14.0',
    pixelated: false,
  },
  {
    id: 'shangchi',
    title: 'Shang-Chi — Diez Anillos',
    caption: 'Túnica de dragón y los diez anillos orbitando los antebrazos.',
    category: 'modelos',
    src: '/previews/shangchi_3d_vistas.png',
    version: '1.14.0',
    pixelated: false,
  },
  {
    id: 'items_mc',
    title: 'Íconos de Items y Sueros',
    caption: 'Sueros dirigidos, alas, bastón de Gambito, carta cinética, cristal de hielo, cuarzo rubí, cura mutante y gen X.',
    category: 'items',
    src: '/previews/items_minecrafty_preview.png',
    version: '1.14.0',
    pixelated: true,
  },
  {
    id: 'trajes_mc',
    title: 'Íconos de Trajes (4 piezas)',
    caption: 'Sets completos de casco, pechera, pantalón y botas para cada mutante.',
    category: 'items',
    src: '/previews/trajes_iconos_minecrafty_preview.png',
    version: '1.14.0',
    pixelated: true,
  },
  {
    id: 'items_hd',
    title: 'Items Base HD',
    caption: 'Variantes HD de gen X, lingote de adamantium, cuarzo rubí, cristal de hielo, cura mutante y sueros.',
    category: 'items',
    src: '/previews/items_base_hd.png',
    version: '1.11.0',
    pixelated: true,
  },
];

export const FABRIC_DEPENDENCIES = [
  { name: 'Mod Menu', version: '11.0.1', role: 'Acceso rápido a configuración' },
  { name: 'Cloth Config', version: '15.0.140+fabric', role: 'Pantalla de ajustes del HUD y garras' },
  { name: 'Trinkets', version: '3.10.0', role: 'Compatibilidad de ranuras extra' },
  { name: 'Cardinal Components API', version: '6.1.1', role: 'Estado persistente por jugador' },
  { name: 'Pehkui (opcional)', version: '3.8.3+1.14.4-1.21', role: 'Escala vía ScaleCompat (fallback GENERIC_SCALE)' },
];

export const CHANGELOG = [
  {
    version: '1.15.0-beta',
    title: 'MC-SUPERS: MORE THAN HUMAN',
    items: [
      'Garras de Wolverine ~45% más cortas con 4 segmentos curvos hacia la palma y animación viva.',
      'Magneto: vuelo magnético, pulso EM, tormenta de esquirlas, escudo EM magenta, capa púrpura y suero_magneto.',
      'Profesor X: congelación mental en área, escaneo Cerebro, ráfaga psíquica, aura cyan y suero_xavier.',
    ],
  },
  {
    version: '1.14.0',
    title: 'Comics, Dependencias & Adamantium',
    items: [
      'Integración con Mod Menu, Cloth Config, Trinkets, Cardinal Components API y Pehkui.',
      'Bloque de Adamantium (9× lingotes) y mejora permanente garras_adamantium (logro Arma X).',
      'Texturas cómic renovadas para Cíclope, Wolverine, Jean Grey, Gambito, Rogue y Bestia.',
    ],
  },
  {
    version: '1.11.0',
    title: 'Base Universal MC-HEROES',
    items: [
      'Sistema universal de 8 slots (Z, X, C, V, R, G, B, H) + [K] Loadout + [L] Skill Tree.',
      '50 recetas, 21 logros (15 basados en memes y escenas clásicas) y comando /mcheroes.',
      'Compatibilidad con mundos guardados manteniendo el ID interno alasmod.',
    ],
  },
];
