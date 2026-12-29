import { useMemo, useState } from 'react';
import { Check, Copy, Search, Plus } from 'lucide-react';
import { HEROES, type HeroCategory, type HeroDef, type SlotKey } from '../data/modData';

interface HeroesCatalogProps {
  onEquipAbility: (abilityId: string, slot: SlotKey) => void;
  nextFreeSlot: SlotKey;
}

const FILTER_TABS: { id: HeroCategory; label: string }[] = [
  { id: 'all', label: 'Todos (14)' },
  { id: 'xmen', label: 'X-Men' },
  { id: 'beta', label: 'Beta 1.15' },
  { id: 'especial', label: 'Especiales' },
];

export function HeroesCatalog({ onEquipAbility, nextFreeSlot }: HeroesCatalogProps) {
  const [filter, setFilter] = useState<HeroCategory>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('wolverine');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [equippedFeedback, setEquippedFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HEROES.filter((hero) => {
      if (filter !== 'all' && hero.category !== filter) return false;
      if (!q) return true;
      return (
        hero.name.toLowerCase().includes(q) ||
        hero.alias.toLowerCase().includes(q) ||
        hero.summary.toLowerCase().includes(q) ||
        hero.abilities.some((a) => a.name.toLowerCase().includes(q))
      );
    });
  }, [filter, query]);

  const selectedHero: HeroDef | undefined =
    filtered.find((h) => h.id === selectedId) ?? filtered[0] ?? HEROES[0];

  const handleCopyCommand = (hero: HeroDef) => {
    const cmd = `/mcheroes dar @s ${hero.commandId}`;
    navigator.clipboard?.writeText(cmd).catch(() => {});
    setCopiedId(hero.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleEquip = (abilityId: string) => {
    onEquipAbility(abilityId, nextFreeSlot);
    setEquippedFeedback(abilityId);
    setTimeout(() => setEquippedFeedback(null), 1400);
  };

  return (
    <section id="poderes" className="scroll-mt-24 py-16 border-b border-[#242c44]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Poderes y Mutaciones
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            12 poderes base de MC-HEROES más Magneto y Profesor X de la beta MC-SUPERS (1.15.0-beta).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#131828] border border-[#242c44] rounded-lg">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-amber-400 text-[#0d111d]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar mutante o ataque..."
              className="w-56 pl-9 pr-3 py-1.5 text-xs bg-[#131828] border border-[#242c44] rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 px-6 text-center bg-[#131828] border border-[#242c44] rounded-xl">
          <p className="text-sm text-slate-300">No se encontraron poderes con ese filtro.</p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium bg-amber-400 text-[#0d111d] rounded-lg hover:bg-amber-300 transition-colors cursor-pointer"
          >
            Mostrar todos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left list */}
          <div className="lg:col-span-5 divide-y divide-[#242c44] border border-[#242c44] rounded-xl bg-[#131828] overflow-hidden">
            {filtered.map((hero) => {
              const isSelected = selectedHero?.id === hero.id;
              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => setSelectedId(hero.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                    isSelected ? 'bg-[#1b2238]' : 'hover:bg-[#171d30]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-sm shrink-0"
                        style={{ backgroundColor: hero.accent }}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-slate-100 truncate">
                        {hero.name}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400 truncate">
                      {hero.alias} · {hero.abilities.length}{' '}
                      {hero.abilities.length === 1 ? 'ataque' : 'ataques'}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                    {hero.version}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right detail view */}
          {selectedHero && (
            <div className="lg:col-span-7 bg-[#131828] border border-[#242c44] rounded-xl overflow-hidden">
              {selectedHero.previewImage && (
                <div className="bg-[#0b0f1a] border-b border-[#242c44] aspect-[16/7] w-full flex items-center justify-center p-4">
                  <img
                    src={selectedHero.previewImage}
                    alt={`Vista 3D de ${selectedHero.name}`}
                    referrerPolicy="no-referrer"
                    className={`max-h-full max-w-full object-contain ${
                      selectedHero.pixelated ? 'pixelated' : ''
                    }`}
                  />
                </div>
              )}

              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#242c44]">
                  <div>
                    <p className="text-xs text-slate-400">
                      {selectedHero.alias} · v{selectedHero.version}
                      {selectedHero.achievement ? ` · Logro: «${selectedHero.achievement}»` : ''}
                    </p>
                    <h3 className="mt-1 text-2xl font-bold text-slate-50">
                      {selectedHero.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyCommand(selectedHero)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#192034] hover:bg-[#222b45] text-slate-100 border border-[#2c3654] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === selectedHero.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Comando copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        Copiar /mcheroes dar
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {selectedHero.summary}
                </p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pb-5 border-b border-[#242c44]">
                  <div>
                    <span className="text-slate-400">Piezas de traje</span>
                    <p className="mt-1 text-slate-200 leading-relaxed">
                      {selectedHero.suitPieces.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Identificadores</span>
                    <p className="mt-1 font-mono text-slate-200 leading-relaxed">
                      {selectedHero.serumItem ?? selectedHero.linkedItem ?? `alasmod:${selectedHero.commandId}`}
                      {selectedHero.serumItem && selectedHero.linkedItem
                        ? ` · ${selectedHero.linkedItem}`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-slate-100">
                      Habilidades equipables
                    </h4>
                    <span className="text-xs text-slate-400 font-mono">
                      Siguiente slot libre: [{nextFreeSlot}]
                    </span>
                  </div>

                  <div className="divide-y divide-[#242c44] border border-[#242c44] rounded-lg overflow-hidden">
                    {selectedHero.abilities.map((ability) => (
                      <div
                        key={ability.id}
                        className="p-3.5 bg-[#0f1422] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
                            <span>{ability.name}</span>
                            {ability.holdable && (
                              <span className="text-xs font-normal text-amber-300">
                                · Mantenible
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {ability.description} · Enfriamiento{' '}
                            <span className="font-mono tabular-nums text-slate-300">
                              {ability.cooldownSec}s
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleEquip(ability.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1b2238] hover:bg-amber-400 hover:text-[#0d111d] text-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {equippedFeedback === ability.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Equipado
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              Asignar a [{nextFreeSlot}]
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
