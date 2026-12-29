import { useMemo, useState } from 'react';
import { RotateCcw, Plus, Check } from 'lucide-react';
import {
  ALL_ABILITIES,
  GENERAL_STAT_XP_COSTS,
  GENERAL_STATS,
  SKILL_NODES,
  SLOT_KEYS,
  type SlotKey,
} from '../data/modData';

interface SkillTreeSectionProps {
  loadout: Record<SlotKey, string | null>;
  xpPool: number;
  onAddXp: (amount: number) => void;
  statRanks: Record<string, number>;
  onUpgradeStat: (statId: string, cost: number) => void;
  unlockedNodes: string[];
  onToggleNode: (nodeId: string, cost: number) => void;
  onResetTree: () => void;
}

export function SkillTreeSection({
  loadout,
  xpPool,
  onAddXp,
  statRanks,
  onUpgradeStat,
  unlockedNodes,
  onToggleNode,
  onResetTree,
}: SkillTreeSectionProps) {
  const [activeTab, setActiveTab] = useState<'stats' | 'habilidades'>('stats');
  const [heroFilter, setHeroFilter] = useState<string>('all');

  // Dynamic star bonus from active equipped abilities in the loadout
  const dynamicBonus = useMemo(() => {
    const counts: Record<string, number> = { vida: 0, dano: 0, resistencia: 0, velocidad: 0 };
    for (const slot of SLOT_KEYS) {
      const id = loadout[slot];
      if (!id) continue;
      const ab = ALL_ABILITIES.find((a) => a.id === id);
      if (ab) counts[ab.statBonusType] = (counts[ab.statBonusType] ?? 0) + 1;
    }
    return counts;
  }, [loadout]);

  const heroOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const node of SKILL_NODES) seen.set(node.heroId, node.heroName);
    return Array.from(seen.entries());
  }, []);

  const visibleNodes = useMemo(() => {
    if (heroFilter === 'all') return SKILL_NODES;
    return SKILL_NODES.filter((n) => n.heroId === heroFilter);
  }, [heroFilter]);

  return (
    <section id="skill-tree" className="scroll-mt-24 py-16 border-b border-[#242c44]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Skill Tree Universal <span className="font-mono text-amber-400 text-xl">[L]</span>
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Stats Generales (rangos 0→5 con costo XP [3, 5, 8, 12, 16]) y los 23 nodos específicos
            por habilidad. La bonificación ★ se calcula según los poderes activos en tu Loadout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3.5 py-2 bg-[#131828] border border-[#242c44] rounded-lg text-xs">
            <span className="text-slate-400">XP disponible: </span>
            <span className="font-mono font-bold tabular-nums text-amber-300">{xpPool}</span>
          </div>
          <button
            type="button"
            onClick={() => onAddXp(15)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#192034] hover:bg-[#222b45] text-slate-100 border border-[#2c3654] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            +15 niveles XP
          </button>
          <button
            type="button"
            onClick={onResetTree}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 bg-[#131828] hover:bg-[#1b2238] border border-[#242c44] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar árbol
          </button>
        </div>
      </div>

      {/* Tabs matching README: Stats Generales & Por Habilidad */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-1 p-1 bg-[#131828] border border-[#242c44] rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'stats'
                ? 'bg-amber-400 text-[#0d111d]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Stats Generales (4)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('habilidades')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'habilidades'
                ? 'bg-amber-400 text-[#0d111d]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Por Habilidad ({unlockedNodes.length}/23)
          </button>
        </div>

        {activeTab === 'habilidades' && (
          <select
            value={heroFilter}
            onChange={(e) => setHeroFilter(e.target.value)}
            aria-label="Filtrar nodos por poder"
            className="px-3 py-1.5 text-xs bg-[#131828] border border-[#242c44] rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
          >
            <option value="all">Todos los poderes (23 nodos)</option>
            {heroOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        )}
      </div>

      {activeTab === 'stats' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GENERAL_STATS.map((stat) => {
            const rank = statRanks[stat.id] ?? 0;
            const starBonus = dynamicBonus[stat.id] ?? 0;
            const nextCost = rank < 5 ? GENERAL_STAT_XP_COSTS[rank] : null;
            const canAfford = nextCost !== null && xpPool >= nextCost;

            return (
              <div
                key={stat.id}
                className="p-5 bg-[#131828] border border-[#242c44] rounded-xl flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-100">{stat.name}</h3>
                    <span className="text-xs font-mono tabular-nums text-amber-300">
                      Rango {rank}/5 {starBonus > 0 ? `· ★ +${starBonus}` : ''}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{stat.perRank}</p>

                  {/* Rank bars */}
                  <div className="mt-4 grid grid-cols-5 gap-1.5">
                    {GENERAL_STAT_XP_COSTS.map((cost, idx) => (
                      <div key={cost} className="space-y-1">
                        <div
                          className={`h-2 rounded-sm ${
                            idx < rank ? 'bg-amber-400' : 'bg-[#1f2740]'
                          }`}
                        />
                        <span className="block text-center text-[11px] font-mono tabular-nums text-slate-500">
                          {cost} XP
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#242c44]">
                  <span className="text-xs text-slate-400">
                    {starBonus > 0
                      ? `Sinergia con ${starBonus} ${starBonus === 1 ? 'ataque equipado' : 'ataques equipados'}`
                      : 'Sin ataques de este tipo equipados'}
                  </span>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => nextCost !== null && onUpgradeStat(stat.id, nextCost)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      nextCost === null
                        ? 'bg-[#192034] text-emerald-400 cursor-default'
                        : canAfford
                        ? 'bg-amber-400 text-[#0d111d] hover:bg-amber-300 cursor-pointer'
                        : 'bg-[#192034] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {nextCost === null ? 'Rango máximo' : `Mejorar (${nextCost} XP)`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleNodes.map((node) => {
            const isUnlocked = unlockedNodes.includes(node.id);
            const canBuy = isUnlocked || xpPool >= node.xpCost;
            return (
              <div
                key={node.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-colors ${
                  isUnlocked
                    ? 'bg-[#182138] border-amber-400/70'
                    : 'bg-[#131828] border-[#242c44]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400">{node.heroName}</span>
                    <span className="font-mono tabular-nums text-amber-300">{node.effectLabel}</span>
                  </div>
                  <h4 className="mt-1 text-sm font-semibold text-slate-100">{node.name}</h4>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">{node.description}</p>
                  <p className="mt-2 font-mono text-[11px] text-slate-500 truncate">{node.tag}</p>
                </div>

                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onToggleNode(node.id, node.xpCost)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    isUnlocked
                      ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer'
                      : canBuy
                      ? 'bg-[#1f2842] text-slate-100 hover:bg-amber-400 hover:text-[#0d111d] cursor-pointer'
                      : 'bg-[#151b2e] text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isUnlocked ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Desbloqueado (reembolsar)
                    </>
                  ) : (
                    `Desbloquear (${node.xpCost} XP)`
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
