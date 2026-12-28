import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dices,
  Eye,
  EyeOff,
  Feather,
  Flame,
  Info,
  Languages,
  RotateCcw,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  ArmorSetId,
  CYCLOPS_SKILLS,
  Locale,
  MOD_CONSTANTS,
  MutationId,
  SkillId,
} from './data/modData';
import { MutantArena } from './components/MutantArena';
import { SkillTreePanel } from './components/SkillTreePanel';
import { RecipesPanel } from './components/RecipesPanel';
import { ModInfoPanel } from './components/ModInfoPanel';
import { modSounds } from './utils/sounds';

type Tab = 'sim' | 'tree' | 'recipes' | 'info';

const STORAGE_KEY = 'alas_arcangel_sim_v1';

interface PersistedState {
  locale: Locale;
  mutations: MutationId[];
  skills: SkillId[];
  isSoldier: boolean;
  armorSet: ArmorSetId;
  wingsEquipped: boolean;
  xpLevels: number;
  soundOn: boolean;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        locale: parsed.locale === 'en' ? 'en' : 'es',
        mutations: Array.isArray(parsed.mutations) ? parsed.mutations : ['laser'],
        skills: Array.isArray(parsed.skills) ? parsed.skills : [],
        isSoldier: Boolean(parsed.isSoldier),
        armorSet: parsed.armorSet === 'xeno' || parsed.armorSet === 'optic' ? parsed.armorSet : 'optic',
        wingsEquipped: Boolean(parsed.wingsEquipped),
        xpLevels: typeof parsed.xpLevels === 'number' ? parsed.xpLevels : 35,
        soundOn: parsed.soundOn !== false,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    locale: 'es',
    mutations: ['laser', 'wings'],
    skills: ['halo'],
    isSoldier: false,
    armorSet: 'optic',
    wingsEquipped: false,
    xpLevels: 35,
    soundOn: true,
  };
}

export default function App() {
  const initial = useRef(loadState()).current;

  const [tab, setTab] = useState<Tab>('sim');
  const [locale, setLocale] = useState<Locale>(initial.locale);
  const [soundOn, setSoundOn] = useState<boolean>(initial.soundOn);

  const [mutations, setMutations] = useState<Set<MutationId>>(() => new Set(initial.mutations));
  const [skills, setSkills] = useState<Set<SkillId>>(() => new Set(initial.skills));
  const [isSoldier, setIsSoldier] = useState<boolean>(initial.isSoldier);
  const [armorSet, setArmorSet] = useState<ArmorSetId>(initial.armorSet);
  const [wingsEquipped, setWingsEquipped] = useState<boolean>(initial.wingsEquipped);
  const [xpLevels, setXpLevels] = useState<number>(initial.xpLevels);

  // Live runtime states matching Laser.java / Invisibility.java / AlasMod.java
  const [invisible, setInvisible] = useState(false);
  const [flying, setFlying] = useState(false);
  const [eyesClosed, setEyesClosed] = useState(false);
  const [firing, setFiring] = useState(false);
  const [overheated, setOverheated] = useState(false);
  const [heat, setHeat] = useState(0);
  const [intensity, setIntensity] = useState(2);
  const [longRange, setLongRange] = useState(false);

  const [haloTicks, setHaloTicks] = useState(0);
  const [flashTicks, setFlashTicks] = useState(0);
  const [boostTicks, setBoostTicks] = useState(0);

  const [haloPulse, setHaloPulse] = useState(0);
  const [flashPulse, setFlashPulse] = useState(0);
  const [boostPulse, setBoostPulse] = useState(0);

  const [toast, setToast] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>(() => [
    initial.locale === 'es'
      ? 'Simulador iniciado desde alas_arcangel.zip (v1.11.0).'
      : 'Simulator initialized from alas_arcangel.zip (v1.11.0).',
  ]);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string, addLog = true) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
    if (addLog) {
      setLogs((prev) => [msg, ...prev].slice(0, 8));
    }
  }, []);

  // Persist user progress in localStorage
  useEffect(() => {
    const payload: PersistedState = {
      locale,
      mutations: Array.from(mutations),
      skills: Array.from(skills),
      isSoldier,
      armorSet,
      wingsEquipped,
      xpLevels,
      soundOn,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [locale, mutations, skills, isSoldier, armorSet, wingsEquipped, xpLevels, soundOn]);

  // 20 ticks/sec simulation loop mirroring Laser.java
  useEffect(() => {
    const interval = window.setInterval(() => {
      setHaloTicks((t) => Math.max(0, t - 1));
      setFlashTicks((t) => Math.max(0, t - 1));
      setBoostTicks((t) => Math.max(0, t - 1));

      const fullSuit = armorSet === 'optic';
      const hasLaser = mutations.has('laser');

      setHeat((prevHeat) => {
        const cooling = !hasLaser || (eyesClosed && !fullSuit) || overheated || !firing;
        if (cooling) {
          const next = Math.max(0, prevHeat - (fullSuit ? MOD_CONSTANTS.heatCoolFullSuit : MOD_CONSTANTS.heatCoolBase));
          if (next === 0 && overheated) setOverheated(false);
          return next;
        }
        const next = prevHeat + (fullSuit ? MOD_CONSTANTS.heatGainFullSuit : MOD_CONSTANTS.heatGainBase);
        if (next >= MOD_CONSTANTS.maxHeat) {
          setOverheated(true);
          return MOD_CONSTANTS.maxHeat;
        }
        return next;
      });
    }, 50);

    return () => window.clearInterval(interval);
  }, [armorSet, eyesClosed, firing, mutations, overheated]);

  // Auto-open eyes when equipping full Cyclops suit (Laser.java line 117)
  useEffect(() => {
    if (armorSet === 'optic' && eyesClosed) {
      setEyesClosed(false);
      showToast(
        locale === 'es'
          ? 'Visor de Cíclope sincronizado automáticamente.'
          : 'Cyclops visor synchronized automatically.'
      );
    }
  }, [armorSet, eyesClosed, locale, showToast]);

  const handleToggleFiring = useCallback(
    (next: boolean) => {
      if (!mutations.has('laser')) {
        if (next) {
          showToast(
            locale === 'es'
              ? 'No tienes la mutación de Poder óptico. Usa la jeringa de suero mutante.'
              : 'You do not have the Optic Power mutation. Use the mutant serum syringe.'
          );
        }
        return;
      }
      if (next && !firing && !overheated && (!eyesClosed || armorSet === 'optic')) {
        if (soundOn) modSounds.laserStart();
      }
      setFiring(next);
    },
    [armorSet, eyesClosed, firing, locale, mutations, overheated, showToast, soundOn]
  );

  const handleAdjustIntensity = useCallback((delta: number) => {
    setIntensity((prev) => Math.max(1, Math.min(5, prev + Math.sign(delta))));
  }, []);

  const handleTriggerHalo = useCallback(() => {
    if (!mutations.has('laser')) return;
    if (!skills.has('halo')) {
      showToast(
        locale === 'es'
          ? 'Desbloquea Halo luminoso en el árbol de habilidades.'
          : 'Unlock Light Halo in the skill tree.'
      );
      return;
    }
    if (haloTicks > 0) {
      showToast(locale === 'es' ? 'Halo recargándose...' : 'Halo recharging...', false);
      return;
    }
    setHaloTicks(MOD_CONSTANTS.haloCooldownTicks);
    setHaloPulse((p) => p + 1);
    if (soundOn) modSounds.halo();
    showToast(locale === 'es' ? '¡Halo luminoso activado!' : 'Light Halo activated!');
  }, [haloTicks, locale, mutations, showToast, skills, soundOn]);

  const handleTriggerFlash = useCallback(() => {
    if (!mutations.has('laser')) return;
    if (!skills.has('optic_flash')) {
      showToast(
        locale === 'es'
          ? 'Desbloquea Destello óptico en el árbol.'
          : 'Unlock Optic Flash in the skill tree.'
      );
      return;
    }
    if (flashTicks > 0) {
      showToast(locale === 'es' ? 'Destello recargándose...' : 'Flash recharging...', false);
      return;
    }
    setFlashTicks(MOD_CONSTANTS.flashCooldownTicks);
    setFlashPulse((p) => p + 1);
    if (soundOn) modSounds.flash();
    showToast(locale === 'es' ? '¡Destello óptico!' : 'Optic Flash!');
  }, [flashTicks, locale, mutations, showToast, skills, soundOn]);

  const handleToggleLongRange = useCallback(() => {
    if (!mutations.has('laser')) return;
    if (!skills.has('long_beam')) {
      showToast(
        locale === 'es'
          ? 'Desbloquea Rayo de largo alcance en el árbol.'
          : 'Unlock Long-Range Beam in the skill tree.'
      );
      return;
    }
    setLongRange((prev) => {
      const next = !prev;
      showToast(
        locale === 'es'
          ? next ? 'Alcance ampliado activado (52m).' : 'Alcance ampliado desactivado (40m).'
          : next ? 'Long range enabled (52m).' : 'Long range disabled (40m).'
      );
      return next;
    });
  }, [locale, mutations, showToast, skills]);

  const handleGroundBoost = useCallback(() => {
    setBoostTicks(MOD_CONSTANTS.boostCooldownTicks);
    setBoostPulse((p) => p + 1);
    if (soundOn) modSounds.boost();
    showToast(locale === 'es' ? '¡Propulsión óptica!' : 'Optic Propulsion!');
  }, [locale, showToast, soundOn]);

  const handleToggleEyes = useCallback(() => {
    if (armorSet === 'optic') {
      showToast(
        locale === 'es'
          ? 'El traje completo de Cíclope controla el visor automáticamente.'
          : 'Full Cyclops suit controls the visor automatically.'
      );
      return;
    }
    setEyesClosed((prev) => {
      const next = !prev;
      showToast(
        locale === 'es'
          ? next ? 'Ojos cerrados (ceguera activa)' : 'Ojos abiertos'
          : next ? 'Eyes closed (blindness active)' : 'Eyes open'
      );
      return next;
    });
  }, [armorSet, locale, showToast]);

  const handleToggleInvisible = useCallback(() => {
    if (!mutations.has('invisibility')) {
      showToast(
        locale === 'es'
          ? 'Necesitas la mutación de Invisibilidad.'
          : 'You need the Invisibility mutation.'
      );
      return;
    }
    setInvisible((prev) => {
      const next = !prev;
      showToast(
        locale === 'es'
          ? next ? 'Ahora eres invisible' : 'Ahora eres visible'
          : next ? 'You are now invisible' : 'You are now visible'
      );
      return next;
    });
  }, [locale, mutations, showToast]);

  const handleToggleFlight = useCallback(() => {
    if (!mutations.has('wings') && !wingsEquipped) {
      showToast(
        locale === 'es'
          ? 'Necesitas la mutación de Alas o equipar Alas de Arcángel.'
          : 'You need the Wings mutation or Archangel Wings equipped.'
      );
      return;
    }
    setFlying((prev) => !prev);
  }, [locale, mutations, showToast, wingsEquipped]);

  const grantRandomMutation = useCallback(
    (fromSerum: boolean) => {
      const pool: MutationId[] = (['wings', 'invisibility', 'laser'] as MutationId[]).filter(
        (m) => !mutations.has(m)
      );
      if (pool.length === 0) {
        if (fromSerum) {
          showToast(
            locale === 'es'
              ? 'Ya tienes todas las mutaciones disponibles. El suero no se consume.'
              : 'You already have all mutations. Syringe not consumed.'
          );
        }
        return false;
      }
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      setMutations((prev) => new Set(prev).add(chosen));
      if (soundOn) modSounds.beacon();
      const labels: Record<MutationId, Record<Locale, string>> = {
        wings: {
          es: 'Alas de Arcángel (doble espacio para volar)',
          en: 'Archangel Wings (double-space to fly)',
        },
        invisibility: {
          es: 'Invisibilidad (pulsa R)',
          en: 'Invisibility (press R)',
        },
        laser: {
          es: 'Poder óptico (mantén V; K abre mejoras)',
          en: 'Optic Power (hold V; K opens skill tree)',
        },
      };
      const prefix = fromSerum
        ? locale === 'es' ? '¡El suero funcionó! ' : 'Serum worked! '
        : locale === 'es' ? '¡Naciste mutante! ' : 'Born a mutant! ';
      showToast(prefix + labels[chosen][locale]);
      return true;
    },
    [locale, mutations, showToast, soundOn]
  );

  const handleBirthRoll = () => {
    setMutations(new Set());
    setSkills(new Set());
    setInvisible(false);
    setFlying(false);
    setFiring(false);
    setLongRange(false);
    if (Math.random() < MOD_CONSTANTS.birthMutationChance) {
      const pool: MutationId[] = ['wings', 'invisibility', 'laser'];
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      setMutations(new Set([chosen]));
      if (soundOn) modSounds.beacon();
      const names: Record<MutationId, Record<Locale, string>> = {
        wings: { es: 'Alas de Arcángel', en: 'Archangel Wings' },
        invisibility: { es: 'Invisibilidad', en: 'Invisibility' },
        laser: { es: 'Poder óptico', en: 'Optic Power' },
      };
      showToast(
        locale === 'es'
          ? `¡Naciste mutante (27%)! Obtuviste: ${names[chosen].es}`
          : `Born a mutant (27%)! Rolled: ${names[chosen].en}`
      );
    } else {
      showToast(
        locale === 'es'
          ? 'Sin mutación al nacer (73%). Prueba con una jeringa de suero mutante.'
          : 'No birth mutation (73%). Try a mutant serum syringe.'
      );
    }
  };

  const handleInjectSoldier = (useChamber: boolean) => {
    if (isSoldier) {
      showToast(locale === 'es' ? 'Ya eres supersoldado.' : 'Already a Super Soldier.');
      return;
    }
    if (useChamber && xpLevels < MOD_CONSTANTS.chamberXpCost) {
      showToast(
        locale === 'es'
          ? `La cámara necesita ${MOD_CONSTANTS.chamberXpCost} niveles de experiencia.`
          : `The chamber requires ${MOD_CONSTANTS.chamberXpCost} XP levels.`
      );
      return;
    }
    if (useChamber) setXpLevels((x) => x - MOD_CONSTANTS.chamberXpCost);
    setIsSoldier(true);
    if (soundOn) modSounds.beacon();
    showToast(
      locale === 'es'
        ? '¡El suero funcionó! Ahora eres un supersoldado.'
        : 'Serum worked! You are now a Super Soldier.'
    );
  };

  const handleBuySkill = (id: SkillId) => {
    const node = CYCLOPS_SKILLS.find((s) => s.id === id);
    if (!node || skills.has(id) || !mutations.has('laser')) return;
    if (node.prerequisite && !skills.has(node.prerequisite)) return;
    if (xpLevels < node.cost) return;
    setXpLevels((x) => x - node.cost);
    setSkills((prev) => new Set(prev).add(id));
    if (soundOn) modSounds.skillUnlock();
    showToast(
      locale === 'es'
        ? `¡Mejora desbloqueada: ${node.name.es}!`
        : `Upgrade unlocked: ${node.name.en}!`
    );
  };

  const toggleMutation = (id: MutationId) => {
    setMutations((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        if (id === 'invisibility') setInvisible(false);
        if (id === 'laser') {
          setFiring(false);
          setLongRange(false);
        }
        if (id === 'wings' && !wingsEquipped) setFlying(false);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Keyboard bindings matching README_CICLOPE.md
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === 'v' && !e.repeat) handleToggleFiring(true);
      else if (k === 'g' && !e.repeat) handleToggleEyes();
      else if (k === 'r' && !e.repeat) handleToggleInvisible();
      else if (k === 'c' && !e.repeat) handleTriggerHalo();
      else if (k === 'b' && !e.repeat) handleTriggerFlash();
      else if (k === 'x' && !e.repeat) handleToggleLongRange();
      else if (k === 'k' && !e.repeat) setTab((t) => (t === 'tree' ? 'sim' : 'tree'));
      else if (k === ' ' && !e.repeat) {
        e.preventDefault();
        handleToggleFlight();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'v') handleToggleFiring(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    handleToggleEyes,
    handleToggleFiring,
    handleToggleFlight,
    handleToggleInvisible,
    handleToggleLongRange,
    handleTriggerFlash,
    handleTriggerHalo,
  ]);

  const maxHp = 20 + (isSoldier ? MOD_CONSTANTS.soldierHealthBonus : 0);
  const attack = 1 + (isSoldier ? MOD_CONSTANTS.soldierAttackBonus : 0);
  const flySpeed = armorSet === 'xeno' ? MOD_CONSTANTS.xenoFlySpeed : MOD_CONSTANTS.baseFlySpeed;
  const armorPoints = armorSet === 'none' ? 0 : 20;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <img src="/assets/alasmod/item/alas_arcangel.png" alt="Alas de Arcángel" className="pixel-art" />
          </div>
          <div>
            <div className="brand-title">Alas de Arcángel</div>
            <div className="brand-sub">
              v{MOD_CONSTANTS.version} · Minecraft {MOD_CONSTANTS.minecraftVersion} Fabric · {locale === 'es' ? 'Simulador Web' : 'Web Simulator'}
            </div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Main navigation">
          <button className={`nav-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
            <Zap size={15} />
            {locale === 'es' ? 'Simulador' : 'Simulator'}
          </button>
          <button className={`nav-tab ${tab === 'tree' ? 'active' : ''}`} onClick={() => setTab('tree')}>
            <Sparkles size={15} />
            {locale === 'es' ? 'Árbol (K)' : 'Skill Tree (K)'}
          </button>
          <button className={`nav-tab ${tab === 'recipes' ? 'active' : ''}`} onClick={() => setTab('recipes')}>
            <Wrench size={15} />
            {locale === 'es' ? 'Recetas' : 'Recipes'}
          </button>
          <button className={`nav-tab ${tab === 'info' ? 'active' : ''}`} onClick={() => setTab('info')}>
            <Info size={15} />
            {locale === 'es' ? 'Mod y Guía' : 'Mod & Guide'}
          </button>
        </nav>

        <div className="topbar-actions">
          <span className="xp-chip">{xpLevels} XP</span>
          <button
            className="icon-btn"
            onClick={() => setSoundOn((s) => !s)}
            title={soundOn ? 'Mute' : 'Unmute'}
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <button
            className="icon-btn"
            onClick={() => setLocale((l) => (l === 'es' ? 'en' : 'es'))}
          >
            <Languages size={15} />
            {locale.toUpperCase()}
          </button>
        </div>
      </header>

      <main className="container">
        {tab === 'sim' && (
          <>
            <div className="notice-bar">
              <span>
                <strong>{locale === 'es' ? 'Mod de Minecraft importado (Fabric 1.21.1):' : 'Imported Minecraft mod (Fabric 1.21.1):'}</strong>{' '}
                {locale === 'es'
                  ? 'Las mecánicas, probabilidades (27%), enfriamientos, recetas y texturas PNG reales de alas_arcangel.zip se ejecutan en este simulador interactivo.'
                  : 'Core mechanics, birth rate (27%), cooldowns, recipes, and real PNG textures from alas_arcangel.zip are replicated in this interactive simulator.'}
              </span>
              <button
                className="btn btn-sm"
                onClick={() => {
                  setIsSoldier(false);
                  setInvisible(false);
                  setFlying(false);
                  setFiring(false);
                  setOverheated(false);
                  setHeat(0);
                  setEyesClosed(false);
                  setLongRange(false);
                  setXpLevels(35);
                  showToast(locale === 'es' ? 'Estado de prueba reiniciado.' : 'Simulation state reset.');
                }}
              >
                <RotateCcw size={13} />
                {locale === 'es' ? 'Reiniciar' : 'Reset'}
              </button>
            </div>

            <div className="sim-grid">
              <div className="stack">
                <div className="card">
                  <MutantArena
                    locale={locale}
                    mutations={mutations}
                    skills={skills}
                    isSoldier={isSoldier}
                    armorSet={armorSet}
                    wingsEquipped={wingsEquipped}
                    invisible={invisible}
                    flying={flying}
                    eyesClosed={eyesClosed}
                    firing={firing}
                    overheated={overheated}
                    heat={heat}
                    intensity={intensity}
                    longRange={longRange}
                    haloTicks={haloTicks}
                    flashTicks={flashTicks}
                    boostTicks={boostTicks}
                    haloPulse={haloPulse}
                    flashPulse={flashPulse}
                    boostPulse={boostPulse}
                    toast={toast}
                    onGroundBoost={handleGroundBoost}
                    onToggleFiring={handleToggleFiring}
                    onAdjustIntensity={handleAdjustIntensity}
                  />

                  <div className="action-bar">
                    <button
                      className="btn btn-ruby"
                      onPointerDown={() => handleToggleFiring(true)}
                      onPointerUp={() => handleToggleFiring(false)}
                      onPointerLeave={() => handleToggleFiring(false)}
                      disabled={!mutations.has('laser') || overheated}
                    >
                      <Flame size={15} />
                      {locale === 'es' ? 'Rayo' : 'Beam'} <span className="kbd">V</span>
                    </button>

                    <button
                      className={`btn ${haloTicks > 0 ? '' : 'btn-gold'}`}
                      disabled={!mutations.has('laser') || !skills.has('halo') || haloTicks > 0}
                      onClick={handleTriggerHalo}
                    >
                      Halo {haloTicks > 0 ? `${(haloTicks / 20).toFixed(1)}s` : <span className="kbd">C</span>}
                    </button>

                    <button
                      className={`btn ${flashTicks > 0 ? '' : 'btn-gold'}`}
                      disabled={!mutations.has('laser') || !skills.has('optic_flash') || flashTicks > 0}
                      onClick={handleTriggerFlash}
                    >
                      {locale === 'es' ? 'Destello' : 'Flash'}{' '}
                      {flashTicks > 0 ? `${(flashTicks / 20).toFixed(1)}s` : <span className="kbd">B</span>}
                    </button>

                    <button
                      className={`btn ${longRange ? 'btn-cyan' : ''}`}
                      disabled={!mutations.has('laser') || !skills.has('long_beam')}
                      onClick={handleToggleLongRange}
                    >
                      {locale === 'es' ? 'Alcance' : 'Range'} <span className="kbd">X</span>
                    </button>

                    <button className="btn" onClick={handleToggleEyes} disabled={!mutations.has('laser')}>
                      {eyesClosed ? <Eye size={14} /> : <EyeOff size={14} />}
                      {locale === 'es' ? 'Ojos' : 'Eyes'} <span className="kbd">G</span>
                    </button>

                    <button
                      className={`btn ${invisible ? 'btn-cyan' : ''}`}
                      disabled={!mutations.has('invisibility')}
                      onClick={handleToggleInvisible}
                    >
                      {locale === 'es' ? 'Invis.' : 'Invis.'} <span className="kbd">R</span>
                    </button>

                    <button
                      className={`btn ${flying ? 'btn-gold' : ''}`}
                      disabled={!mutations.has('wings') && !wingsEquipped}
                      onClick={handleToggleFlight}
                    >
                      <Feather size={14} />
                      {locale === 'es' ? 'Volar' : 'Fly'}
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '10px 14px',
                      borderTop: '1px solid var(--border)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div className="intensity-row">
                      <span style={{ fontSize: 12, color: '#94a3b8', marginRight: 4 }}>
                        {locale === 'es' ? 'Intensidad (Shift+rueda):' : 'Intensity (Shift+wheel):'}
                      </span>
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          className={`pip-btn ${intensity >= lvl ? 'active' : ''}`}
                          onClick={() => setIntensity(lvl)}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                    <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
                      {locale === 'es'
                        ? 'Tip: Con Propulsión óptica e intensidad ≥3, apunta al suelo y mantén V.'
                        : 'Tip: With Optic Propulsion and intensity ≥3, aim at the ground and hold V.'}
                    </span>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <div className="card-title">
                      {locale === 'es' ? 'Registro de eventos' : 'Event Log'}
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="log-list">
                      {logs.map((entry, idx) => (
                        <div key={idx} className="log-entry">{entry}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="stack">
                {/* Mutations & Birth Roll */}
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">
                      <Dices size={15} color="#f59e0b" />
                      {locale === 'es' ? 'Mutaciones' : 'Mutations'}
                    </div>
                    <button className="btn btn-sm" onClick={handleBirthRoll}>
                      {locale === 'es' ? 'Sortear nacimiento (27%)' : 'Birth Roll (27%)'}
                    </button>
                  </div>
                  <div className="card-body stack" style={{ gap: 8 }}>
                    <div className={`mutation-row ${mutations.has('wings') ? 'active-gold' : ''}`}>
                      <div className="mutation-meta">
                        <img src="/assets/alasmod/item/alas_arcangel.png" alt="Alas" className="pixel-art" />
                        <div>
                          <div className="mutation-name">{locale === 'es' ? 'Alas de Arcángel' : 'Archangel Wings'}</div>
                          <div className="mutation-desc">{locale === 'es' ? 'Vuelo sin armadura' : 'Flight without armor'}</div>
                        </div>
                      </div>
                      <button className={`btn btn-sm ${mutations.has('wings') ? 'btn-gold' : ''}`} onClick={() => toggleMutation('wings')}>
                        {mutations.has('wings') ? (locale === 'es' ? 'Activa' : 'On') : (locale === 'es' ? 'Off' : 'Off')}
                      </button>
                    </div>

                    <div className={`mutation-row ${mutations.has('invisibility') ? 'active' : ''}`}>
                      <div className="mutation-meta">
                        <img src="/assets/alasmod/item/traje_capucha.png" alt="Invisibility" className="pixel-art" />
                        <div>
                          <div className="mutation-name">{locale === 'es' ? 'Invisibilidad' : 'Invisibility'}</div>
                          <div className="mutation-desc">{locale === 'es' ? 'Pulsa R · Olvido de mobs 48m' : 'Press R · Mob aggro drop 48m'}</div>
                        </div>
                      </div>
                      <button className={`btn btn-sm ${mutations.has('invisibility') ? 'btn-cyan' : ''}`} onClick={() => toggleMutation('invisibility')}>
                        {mutations.has('invisibility') ? (locale === 'es' ? 'Activa' : 'On') : 'Off'}
                      </button>
                    </div>

                    <div className={`mutation-row ${mutations.has('laser') ? 'active-ruby' : ''}`}>
                      <div className="mutation-meta">
                        <img src="/assets/alasmod/item/optico_mascara.png" alt="Optic" className="pixel-art" />
                        <div>
                          <div className="mutation-name">{locale === 'es' ? 'Poder óptico' : 'Optic Power'}</div>
                          <div className="mutation-desc">{locale === 'es' ? 'Rayo visual 40m–52m · árbol K' : 'Visual beam 40m–52m · K tree'}</div>
                        </div>
                      </div>
                      <button className={`btn btn-sm ${mutations.has('laser') ? 'btn-ruby' : ''}`} onClick={() => toggleMutation('laser')}>
                        {mutations.has('laser') ? (locale === 'es' ? 'Activa' : 'On') : 'Off'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Serums & Chamber */}
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">
                      {locale === 'es' ? 'Sueros y cámara' : 'Serums & Chamber'}
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="serum-grid">
                      <div className="serum-card">
                        <div className="serum-top">
                          <img src="/assets/alasmod/item/suero_mutante.png" alt="Mutant Serum" className="pixel-art" />
                          <div style={{ fontSize: 12, fontWeight: 600 }}>
                            {locale === 'es' ? 'Suero mutante' : 'Mutant Serum'}
                          </div>
                        </div>
                        <button className="btn btn-ruby btn-sm" onClick={() => grantRandomMutation(true)}>
                          {locale === 'es' ? 'Inyectar' : 'Inject'}
                        </button>
                      </div>

                      <div className="serum-card">
                        <div className="serum-top">
                          <img src="/assets/alasmod/item/suero_supersoldado.png" alt="Super Soldier Serum" className="pixel-art" />
                          <div style={{ fontSize: 12, fontWeight: 600 }}>
                            {locale === 'es' ? 'Supersoldado' : 'Super Soldier'}
                          </div>
                        </div>
                        <button className="btn btn-emerald btn-sm" onClick={() => handleInjectSoldier(false)}>
                          {isSoldier ? (locale === 'es' ? 'Activo' : 'Active') : (locale === 'es' ? 'Inyectar' : 'Inject')}
                        </button>
                      </div>
                    </div>

                    <div
                      className="mutation-row"
                      style={{ marginTop: 8 }}
                    >
                      <div className="mutation-meta">
                        <img src="/assets/alasmod/block/camara_side.png" alt="Chamber" className="pixel-art" />
                        <div>
                          <div className="mutation-name">{locale === 'es' ? 'Cámara de suero' : 'Serum Chamber'}</div>
                          <div className="mutation-desc">{locale === 'es' ? 'Cuesta 30 niveles XP' : 'Costs 30 XP levels'}</div>
                        </div>
                      </div>
                      <button className="btn btn-sm btn-gold" onClick={() => handleInjectSoldier(true)}>
                        30 XP
                      </button>
                    </div>
                  </div>
                </div>

                {/* Armor Suit Selector */}
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">
                      <Shield size={15} color="#38bdf8" />
                      {locale === 'es' ? 'Trajes y equipo' : 'Suits & Gear'}
                    </div>
                    <button
                      className={`btn btn-sm ${wingsEquipped ? 'btn-gold' : ''}`}
                      onClick={() => setWingsEquipped((w) => !w)}
                    >
                      {wingsEquipped
                        ? locale === 'es' ? 'Alas: ON' : 'Wings: ON'
                        : locale === 'es' ? 'Alas: OFF' : 'Wings: OFF'}
                    </button>
                  </div>
                  <div className="card-body">
                    <div className="suit-grid">
                      <button
                        className={`suit-btn ${armorSet === 'none' ? 'active' : ''}`}
                        onClick={() => setArmorSet('none')}
                      >
                        <Shield size={24} color="#64748b" />
                        <span>{locale === 'es' ? 'Sin traje' : 'None'}</span>
                      </button>
                      <button
                        className={`suit-btn ${armorSet === 'xeno' ? 'active' : ''}`}
                        onClick={() => setArmorSet('xeno')}
                      >
                        <img src="/assets/alasmod/item/traje_pechera.png" alt="Xeno" className="pixel-art" />
                        <span>Xeno Heroes</span>
                      </button>
                      <button
                        className={`suit-btn ${armorSet === 'optic' ? 'active-ruby' : ''}`}
                        onClick={() => setArmorSet('optic')}
                      >
                        <img src="/assets/alasmod/item/optico_pechera.png" alt="Cyclops" className="pixel-art" />
                        <span>{locale === 'es' ? 'Cíclope' : 'Cyclops'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Stats */}
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">
                      {locale === 'es' ? 'Atributos del jugador' : 'Player Attributes'}
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="stat-grid">
                      <div className="stat-box">
                        <div className="stat-label">{locale === 'es' ? 'Vida máx.' : 'Max HP'}</div>
                        <div className={`stat-val ${isSoldier ? 'boosted' : ''}`}>{maxHp} HP</div>
                      </div>
                      <div className="stat-box">
                        <div className="stat-label">{locale === 'es' ? 'Daño ataque' : 'Attack Dmg'}</div>
                        <div className={`stat-val ${isSoldier ? 'boosted' : ''}`}>{attack}</div>
                      </div>
                      <div className="stat-box">
                        <div className="stat-label">{locale === 'es' ? 'Vel. vuelo' : 'Fly Speed'}</div>
                        <div className={`stat-val ${armorSet === 'xeno' ? 'boosted' : ''}`}>{flySpeed}</div>
                      </div>
                      <div className="stat-box">
                        <div className="stat-label">{locale === 'es' ? 'Armadura' : 'Armor'}</div>
                        <div className={`stat-val ${armorPoints > 0 ? 'boosted' : ''}`}>{armorPoints} (+8)</div>
                      </div>
                      <div className="stat-box">
                        <div className="stat-label">{locale === 'es' ? 'Escala' : 'Scale'}</div>
                        <div className={`stat-val ${isSoldier ? 'boosted' : ''}`}>{isSoldier ? '1.15×' : '1.00×'}</div>
                      </div>
                      <div className="stat-box">
                        <div className="stat-label">{locale === 'es' ? 'Velocidad' : 'Move Speed'}</div>
                        <div className={`stat-val ${isSoldier || (invisible && armorSet === 'xeno') ? 'boosted' : ''}`}>
                          {invisible && armorSet === 'xeno' ? 'Speed II' : isSoldier ? '+20%' : '100%'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'tree' && (
          <SkillTreePanel
            locale={locale}
            hasLaserPower={mutations.has('laser')}
            xpLevels={xpLevels}
            unlockedSkills={skills}
            onBuySkill={handleBuySkill}
            onAddXp={(amt) => setXpLevels((x) => x + amt)}
            onGrantLaser={() => setMutations((prev) => new Set(prev).add('laser'))}
          />
        )}

        {tab === 'recipes' && (
          <RecipesPanel
            locale={locale}
            armorSet={armorSet}
            wingsEquipped={wingsEquipped}
            onEquipSet={(set) => {
              setArmorSet(set);
              setTab('sim');
            }}
            onToggleWings={() => {
              setWingsEquipped((w) => !w);
              setTab('sim');
            }}
          />
        )}

        {tab === 'info' && <ModInfoPanel locale={locale} />}
      </main>

      <footer className="footer">
        Alas de Arcángel v{MOD_CONSTANTS.version} · {locale === 'es' ? 'Mod por' : 'Mod by'} {MOD_CONSTANTS.author} · {locale === 'es' ? 'Simulador web para repositorio importado' : 'Web simulator for imported repository'} <code>LULECOCO/Wings</code>
      </footer>
    </div>
  );
}
