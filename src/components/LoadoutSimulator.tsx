import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Zap } from 'lucide-react';
import {
  ALL_ABILITIES,
  SLOT_KEYS,
  type AbilityDef,
  type ClothConfigState,
  type SlotKey,
} from '../data/modData';

interface LoadoutSimulatorProps {
  loadout: Record<SlotKey, string | null>;
  onChangeSlot: (slot: SlotKey, abilityId: string | null) => void;
  onReset: () => void;
  clothConfig: ClothConfigState;
  adamantiumUnlocked: boolean;
}

export function LoadoutSimulator({
  loadout,
  onChangeSlot,
  onReset,
  clothConfig,
  adamantiumUnlocked,
}: LoadoutSimulatorProps) {
  const [selectedSlot, setSelectedSlot] = useState<SlotKey>('Z');
  const [cooldowns, setCooldowns] = useState<Partial<Record<SlotKey, number>>>({});
  const [copiedProps, setCopiedProps] = useState(false);

  const abilityMap = useMemo(() => {
    const map = new Map<string, AbilityDef>();
    for (const a of ALL_ABILITIES) map.set(a.id, a);
    return map;
  }, []);

  const getEffectiveCooldown = (ability: AbilityDef) => {
    if (ability.heroId === 'wolverine' && adamantiumUnlocked) {
      return Math.max(1, Number((ability.cooldownSec * 0.7).toFixed(1)));
    }
    return ability.cooldownSec;
  };

  const triggerSlot = (slot: SlotKey) => {
    const abilityId = loadout[slot];
    if (!abilityId) return;
    const ability = abilityMap.get(abilityId);
    if (!ability) return;
    const cd = cooldowns[slot] ?? 0;
    if (cd > 0) return;
    setCooldowns((prev) => ({ ...prev, [slot]: getEffectiveCooldown(ability) }));
  };

  useEffect(() => {
    const hasActive = Object.values(cooldowns).some((v) => (v ?? 0) > 0);
    if (!hasActive) return;
    const timer = window.setInterval(() => {
      setCooldowns((prev) => {
        const next: Partial<Record<SlotKey, number>> = {};
        for (const key of SLOT_KEYS) {
          const val = (prev[key] ?? 0) - 0.1;
          next[key] = val > 0.05 ? Number(val.toFixed(1)) : 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [cooldowns]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const upper = e.key.toUpperCase() as SlotKey;
      if (SLOT_KEYS.includes(upper)) {
        triggerSlot(upper);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const propertiesContent = useMemo(() => {
    const lines = [
      '# MC-HEROES — config/mc_heroes_slots.properties',
      '# Generado desde el companion web Alas de Arcángel',
      ...SLOT_KEYS.map((slot) => `slot.${slot}=${loadout[slot] ?? 'none'}`),
      '',
      '# Opciones Cloth Config',
      `showAbilityHud=${clothConfig.showAbilityHud}`,
      `showComicClawTint=${clothConfig.showComicClawTint}`,
      `compactHudLabels=${clothConfig.compactHudLabels}`,
    ];
    return lines.join('\n');
  }, [loadout, clothConfig]);

  const handleCopyProps = () => {
    navigator.clipboard?.writeText(propertiesContent).catch(() => {});
    setCopiedProps(true);
    setTimeout(() => setCopiedProps(false), 1600);
  };

  const handleDownloadProps = () => {
    const blob = new Blob([propertiesContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mc_heroes_slots.properties';
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeAbility = loadout[selectedSlot] ? abilityMap.get(loadout[selectedSlot]!) : undefined;

  return (
    <section id="loadout" className="scroll-mt-24 py-16 border-b border-[#242c44]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Loadout Universal <span className="font-mono text-amber-400 text-xl">[K]</span>
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Asigna cualquier ataque a las teclas Z, X, C, V, R, G, B y H. Pulsa esas teclas en tu
            teclado o haz clic en probar para simular los enfriamientos en vivo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 bg-[#131828] hover:bg-[#1b2238] border border-[#242c44] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar
          </button>
          <button
            type="button"
            onClick={handleCopyProps}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#192034] hover:bg-[#222b45] border border-[#2c3654] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedProps ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copiar .properties
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadProps}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-amber-400 text-[#0d111d] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar config
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left-edge HUD simulation */}
        <div className="lg:col-span-4 bg-[#0b0f1a] border border-[#242c44] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
              <span>Vista previa del HUD izquierdo</span>
              <span className="font-mono">
                {clothConfig.showAbilityHud ? 'Visible' : 'Oculto'}
              </span>
            </div>

            {clothConfig.showAbilityHud ? (
              <div className="space-y-1.5">
                {SLOT_KEYS.map((slot) => {
                  const ab = loadout[slot] ? abilityMap.get(loadout[slot]!) : undefined;
                  const cd = cooldowns[slot] ?? 0;
                  const maxCd = ab ? getEffectiveCooldown(ab) : 1;
                  const ratio = cd > 0 ? Math.min(100, (cd / maxCd) * 100) : 0;

                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => triggerSlot(slot)}
                      className="w-full text-left relative overflow-hidden flex items-center justify-between px-3 py-2 bg-[#131828] border border-[#242c44] hover:border-slate-500 rounded-md transition-colors cursor-pointer"
                    >
                      {cd > 0 && (
                        <div
                          className="absolute inset-y-0 left-0 bg-amber-400/20 pointer-events-none"
                          style={{ width: `${ratio}%` }}
                        />
                      )}
                      <div className="relative flex items-center gap-2.5 min-w-0">
                        <span className="w-5 h-5 flex items-center justify-center text-xs font-mono font-bold bg-[#1d253d] text-amber-300 rounded shrink-0">
                          {slot}
                        </span>
                        <span className="text-xs font-medium text-slate-100 truncate">
                          {ab
                            ? clothConfig.compactHudLabels
                              ? ab.shortLabel
                              : `${ab.heroName}: ${ab.shortLabel}`
                            : 'Vacío'}
                        </span>
                      </div>
                      <span className="relative text-xs font-mono tabular-nums text-slate-400 shrink-0">
                        {cd > 0 ? `${cd.toFixed(1)}s` : ab?.holdable ? 'Mantener' : 'Listo'}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 px-4 text-center border border-dashed border-[#2c3654] rounded-lg">
                <p className="text-xs text-slate-400">
                  showAbilityHud está desactivado en Cloth Config.
                </p>
              </div>
            )}
          </div>

          <p className="mt-4 pt-3 border-t border-[#1e263b] text-xs text-slate-400">
            Atajos fijos del mod: <span className="font-mono text-slate-200">[K]</span> Loadout ·{' '}
            <span className="font-mono text-slate-200">[L]</span> Skill Tree
            {adamantiumUnlocked && clothConfig.showComicClawTint
              ? ' · Tinte Adamantium activo'
              : ''}
          </p>
        </div>

        {/* Right: Slot grid + ability selector */}
        <div className="lg:col-span-8 bg-[#131828] border border-[#242c44] rounded-xl p-6 flex flex-col gap-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SLOT_KEYS.map((slot) => {
              const ab = loadout[slot] ? abilityMap.get(loadout[slot]!) : undefined;
              const isSelected = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1d253d] border-amber-400'
                      : 'bg-[#0f1422] border-[#242c44] hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-amber-300">{slot}</span>
                    {ab && (
                      <span
                        className="w-2 h-2 rounded-sm"
                        style={{ backgroundColor: ab.accent }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-2 text-xs font-medium text-slate-100 truncate">
                    {ab ? ab.shortLabel : 'Sin asignar'}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {ab ? ab.heroName : 'Slot libre'}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="pt-5 border-t border-[#242c44]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Configurando slot <span className="font-mono text-amber-400">[{selectedSlot}]</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {activeAbility
                    ? `${activeAbility.heroName} — ${activeAbility.name} (${getEffectiveCooldown(activeAbility)}s CD)`
                    : 'Selecciona una habilidad de la lista inferior.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {activeAbility && (
                  <button
                    type="button"
                    onClick={() => triggerSlot(selectedSlot)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-amber-400 text-[#0d111d] hover:bg-amber-300 rounded-md transition-colors cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Probar ataque
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onChangeSlot(selectedSlot, null)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-[#192034] rounded-md transition-colors cursor-pointer"
                >
                  Vaciar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
              {ALL_ABILITIES.map((ability) => {
                const isAssigned = loadout[selectedSlot] === ability.id;
                return (
                  <button
                    key={ability.id}
                    type="button"
                    onClick={() => onChangeSlot(selectedSlot, ability.id)}
                    className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                      isAssigned
                        ? 'bg-[#1d253d] border-amber-400 text-white'
                        : 'bg-[#0f1422] border-[#242c44] hover:border-slate-500 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">{ability.name}</span>
                      <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                        {getEffectiveCooldown(ability)}s
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {ability.heroName}
                      {ability.holdable ? ' · Mantenible' : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
