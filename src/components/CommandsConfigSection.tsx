import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  CHANGELOG,
  FABRIC_DEPENDENCIES,
  HEROES,
  type ClothConfigState,
} from '../data/modData';

interface CommandsConfigSectionProps {
  clothConfig: ClothConfigState;
  onUpdateClothConfig: (next: ClothConfigState) => void;
}

export function CommandsConfigSection({
  clothConfig,
  onUpdateClothConfig,
}: CommandsConfigSectionProps) {
  const [action, setAction] = useState<'dar' | 'quitar' | 'lista'>('dar');
  const [targetPlayer, setTargetPlayer] = useState('@s');
  const [selectedHeroCmd, setSelectedHeroCmd] = useState('magneto');
  const [copied, setCopied] = useState(false);

  const generatedCommand = useMemo(() => {
    if (action === 'lista') return '/mcheroes lista';
    return `/mcheroes ${action} ${targetPlayer.trim() || '@s'} ${selectedHeroCmd}`;
  }, [action, targetPlayer, selectedHeroCmd]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(generatedCommand).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section id="comandos" className="scroll-mt-24 py-16">
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
          Comandos, Cloth Config y Versiones
        </h2>
        <p className="mt-2 text-sm text-slate-400 max-w-2xl">
          Genera comandos /mcheroes para pruebas en Minecraft 1.21.1, ajusta las opciones de Mod Menu
          que actualizan en vivo la vista previa del HUD y revisa las dependencias Fabric.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
        {/* Command builder */}
        <div className="lg:col-span-7 bg-[#131828] border border-[#242c44] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-base font-semibold text-slate-100">Constructor de comandos</h3>
            <p className="mt-1 text-xs text-slate-400">
              Subcomandos oficiales: lista, dar y quitar.
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Acción</label>
                <div className="flex gap-1 p-1 bg-[#0f1422] border border-[#242c44] rounded-lg">
                  {(['dar', 'quitar', 'lista'] as const).map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => setAction(op)}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        action === op
                          ? 'bg-amber-400 text-[#0d111d]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="mc-player" className="block text-xs text-slate-400 mb-1.5">
                  Jugador / Selector
                </label>
                <input
                  id="mc-player"
                  type="text"
                  disabled={action === 'lista'}
                  value={targetPlayer}
                  onChange={(e) => setTargetPlayer(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-[#0f1422] border border-[#242c44] rounded-lg text-slate-100 disabled:opacity-40 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label htmlFor="mc-hero" className="block text-xs text-slate-400 mb-1.5">
                  Mutación / Poder
                </label>
                <select
                  id="mc-hero"
                  disabled={action === 'lista'}
                  value={selectedHeroCmd}
                  onChange={(e) => setSelectedHeroCmd(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#0f1422] border border-[#242c44] rounded-lg text-slate-100 disabled:opacity-40 focus:outline-none focus:border-amber-400"
                >
                  {HEROES.map((hero) => (
                    <option key={hero.id} value={hero.commandId}>
                      {hero.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-[#0b0f1a] border border-[#242c44] rounded-lg">
            <code className="text-xs sm:text-sm font-mono text-amber-300 break-all">
              {generatedCommand}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#192034] hover:bg-[#222b45] text-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar
                </>
              )}
            </button>
          </div>
        </div>

        {/* Cloth Config switches */}
        <div className="lg:col-span-5 bg-[#131828] border border-[#242c44] rounded-xl p-6">
          <h3 className="text-base font-semibold text-slate-100">Cloth Config (Mod Menu)</h3>
          <p className="mt-1 text-xs text-slate-400">
            Estos ajustes sincronizan en vivo con la vista previa del HUD en la sección Loadout.
          </p>

          <div className="mt-5 divide-y divide-[#242c44]">
            {[
              {
                key: 'showAbilityHud' as const,
                label: 'showAbilityHud',
                desc: 'Muestra u oculta el panel lateral de habilidades.',
              },
              {
                key: 'showComicClawTint' as const,
                label: 'showComicClawTint',
                desc: 'Aplica tinte metálico cómic a las garras de Adamantium.',
              },
              {
                key: 'compactHudLabels' as const,
                label: 'compactHudLabels',
                desc: 'Muestra etiquetas cortas en lugar de «Héroe: Ataque».',
              },
            ].map((item) => {
              const checked = clothConfig[item.key];
              return (
                <div key={item.key} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-medium text-slate-100">{item.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() =>
                      onUpdateClothConfig({ ...clothConfig, [item.key]: !checked })
                    }
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                      checked ? 'bg-amber-400' : 'bg-[#242c44]'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-[#0d111d] transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dependencies & Changelog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-[#131828] border border-[#242c44] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#242c44]">
            <h3 className="text-base font-semibold text-slate-100">Dependencias Fabric 1.21.1</h3>
          </div>
          <div className="divide-y divide-[#242c44]">
            {FABRIC_DEPENDENCIES.map((dep) => (
              <div key={dep.name} className="px-5 py-3 flex items-center justify-between gap-4 text-xs">
                <div className="min-w-0">
                  <p className="font-medium text-slate-100">{dep.name}</p>
                  <p className="text-slate-400 mt-0.5">{dep.role}</p>
                </div>
                <span className="font-mono tabular-nums text-amber-300 shrink-0">
                  {dep.version}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#131828] border border-[#242c44] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#242c44]">
            <h3 className="text-base font-semibold text-slate-100">Historial de versiones</h3>
          </div>
          <div className="divide-y divide-[#242c44]">
            {CHANGELOG.map((rel) => (
              <div key={rel.version} className="px-5 py-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-100">{rel.title}</h4>
                  <span className="font-mono text-xs tabular-nums text-amber-300 shrink-0">
                    v{rel.version}
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-slate-400 leading-relaxed list-disc pl-4">
                  {rel.items.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
