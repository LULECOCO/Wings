import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LOADOUT,
  SLOT_KEYS,
  type ClothConfigState,
  type SlotKey,
} from './data/modData';
import { HeroesCatalog } from './components/HeroesCatalog';
import { CyclopsSimulator } from './components/CyclopsSimulator';
import { LoadoutSimulator } from './components/LoadoutSimulator';
import { SkillTreeSection } from './components/SkillTreeSection';
import { PreviewGallery } from './components/PreviewGallery';
import { CommandsConfigSection } from './components/CommandsConfigSection';

const STORAGE_KEY = 'mc_heroes_companion_v1';

interface SavedState {
  loadout: Record<SlotKey, string | null>;
  xpPool: number;
  statRanks: Record<string, number>;
  unlockedNodes: string[];
  clothConfig: ClothConfigState;
}

const DEFAULT_STATE: SavedState = {
  loadout: DEFAULT_LOADOUT,
  xpPool: 30,
  statRanks: { vida: 1, dano: 2, resistencia: 0, velocidad: 1 },
  unlockedNodes: ['cic_1', 'wol_2'],
  clothConfig: {
    showAbilityHud: true,
    showComicClawTint: true,
    compactHudLabels: false,
  },
};

function loadInitialState(): SavedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      loadout: { ...DEFAULT_LOADOUT, ...(parsed.loadout ?? {}) },
      xpPool: typeof parsed.xpPool === 'number' ? parsed.xpPool : DEFAULT_STATE.xpPool,
      statRanks: parsed.statRanks ?? DEFAULT_STATE.statRanks,
      unlockedNodes: Array.isArray(parsed.unlockedNodes)
        ? parsed.unlockedNodes
        : DEFAULT_STATE.unlockedNodes,
      clothConfig: {
        ...DEFAULT_STATE.clothConfig,
        ...(parsed.clothConfig ?? {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<SavedState>(loadInitialState);
  const [visorFilterActive, setVisorFilterActive] = useState(false);
  const [cyclopsFiring, setCyclopsFiring] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const nextFreeSlot: SlotKey = useMemo(() => {
    const empty = SLOT_KEYS.find((k) => !state.loadout[k]);
    return empty ?? 'H';
  }, [state.loadout]);

  const handleChangeSlot = (slot: SlotKey, abilityId: string | null) => {
    setState((prev) => ({
      ...prev,
      loadout: { ...prev.loadout, [slot]: abilityId },
    }));
  };

  const handleResetLoadout = () => {
    setState((prev) => ({ ...prev, loadout: DEFAULT_LOADOUT }));
  };

  const handleAddXp = (amount: number) => {
    setState((prev) => ({ ...prev, xpPool: prev.xpPool + amount }));
  };

  const handleUpgradeStat = (statId: string, cost: number) => {
    setState((prev) => {
      const current = prev.statRanks[statId] ?? 0;
      if (current >= 5 || prev.xpPool < cost) return prev;
      return {
        ...prev,
        xpPool: prev.xpPool - cost,
        statRanks: { ...prev.statRanks, [statId]: current + 1 },
      };
    });
  };

  const handleToggleNode = (nodeId: string, cost: number) => {
    setState((prev) => {
      const exists = prev.unlockedNodes.includes(nodeId);
      if (exists) {
        return {
          ...prev,
          xpPool: prev.xpPool + cost,
          unlockedNodes: prev.unlockedNodes.filter((id) => id !== nodeId),
        };
      }
      if (prev.xpPool < cost) return prev;
      return {
        ...prev,
        xpPool: prev.xpPool - cost,
        unlockedNodes: [...prev.unlockedNodes, nodeId],
      };
    });
  };

  const handleResetTree = () => {
    setState((prev) => ({
      ...prev,
      xpPool: 45,
      statRanks: { vida: 0, dano: 0, resistencia: 0, velocidad: 0 },
      unlockedNodes: [],
    }));
  };

  const handleUpdateClothConfig = (next: ClothConfigState) => {
    setState((prev) => ({ ...prev, clothConfig: next }));
  };

  return (
    <div className="min-h-screen bg-[#0d111d] text-slate-100">
      {/* Global ruby-quartz visor filter overlay (pointer-events-none) */}
      {(visorFilterActive || cyclopsFiring) && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 pointer-events-none transition-opacity duration-150"
          style={{
            background: cyclopsFiring
              ? 'radial-gradient(circle at center, rgba(220,38,38,0.10), rgba(153,27,27,0.34))'
              : 'rgba(185,28,28,0.14)',
          }}
        />
      )}

      {/* Top Bar — 3 zones */}
      <header className="sticky top-0 z-40 bg-[#0d111d]/95 backdrop-blur-sm border-b border-[#242c44]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#inicio"
            className="text-lg font-extrabold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
          >
            Alas de Arcángel
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#poderes" className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0">
              Poderes
            </a>
            <a href="#ciclope-visor" className="hover:text-red-300 transition-colors whitespace-nowrap shrink-0">
              Cíclope
            </a>
            <a href="#loadout" className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0">
              Loadout
            </a>
            <a href="#skill-tree" className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0">
              Skill Tree
            </a>
            <a href="#galeria" className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0">
              Galería
            </a>
          </nav>

          <a
            href="#loadout"
            className="px-4 py-2 text-xs font-semibold bg-amber-400 text-[#0d111d] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Simular Loadout
          </a>
        </div>
      </header>

      <main id="inicio" className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Hero Split */}
        <section className="py-12 sm:py-16 border-b border-[#242c44]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs text-slate-400">
                MC-HEROES · Minecraft 1.21.1 Fabric · Beta 1.15.0 (MC-SUPERS)
              </p>
              <h1
                className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-50 leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Compañero web de Alas de Arcángel
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Explora las mutaciones, planifica tu configuración de 8 slots universales, prueba el
                Skill Tree con costos de XP reales y consulta las vistas 3D del mod.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#loadout"
                  className="px-5 py-2.5 text-sm font-semibold bg-amber-400 text-[#0d111d] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Abrir Loadout [K]
                </a>
                <a
                  href="#galeria"
                  className="px-5 py-2.5 text-sm font-medium text-slate-100 bg-[#131828] hover:bg-[#1b2238] border border-[#242c44] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Ver renders 3D
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#0b0f1a] border border-[#242c44] rounded-xl overflow-hidden flex items-center justify-center p-5 min-h-[260px]">
              <img
                src="/previews/armaduras_xmen_3d.png"
                alt="Vistas 3D de armaduras X-Men de MC-HEROES: Cíclope, Wolverine, Jean Grey, Gambito, Rogue y Bestia"
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-[340px] object-contain"
              />
            </div>
          </div>

          {/* 4-column mod facts strip below hero split */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 border border-[#242c44] rounded-xl bg-[#131828] divide-y lg:divide-y-0 lg:divide-x divide-[#242c44] overflow-hidden">
            {[
              { label: 'Mutaciones y poderes', value: '12 + 2', sub: 'Incluye Magneto y Profesor X' },
              { label: 'Slots universales', value: '8 teclas', sub: 'Z, X, C, V, R, G, B, H' },
              { label: 'Árbol de habilidades', value: '23 nodos', sub: '4 stats generales (0→5)' },
              { label: 'Contenido del mod', value: '50 recetas', sub: '21 logros · ID alasmod' },
            ].map((item) => (
              <div key={item.label} className="p-5">
                <p className="text-xs text-slate-400">{item.label}</p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-50">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-slate-400">{item.sub}</p>
              </div>
            ))}
          </div>
        </section>

        <HeroesCatalog
          onEquipAbility={(abilityId, slot) => handleChangeSlot(slot, abilityId)}
          nextFreeSlot={nextFreeSlot}
        />

        <CyclopsSimulator
          damageRank={state.statRanks.dano ?? 0}
          hasFocoRubi={state.unlockedNodes.includes('cic_1')}
          hasPresionCinetica={state.unlockedNodes.includes('cic_2')}
          visorFilterActive={visorFilterActive}
          onVisorFilterChange={setVisorFilterActive}
          onFiringChange={setCyclopsFiring}
        />

        <LoadoutSimulator
          loadout={state.loadout}
          onChangeSlot={handleChangeSlot}
          onReset={handleResetLoadout}
          clothConfig={state.clothConfig}
          adamantiumUnlocked={state.unlockedNodes.includes('wol_2')}
        />

        <SkillTreeSection
          loadout={state.loadout}
          xpPool={state.xpPool}
          onAddXp={handleAddXp}
          statRanks={state.statRanks}
          onUpgradeStat={handleUpgradeStat}
          unlockedNodes={state.unlockedNodes}
          onToggleNode={handleToggleNode}
          onResetTree={handleResetTree}
        />

        <PreviewGallery />

        <CommandsConfigSection
          clothConfig={state.clothConfig}
          onUpdateClothConfig={handleUpdateClothConfig}
        />
      </main>

      <footer className="border-t border-[#242c44] py-8 mt-4">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            MC-HEROES · Alas de Arcángel (ID interno <span className="font-mono text-slate-300">alasmod</span>) · Minecraft 1.21.1 Fabric
          </p>
          <p>
            El archivo fuente Java <span className="font-mono text-slate-300">alas_arcangel.zip</span> se compila externamente mediante GitHub Actions.
          </p>
        </div>
      </footer>
    </div>
  );
}
