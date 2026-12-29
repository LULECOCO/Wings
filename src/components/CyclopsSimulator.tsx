import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Eye, Flame, RotateCcw, Zap } from 'lucide-react';

interface CyclopsSimulatorProps {
  damageRank: number;
  hasFocoRubi: boolean;
  hasPresionCinetica: boolean;
  visorFilterActive: boolean;
  onVisorFilterChange: (active: boolean) => void;
  onFiringChange: (firing: boolean) => void;
}

interface TargetDummy {
  id: string;
  name: string;
  maxHp: number;
  hp: number;
  hitFlash: number;
}

const INITIAL_TARGETS: TargetDummy[] = [
  { id: 'zombie', name: 'Zombi', maxHp: 20, hp: 20, hitFlash: 0 },
  { id: 'iron_golem', name: 'Gólem de Hierro', maxHp: 100, hp: 100, hitFlash: 0 },
  { id: 'sentinel', name: 'Objetivo de Prueba', maxHp: 60, hp: 60, hitFlash: 0 },
];

export function CyclopsSimulator({
  damageRank,
  hasFocoRubi,
  hasPresionCinetica,
  visorFilterActive,
  onVisorFilterChange,
  onFiringChange,
}: CyclopsSimulatorProps) {
  const [beamStyle, setBeamStyle] = useState<'comic' | 'line'>('comic');
  const [beamWidthX, setBeamWidthX] = useState(1.6); // multiplier for horizontal spread (blocks)
  const [baseDps, setBaseDps] = useState(12); // HP/s (6 hearts/s)
  const [isFiring, setIsFiring] = useState(false);
  const [burstActive, setBurstActive] = useState(false);
  const [burstCooldown, setBurstCooldown] = useState(0);
  const [targetIdx, setTargetIdx] = useState(2);
  const [targets, setTargets] = useState<TargetDummy[]>(INITIAL_TARGETS);
  const [totalDamage, setTotalDamage] = useState(0);
  const [hitCount, setHitCount] = useState(0);
  const [copiedSpec, setCopiedSpec] = useState(false);
  const fireTimerRef = useRef<number | null>(null);

  const effectiveRange = hasFocoRubi ? 32 : 24;
  const effectiveDps = useMemo(() => {
    const rankMult = 1 + damageRank * 0.08;
    const nodeMult = hasPresionCinetica ? 1.3 : 1;
    return Number((baseDps * rankMult * nodeMult).toFixed(1));
  }, [baseDps, damageRank, hasPresionCinetica]);

  const currentTarget = targets[targetIdx] ?? targets[0];

  useEffect(() => {
    onFiringChange(isFiring || burstActive);
  }, [isFiring, burstActive, onFiringChange]);

  // Continuous tick damage simulation (4 ticks/sec visual feel, matching Minecraft 20tps / 5-tick hurt window)
  useEffect(() => {
    if (!isFiring) {
      if (fireTimerRef.current !== null) {
        window.clearInterval(fireTimerRef.current);
        fireTimerRef.current = null;
      }
      return;
    }

    const damagePerTick = effectiveDps * 0.2;
    const applyHit = () => {
      setTargets((prev) =>
        prev.map((t, i) => {
          if (i !== targetIdx) return t;
          const nextHp = t.hp <= 0 ? 0 : Math.max(0, Number((t.hp - damagePerTick).toFixed(1)));
          return { ...t, hp: nextHp, hitFlash: 1 };
        })
      );
      setTotalDamage((d) => Number((d + damagePerTick).toFixed(1)));
      setHitCount((c) => c + 1);
    };

    applyHit();
    fireTimerRef.current = window.setInterval(applyHit, 200);
    return () => {
      if (fireTimerRef.current !== null) {
        window.clearInterval(fireTimerRef.current);
        fireTimerRef.current = null;
      }
    };
  }, [isFiring, targetIdx, effectiveDps]);

  // Clear hit flash smoothly
  useEffect(() => {
    const anyFlash = targets.some((t) => t.hitFlash > 0);
    if (!anyFlash) return;
    const timer = window.setTimeout(() => {
      setTargets((prev) => prev.map((t) => ({ ...t, hitFlash: 0 })));
    }, 120);
    return () => window.clearTimeout(timer);
  }, [targets]);

  // Burst cooldown timer
  useEffect(() => {
    if (burstCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setBurstCooldown((prev) => {
        const next = Number((prev - 0.1).toFixed(1));
        return next > 0 ? next : 0;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [burstCooldown]);

  const handleBurst = () => {
    if (burstCooldown > 0) return;
    const burstDmg = Number((effectiveDps * 1.4).toFixed(1));
    setBurstActive(true);
    setBurstCooldown(10);
    setTargets((prev) =>
      prev.map((t, i) =>
        i === targetIdx
          ? { ...t, hp: Math.max(0, Number((t.hp - burstDmg).toFixed(1))), hitFlash: 1 }
          : t
      )
    );
    setTotalDamage((d) => Number((d + burstDmg).toFixed(1)));
    setHitCount((c) => c + 1);
    window.setTimeout(() => setBurstActive(false), 380);
  };

  const handleResetTargets = () => {
    setIsFiring(false);
    setBurstActive(false);
    setTargets(INITIAL_TARGETS);
    setTotalDamage(0);
    setHitCount(0);
  };

  const javaFixSnippet = useMemo(
    () => `// Especificación de corrección — Cíclope (Minecraft 1.21.1 Fabric)
// 1) Daño real por tick (sin depender solo de partículas)
//    Cada 4 ticks (0.2s): daño = ${(effectiveDps * 0.2).toFixed(1)}f (${effectiveDps.toFixed(1)} DPS)
//    entity.damage(world.getDamageSources().indirectMagic(player, player), dmg);
//    (o daño propio cinético + setVelocity de empuje en dirección lookVec)
//
// 2) Hitbox y render estilo cómic más ancho en X (cinta horizontal)
//    Alcance: ${effectiveRange} bloques
//    Semi-ancho horizontal (X/lateral): ${beamWidthX.toFixed(1)}f bloques
//    Semi-alto vertical (Y): 0.35f bloques
//    Construir Box expandida perpendicular a lookVec (cross con upVec)
//    Renderizar 2 quads cruzados + núcleo blanco-rosado + halo rojo #ff2238
//
// 3) Filtro rojo de visor en HUD (HudRenderCallback / InGameHudMixin)
//    Solo si el jugador tiene poder Cíclope o está disparando rayo óptico
//    context.fill(0, 0, scaledWidth, scaledHeight, 0x2E_CC1020);
//    + viñeta roja intensa en bordes mientras mantiene la tecla del rayo`,
    [effectiveDps, effectiveRange, beamWidthX]
  );

  const handleCopySpec = () => {
    navigator.clipboard?.writeText(javaFixSnippet).catch(() => {});
    setCopiedSpec(true);
    setTimeout(() => setCopiedSpec(false), 1800);
  };

  const activeBeam = isFiring || burstActive;
  const beamHalfSpreadPx = beamStyle === 'comic' ? Math.round(18 * beamWidthX) : 3;
  const beamStartHalfPx = beamStyle === 'comic' ? 7 : 3;
  const hpPct = currentTarget.maxHp > 0 ? (currentTarget.hp / currentTarget.maxHp) * 100 : 0;

  return (
    <section id="ciclope-visor" className="scroll-mt-24 py-16 border-b border-[#242c44]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Simulador de Cíclope (Visor Óptico)
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Prueba el rayo óptico en formato cómic ancho en X, el filtro rojo de cuarzo rubí en
            pantalla y el daño continuo por tick para ajustar los valores del mod.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onVisorFilterChange(!visorFilterActive)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              visorFilterActive
                ? 'bg-red-500/20 border-red-400/70 text-red-200'
                : 'bg-[#131828] border-[#242c44] text-slate-300 hover:bg-[#1b2238]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Filtro rojo: {visorFilterActive ? 'Activo' : 'Apagado'}
          </button>

          <button
            type="button"
            onClick={handleCopySpec}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#192034] hover:bg-[#222b45] text-slate-100 border border-[#2c3654] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedSpec ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Spec Java copiado
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copiar spec Java 1.21.1
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive beam viewport */}
        <div className="lg:col-span-8 bg-[#0b0f1a] border border-[#242c44] rounded-xl overflow-hidden flex flex-col justify-between">
          <div className="px-4 py-3 border-b border-[#242c44] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#131828] border border-[#242c44] rounded-lg">
              <button
                type="button"
                onClick={() => setBeamStyle('comic')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  beamStyle === 'comic'
                    ? 'bg-red-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Cómic ancho en X
              </button>
              <button
                type="button"
                onClick={() => setBeamStyle('line')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  beamStyle === 'line'
                    ? 'bg-red-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Línea recta actual
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono tabular-nums">
              <span>Alcance: {effectiveRange}m</span>
              <span>DPS: {effectiveDps}</span>
              <span>Impactos: {hitCount}</span>
            </div>
          </div>

          {/* SVG Stage */}
          <div className="relative h-72 sm:h-80 w-full overflow-hidden select-none">
            {/* Local ruby visor filter preview inside viewport */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-150"
              style={{
                opacity: visorFilterActive || activeBeam ? 1 : 0,
                background: activeBeam
                  ? 'radial-gradient(circle at 18% 50%, rgba(255,40,65,0.22), rgba(180,10,28,0.28) 65%, rgba(90,0,12,0.48))'
                  : 'linear-gradient(180deg, rgba(200,16,32,0.12), rgba(140,8,20,0.18))',
              }}
            />

            <svg
              viewBox="0 0 800 300"
              className="w-full h-full relative z-10"
              aria-label="Vista previa del rayo óptico de Cíclope"
            >
              <defs>
                <linearGradient id="beamOuter" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ff1f3a" stopOpacity="0.95" />
                  <stop offset="65%" stopColor="#dc2626" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#991b1b" stopOpacity="0.72" />
                </linearGradient>
                <linearGradient id="beamCore" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#fff7f7" stopOpacity="1" />
                  <stop offset="55%" stopColor="#fda4af" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#ff4d6d" stopOpacity="0.85" />
                </linearGradient>
                <filter id="beamGlow" x="-10%" y="-40%" width="120%" height="180%">
                  <feGaussianBlur stdDeviation={burstActive ? '9' : '5'} result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Subtle spatial grid */}
              {Array.from({ length: 16 }).map((_, i) => (
                <line
                  key={`v-${i}`}
                  x1={i * 52}
                  y1={0}
                  x2={i * 52}
                  y2={300}
                  stroke="#1f2842"
                  strokeWidth="1"
                />
              ))}
              {Array.from({ length: 7 }).map((_, i) => (
                <line
                  key={`h-${i}`}
                  x1={0}
                  y1={i * 50}
                  x2={800}
                  y2={i * 50}
                  stroke="#1f2842"
                  strokeWidth="1"
                />
              ))}

              {/* Cyclops visor emitter */}
              <g transform="translate(56, 110)">
                <rect x="0" y="0" width="54" height="54" rx="4" fill="#1e3a8a" stroke="#eab308" strokeWidth="2" />
                <rect x="10" y="16" width="44" height="14" rx="2" fill="#facc15" />
                <rect
                  x="14"
                  y="19"
                  width="40"
                  height="8"
                  rx="1"
                  fill={activeBeam ? '#fff1f2' : '#ef4444'}
                />
                <rect x="0" y="54" width="54" height="60" rx="4" fill="#1e3a8a" />
                <path d="M 6 54 L 48 114 L 36 114 L 0 66 Z" fill="#eab308" />
                <circle cx="42" cy="70" r="6" fill="#0d111d" stroke="#ef4444" strokeWidth="2" />
              </g>

              {/* Target block / dummy */}
              <g transform="translate(650, 88)">
                <rect
                  x="0"
                  y="0"
                  width="64"
                  height="64"
                  rx="4"
                  fill={currentTarget.hitFlash ? '#ef4444' : '#334155'}
                  stroke={currentTarget.hp === 0 ? '#64748b' : '#cbd5e1'}
                  strokeWidth="2"
                  opacity={currentTarget.hp === 0 ? 0.35 : 1}
                />
                <rect
                  x="12"
                  y="20"
                  width="10"
                  height="8"
                  fill={currentTarget.hp === 0 ? '#475569' : '#0f172a'}
                />
                <rect
                  x="42"
                  y="20"
                  width="10"
                  height="8"
                  fill={currentTarget.hp === 0 ? '#475569' : '#0f172a'}
                />
                <rect
                  x="6"
                  y="66"
                  width="52"
                  height="78"
                  rx="4"
                  fill={currentTarget.hitFlash ? '#dc2626' : '#1e293b'}
                  opacity={currentTarget.hp === 0 ? 0.35 : 1}
                />
              </g>

              {/* Optic Beam */}
              {activeBeam && (
                <g filter="url(#beamGlow)">
                  {beamStyle === 'comic' ? (
                    <>
                      {/* Wide horizontal ribbon in X/spread */}
                      <polygon
                        points={`108,${133 - beamStartHalfPx} 656,${133 - beamHalfSpreadPx - (burstActive ? 14 : 0)} 656,${133 + beamHalfSpreadPx + (burstActive ? 14 : 0)} 108,${133 + beamStartHalfPx}`}
                        fill="url(#beamOuter)"
                      />
                      {/* White-hot core */}
                      <polygon
                        points={`108,${133 - 3} 656,${133 - Math.max(6, beamHalfSpreadPx * 0.42)} 656,${133 + Math.max(6, beamHalfSpreadPx * 0.42)} 108,${133 + 3}`}
                        fill="url(#beamCore)"
                      />
                      {/* Comic energy rings / striations */}
                      {[200, 310, 420, 530].map((rx, idx) => {
                        const t = (rx - 108) / (656 - 108);
                        const h = beamStartHalfPx + t * (beamHalfSpreadPx - beamStartHalfPx);
                        return (
                          <ellipse
                            key={rx}
                            cx={rx}
                            cy={133}
                            rx={6 + idx * 1.5}
                            ry={h * 0.9}
                            fill="none"
                            stroke="#fecdd3"
                            strokeWidth="1.5"
                            strokeOpacity="0.65"
                          />
                        );
                      })}
                      {/* Impact flare */}
                      <ellipse
                        cx={654}
                        cy={133}
                        rx={burstActive ? 34 : 22}
                        ry={beamHalfSpreadPx + (burstActive ? 22 : 12)}
                        fill="#ff1f3a"
                        fillOpacity="0.45"
                      />
                      <ellipse
                        cx={654}
                        cy={133}
                        rx={12}
                        ry={beamHalfSpreadPx * 0.55}
                        fill="#fff1f2"
                        fillOpacity="0.92"
                      />
                    </>
                  ) : (
                    <>
                      <line
                        x1="108"
                        y1="133"
                        x2="656"
                        y2="133"
                        stroke="#ef4444"
                        strokeWidth={burstActive ? 10 : 6}
                      />
                      <line
                        x1="108"
                        y1="133"
                        x2="656"
                        y2="133"
                        stroke="#ffe4e6"
                        strokeWidth="2"
                      />
                    </>
                  )}
                </g>
              )}

              {/* Axis label showing horizontal spread */}
              <g transform="translate(56, 266)">
                <text x="0" y="0" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  {beamStyle === 'comic'
                    ? `Hitbox cómic ancho en X: ±${beamWidthX.toFixed(1)} bloques (impacto múltiple)`
                    : 'Rayo actual: línea recta delgada (1 eje, sin área lateral)'}
                </text>
              </g>
            </svg>
          </div>

          {/* Firing controls */}
          <div className="px-5 py-4 border-t border-[#242c44] bg-[#101524] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsFiring((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isFiring
                    ? 'bg-red-500 text-white'
                    : 'bg-amber-400 text-[#0d111d] hover:bg-amber-300'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                {isFiring ? 'Detener Rayo Óptico' : 'Disparar Rayo Óptico'}
              </button>

              <button
                type="button"
                disabled={burstCooldown > 0}
                onClick={handleBurst}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  burstCooldown > 0
                    ? 'bg-[#151c2f] border-[#242c44] text-slate-500 cursor-not-allowed'
                    : 'bg-[#192034] border-red-400/50 text-red-200 hover:bg-red-500/20 cursor-pointer'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                {burstCooldown > 0 ? `Descarga (${burstCooldown.toFixed(1)}s)` : 'Descarga Máxima'}
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetTargets}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 bg-[#192034] hover:bg-[#222b45] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar objetivo
            </button>
          </div>
        </div>

        {/* Right panel: Target HP + tuning sliders */}
        <div className="lg:col-span-4 bg-[#131828] border border-[#242c44] rounded-xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Objetivo de daño</span>
                <span className="font-mono tabular-nums text-slate-200">
                  Total infligido: {totalDamage} HP
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {targets.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTargetIdx(idx)}
                    className={`px-2 py-1.5 text-[11px] font-medium rounded-md border transition-colors truncate cursor-pointer ${
                      idx === targetIdx
                        ? 'bg-[#1d253d] border-amber-400 text-amber-300'
                        : 'bg-[#0f1422] border-[#242c44] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {t.name.split(' ')[0]}
                  </button>
                ))}
              </div>

              <div className="mt-3 p-3 bg-[#0f1422] border border-[#242c44] rounded-lg">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-100">{currentTarget.name}</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    {currentTarget.hp} / {currentTarget.maxHp} HP
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full bg-[#1e263b] rounded-sm overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hpPct > 40 ? 'bg-emerald-500' : hpPct > 0 ? 'bg-red-500' : 'bg-slate-600'
                    }`}
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {currentTarget.hp === 0
                    ? 'Objetivo derrotado por daño cinético continuo.'
                    : `Daño por tick (0.2s): ${(effectiveDps * 0.2).toFixed(1)} HP`}
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-[#242c44]">
              <label className="block">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-300">Ancho en X del haz cómic</span>
                  <span className="font-mono tabular-nums text-amber-300">
                    ±{beamWidthX.toFixed(1)} bloques
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={2.6}
                  step={0.1}
                  value={beamWidthX}
                  onChange={(e) => setBeamWidthX(Number(e.target.value))}
                  className="w-full accent-red-500 cursor-pointer"
                />
              </label>

              <label className="block">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-300">Daño base por segundo</span>
                  <span className="font-mono tabular-nums text-amber-300">{baseDps} HP/s</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={24}
                  step={2}
                  value={baseDps}
                  onChange={(e) => setBaseDps(Number(e.target.value))}
                  className="w-full accent-red-500 cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-[#242c44] text-xs text-slate-400 leading-relaxed">
            Sincronizado con tu Skill Tree: Daño rango{' '}
            <span className="font-mono text-slate-200">{damageRank}/5</span>
            {hasFocoRubi ? ' · Foco de Rubí (+8m)' : ''}
            {hasPresionCinetica ? ' · Presión Cinética (+30%)' : ''}.
          </div>
        </div>
      </div>
    </section>
  );
}
