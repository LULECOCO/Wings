import { useEffect, useRef } from 'react';
import {
  ArmorSetId,
  Locale,
  MOD_CONSTANTS,
  MutationId,
  SkillId,
} from '../data/modData';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'endrod' | 'spark' | 'cloud' | 'flash';
}

export interface ArenaProps {
  locale: Locale;
  mutations: Set<MutationId>;
  skills: Set<SkillId>;
  isSoldier: boolean;
  armorSet: ArmorSetId;
  wingsEquipped: boolean;
  invisible: boolean;
  flying: boolean;
  eyesClosed: boolean;
  firing: boolean;
  overheated: boolean;
  heat: number;
  intensity: number;
  longRange: boolean;
  haloTicks: number;
  flashTicks: number;
  boostTicks: number;
  haloPulse: number;
  flashPulse: number;
  boostPulse: number;
  toast: string | null;
  onGroundBoost: () => void;
  onToggleFiring: (next: boolean) => void;
  onAdjustIntensity: (delta: number) => void;
}

export function MutantArena(props: ArenaProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const simRef = useRef({
    px: 0, // offset from center X in world px
    py: 0, // height above ground in px
    vy: 0,
    aimX: 0.85,
    aimY: 0.05,
    mouseWorldX: 600,
    mouseWorldY: 200,
    particles: [] as Particle[],
    lastHaloPulse: 0,
    lastFlashPulse: 0,
    lastBoostPulse: 0,
    flashAlpha: 0,
    flashPoint: { x: 0, y: 0 },
    haloAlpha: 0,
    tick: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(200, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const p = propsRef.current;
      const s = simRef.current;
      s.tick += dt * 20;

      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      const groundY = h - 76;
      const playerScale = p.isSoldier ? 1.15 : 1.0;
      const charX = w * 0.28 + s.px;
      const canFly = p.mutations.has('wings') || p.wingsEquipped;
      const targetFlyHeight = canFly && p.flying ? 78 + Math.sin(s.tick * 0.22) * 10 : 0;

      // Physics for ground boost or flight
      if (canFly && p.flying) {
        s.py += (targetFlyHeight - s.py) * Math.min(1, dt * 6);
        s.vy = 0;
      } else {
        s.py += s.vy * dt;
        if (s.py > 0) {
          s.vy -= 560 * dt;
        } else {
          s.py = 0;
          s.vy = 0;
        }
      }

      const charBaseY = groundY - s.py;
      const eyeX = charX + 6 * playerScale;
      const eyeY = charBaseY - 62 * playerScale;

      // Trigger Halo visual pulse
      if (p.haloPulse !== s.lastHaloPulse) {
        s.lastHaloPulse = p.haloPulse;
        s.haloAlpha = 1;
        for (let i = 0; i < 36; i++) {
          const angle = (Math.PI * 2 * i) / 36;
          s.particles.push({
            x: charX + Math.cos(angle) * 32,
            y: charBaseY - 38 + Math.sin(angle) * 14,
            vx: Math.cos(angle) * 90,
            vy: Math.sin(angle) * 36 - 20,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.25,
            size: i % 2 === 0 ? 4 : 3,
            color: i % 2 === 0 ? '#fef9c3' : '#38bdf8',
            kind: i % 2 === 0 ? 'endrod' : 'spark',
          });
        }
      }

      // Trigger Optic Flash visual pulse
      if (p.flashPulse !== s.lastFlashPulse) {
        s.lastFlashPulse = p.flashPulse;
        const dx = s.mouseWorldX - eyeX;
        const dy = s.mouseWorldY - eyeY;
        const len = Math.hypot(dx, dy) || 1;
        const fx = eyeX + (dx / len) * 170;
        const fy = Math.min(groundY - 4, Math.max(24, eyeY + (dy / len) * 170));
        s.flashPoint = { x: fx, y: fy };
        s.flashAlpha = 1;
        for (let i = 0; i < 42; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 50 + Math.random() * 190;
          s.particles.push({
            x: fx,
            y: fy,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.35,
            size: Math.random() > 0.4 ? 4 : 2.5,
            color: Math.random() > 0.35 ? '#fef08a' : '#f87171',
            kind: 'flash',
          });
        }
      }

      // Trigger ground boost velocity
      if (p.boostPulse !== s.lastBoostPulse) {
        s.lastBoostPulse = p.boostPulse;
        s.vy = Math.max(s.vy, 290 + p.intensity * 30);
        for (let i = 0; i < 18; i++) {
          s.particles.push({
            x: charX + (Math.random() - 0.5) * 40,
            y: groundY - 4,
            vx: (Math.random() - 0.5) * 130,
            vy: -40 - Math.random() * 100,
            life: 0,
            maxLife: 0.5 + Math.random() * 0.3,
            size: 5 + Math.random() * 4,
            color: Math.random() > 0.35 ? '#e2e8f0' : '#fef9c3',
            kind: 'cloud',
          });
        }
      }

      s.haloAlpha = Math.max(0, s.haloAlpha - dt * 1.4);
      s.flashAlpha = Math.max(0, s.flashAlpha - dt * 2.1);

      // Wing END_ROD particles when flying
      if (canFly && p.flying && !p.invisible && Math.random() < dt * 14) {
        s.particles.push({
          x: charX + (Math.random() - 0.5) * 42,
          y: charBaseY - 38 + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 20,
          vy: 15 + Math.random() * 25,
          life: 0,
          maxLife: 0.7,
          size: 3,
          color: '#fef9c3',
          kind: 'endrod',
        });
      }

      // Update particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          s.particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.96;
        if (pt.kind !== 'cloud') pt.vy += 40 * dt;
      }

      // DRAW BACKGROUND (twilight sky + Minecraft-like voxel hills + stars)
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, '#0a1020');
      sky.addColorStop(0.55, '#13203d');
      sky.addColorStop(1, '#1d3154');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, groundY);

      // Subtle blocky stars
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 193) % 97) * (w / 97);
        const sy = ((i * 71) % 53) * ((groundY * 0.6) / 53);
        const sz = i % 5 === 0 ? 3 : 2;
        ctx.globalAlpha = 0.25 + 0.35 * Math.sin(now * 0.0015 + i);
        ctx.fillRect(Math.floor(sx), Math.floor(sy), sz, sz);
      }
      ctx.globalAlpha = 1;

      // Distant blocky mountains
      ctx.fillStyle = '#111b2e';
      for (let x = 0; x < w + 40; x += 40) {
        const hill = 34 + Math.floor(Math.abs(Math.sin(x * 0.011)) * 58);
        ctx.fillRect(x, groundY - hill, 41, hill);
      }
      ctx.fillStyle = '#17253d';
      for (let x = 0; x < w + 32; x += 32) {
        const hill = 18 + Math.floor(Math.abs(Math.cos(x * 0.019 + 1.1)) * 30);
        ctx.fillRect(x, groundY - hill, 33, hill);
      }

      // Target dummy / practice pillar on right
      const pillarX = Math.floor(w * 0.78);
      const pillarTop = groundY - 128;
      ctx.fillStyle = '#334155';
      ctx.fillRect(pillarX, pillarTop, 42, 128);
      ctx.fillStyle = '#475569';
      for (let by = pillarTop; by < groundY; by += 32) {
        ctx.fillRect(pillarX + 2, by + 2, 38, 28);
      }
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(pillarX + 10, pillarTop + 18, 22, 22);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(pillarX + 15, pillarTop + 23, 12, 12);

      // Ground blocks (grass top + dirt)
      const tile = 32;
      for (let x = 0; x < w + tile; x += tile) {
        ctx.fillStyle = (Math.floor(x / tile) % 2 === 0) ? '#3f6212' : '#4d7c0f';
        ctx.fillRect(x, groundY, tile, 12);
        ctx.fillStyle = (Math.floor(x / tile) % 2 === 0) ? '#443025' : '#3d2a20';
        ctx.fillRect(x, groundY + 12, tile, h - groundY);
        ctx.fillStyle = '#291c15';
        ctx.fillRect(x, groundY + 12, tile, 2);
      }

      // Player shadow on ground
      const shadowScale = Math.max(0.35, 1 - s.py / 180);
      ctx.fillStyle = `rgba(0, 0, 0, ${0.42 * shadowScale})`;
      ctx.fillRect(charX - 20 * shadowScale, groundY - 2, 40 * shadowScale, 6);

      // Halo ring behind/around player
      if (s.haloAlpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = `rgba(254, 240, 138, ${s.haloAlpha * 0.9})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(charX, charBaseY - 38 * playerScale, 36 + (1 - s.haloAlpha) * 28, 16 + (1 - s.haloAlpha) * 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Compute beam raycast if active
      const fullOptic = p.armorSet === 'optic';
      const canShoot =
        p.mutations.has('laser') &&
        p.firing &&
        !p.overheated &&
        (!p.eyesClosed || fullOptic);

      let beamEndX = eyeX;
      let beamEndY = eyeY;
      let beamHitGround = false;
      let beamHitPillar = false;

      if (canShoot) {
        const dx = s.mouseWorldX - eyeX;
        const dy = s.mouseWorldY - eyeY;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const maxDist = (p.longRange ? MOD_CONSTANTS.beamBaseRange + MOD_CONSTANTS.beamLongRangeBonus : MOD_CONSTANTS.beamBaseRange) * 12;

        let bestT = maxDist;
        // Ground intersection
        if (uy > 0.001) {
          const tG = (groundY - eyeY) / uy;
          if (tG > 0 && tG < bestT) {
            bestT = tG;
            beamHitGround = true;
            beamHitPillar = false;
          }
        }
        // Pillar intersection
        if (ux > 0.001 && eyeX < pillarX) {
          const tP = (pillarX - eyeX) / ux;
          const hitY = eyeY + uy * tP;
          if (tP > 0 && tP < bestT && hitY >= pillarTop && hitY <= groundY) {
            bestT = tP;
            beamHitPillar = true;
            beamHitGround = false;
          }
        }
        beamEndX = eyeX + ux * bestT;
        beamEndY = eyeY + uy * bestT;

        if ((beamHitGround || beamHitPillar) && Math.random() < dt * 28) {
          s.particles.push({
            x: beamEndX,
            y: beamEndY,
            vx: (Math.random() - 0.5) * 140,
            vy: -30 - Math.random() * 110,
            life: 0,
            maxLife: 0.35 + Math.random() * 0.25,
            size: Math.random() > 0.3 ? 3 : 2,
            color: Math.random() > 0.35 ? '#fef08a' : '#ef4444',
            kind: 'spark',
          });
        }

        // Ground boost check matching Laser.java (intensity >= 3, aiming downward, hitting ground)
        if (
          beamHitGround &&
          uy >= 0.35 &&
          p.intensity >= 3 &&
          p.skills.has('ground_boost') &&
          p.boostTicks <= 0
        ) {
          p.onGroundBoost();
        }
      }

      // Draw Player Character
      ctx.save();
      ctx.translate(charX, charBaseY);
      ctx.scale(playerScale, playerScale);
      if (p.invisible) {
        ctx.globalAlpha = 0.28 + Math.sin(s.tick * 0.25) * 0.05;
      }

      // Wings behind player
      if (canFly) {
        const isMutantWing = p.mutations.has('wings');
        const flap = p.flying ? Math.sin(s.tick * 0.55) * 0.28 : 0.06;
        const drawWing = (side: number) => {
          ctx.save();
          ctx.translate(side * 6, -44);
          ctx.rotate(side * (0.28 + flap));
          ctx.fillStyle = isMutantWing ? '#e2e8f0' : '#f8fafc';
          ctx.fillRect(side === 1 ? 0 : -46, -12, 46, 12);
          ctx.fillStyle = isMutantWing ? '#cbd5e1' : '#fde68a';
          ctx.fillRect(side === 1 ? 6 : -54, 0, 48, 10);
          ctx.fillStyle = isMutantWing ? '#94a3b8' : '#e2e8f0';
          ctx.fillRect(side === 1 ? 2 : -36, 10, 34, 8);
          ctx.restore();
        };
        drawWing(-1);
        drawWing(1);
      }

      // Armor palette
      const isOptic = p.armorSet === 'optic';
      const isXeno = p.armorSet === 'xeno';
      const legColor = isOptic ? '#1d4ed8' : isXeno ? '#1e3a8a' : '#2563eb';
      const bootColor = isOptic ? '#eab308' : isXeno ? '#0ea5e9' : '#334155';
      const torsoColor = isOptic ? '#1e40af' : isXeno ? '#0f172a' : '#0ea5e9';
      const trimColor = isOptic ? '#eab308' : isXeno ? '#38bdf8' : '#0284c7';
      const skinColor = '#e2a882';

      // Legs
      ctx.fillStyle = legColor;
      ctx.fillRect(-10, -26, 9, 20);
      ctx.fillRect(1, -26, 9, 20);
      ctx.fillStyle = bootColor;
      ctx.fillRect(-10, -8, 9, 8);
      ctx.fillRect(1, -8, 9, 8);

      // Torso
      ctx.fillStyle = torsoColor;
      ctx.fillRect(-11, -52, 22, 27);
      if (isOptic || isXeno) {
        ctx.fillStyle = trimColor;
        ctx.fillRect(-11, -52, 22, 4);
        ctx.fillRect(-2, -48, 4, 22);
        if (isOptic) {
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(-11, -30, 22, 4);
        }
      }

      // Back arm
      ctx.fillStyle = isOptic ? '#1d4ed8' : isXeno ? '#1e293b' : skinColor;
      ctx.fillRect(-19, -50, 7, 22);

      // Head
      ctx.fillStyle = isXeno ? '#1e3a8a' : isOptic ? '#1e40af' : skinColor;
      ctx.fillRect(-11, -74, 22, 22);
      if (!isXeno && !isOptic) {
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-11, -74, 22, 6);
      }

      // Eyes / Cyclops Visor
      if (isOptic) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-11, -67, 22, 8);
        ctx.fillStyle = canShoot ? '#ff3b3b' : '#b91c1c';
        ctx.fillRect(-8, -65, 19, 4);
      } else if (isXeno) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(1, -65, 8, 3);
      } else if (p.eyesClosed) {
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(-2, -64, 10, 2);
      } else {
        ctx.fillStyle = p.mutations.has('laser') ? '#ef4444' : '#0f172a';
        ctx.fillRect(1, -65, 4, 4);
        ctx.fillRect(7, -65, 4, 4);
      }

      // Front arm (raises to visor when firing!)
      ctx.save();
      ctx.translate(13, -49);
      if (canShoot) {
        ctx.rotate(-2.1);
      }
      ctx.fillStyle = isOptic ? '#eab308' : isXeno ? '#0ea5e9' : skinColor;
      ctx.fillRect(-3, 0, 7, 22);
      ctx.restore();

      // Super Soldier aura rim
      if (p.isSoldier && !p.invisible) {
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-12, -75, 24, 75);
      }

      ctx.restore();

      // Optic beam rendering
      if (canShoot) {
        const visualLevel = p.longRange ? Math.min(5, p.intensity + 1) : p.intensity;
        const beamW = 4 + visualLevel * 3.5;

        ctx.save();
        ctx.lineCap = 'round';
        // Outer glow
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.lineWidth = beamW * 2.4;
        ctx.beginPath();
        ctx.moveTo(eyeX, eyeY);
        ctx.lineTo(beamEndX, beamEndY);
        ctx.stroke();

        // Ruby body
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = beamW;
        ctx.beginPath();
        ctx.moveTo(eyeX, eyeY);
        ctx.lineTo(beamEndX, beamEndY);
        ctx.stroke();

        // White-hot core
        ctx.strokeStyle = '#ffe4e6';
        ctx.lineWidth = Math.max(2, beamW * 0.38);
        ctx.beginPath();
        ctx.moveTo(eyeX, eyeY);
        ctx.lineTo(beamEndX, beamEndY);
        ctx.stroke();

        // Impact flare
        if (beamHitGround || beamHitPillar) {
          const r = 10 + visualLevel * 3 + Math.sin(s.tick * 1.4) * 3;
          const grad = ctx.createRadialGradient(beamEndX, beamEndY, 1, beamEndX, beamEndY, r * 2);
          grad.addColorStop(0, 'rgba(255, 240, 240, 0.95)');
          grad.addColorStop(0.4, 'rgba(239, 68, 68, 0.65)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(beamEndX, beamEndY, r * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Flash explosion
      if (s.flashAlpha > 0.02) {
        ctx.save();
        const r = 24 + (1 - s.flashAlpha) * 84;
        const grad = ctx.createRadialGradient(
          s.flashPoint.x,
          s.flashPoint.y,
          2,
          s.flashPoint.x,
          s.flashPoint.y,
          r
        );
        grad.addColorStop(0, `rgba(255, 255, 255, ${s.flashAlpha})`);
        grad.addColorStop(0.5, `rgba(254, 240, 138, ${s.flashAlpha * 0.65})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.flashPoint.x, s.flashPoint.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw particles
      for (const pt of s.particles) {
        const a = 1 - pt.life / pt.maxLife;
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      // Blindness vignette if eyes are closed without full Cyclops suit
      if (p.eyesClosed && !fullOptic && p.mutations.has('laser')) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fca5a5';
        ctx.font = '600 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          p.locale === 'es'
            ? 'Ojos cerrados (ceguera sin el traje completo de Cíclope)'
            : 'Eyes closed (blindness active without full Cyclops suit)',
          w / 2,
          h / 2
        );
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const heatPct = Math.round((props.heat * 100) / MOD_CONSTANTS.maxHeat);
  const fullOptic = props.armorSet === 'optic';
  const beamStatus = props.eyesClosed && !fullOptic
    ? props.locale === 'es' ? 'Ojos cerrados' : 'Eyes closed'
    : props.overheated
      ? props.locale === 'es' ? 'Visor enfriándose' : 'Visor cooling'
      : props.firing && props.mutations.has('laser')
        ? props.locale === 'es' ? 'Rayo óptico activo' : 'Optic beam active'
        : props.locale === 'es' ? 'En espera' : 'Standby';

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    simRef.current.mouseWorldX = e.clientX - rect.left;
    simRef.current.mouseWorldY = e.clientY - rect.top;
  };

  return (
    <div className="canvas-wrap">
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerDown={(e) => {
          handlePointerMove(e);
          if (props.mutations.has('laser')) props.onToggleFiring(true);
        }}
        onPointerUp={() => props.onToggleFiring(false)}
        onPointerLeave={() => props.onToggleFiring(false)}
        onWheel={(e) => {
          if (e.shiftKey && props.mutations.has('laser')) {
            e.preventDefault();
            props.onAdjustIntensity(e.deltaY < 0 ? 1 : -1);
          }
        }}
      />

      <div className="hud-overlay-top">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <span className={`hud-badge ${props.overheated || props.firing ? 'red' : ''}`}>
            {beamStatus}
          </span>
          {props.longRange && props.mutations.has('laser') && (
            <span className="hud-badge cyan">
              {props.locale === 'es' ? 'Alcance 52m' : 'Range 52m'}
            </span>
          )}
          {props.invisible && (
            <span className="hud-badge cyan">
              {props.locale === 'es' ? 'Invisible' : 'Invisible'}
              {props.armorSet === 'xeno' ? ' · Speed II' : ''}
            </span>
          )}
          {props.flying && (props.mutations.has('wings') || props.wingsEquipped) && (
            <span className="hud-badge gold">
              {props.locale === 'es' ? 'Volando' : 'Flying'}
              {props.armorSet === 'xeno' ? ' · 0.09' : ' · 0.05'}
            </span>
          )}
        </div>
        <span className="hud-badge">
          {props.locale === 'es' ? 'Clic o V para rayo' : 'Click or V to fire'}
        </span>
      </div>

      {props.toast && <div className="hud-toast">{props.toast}</div>}

      <div className="hud-heat">
        <span className="pixel-font" style={{ fontSize: 11, minWidth: 92 }}>
          {props.locale === 'es' ? 'INT' : 'LVL'} {props.intensity}/5
        </span>
        <div className="heat-track">
          <div
            className="heat-fill"
            style={{
              width: `${heatPct}%`,
              background: props.overheated
                ? '#ef4444'
                : heatPct > 70
                  ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
                  : 'linear-gradient(90deg, #38bdf8, #ef4444)',
            }}
          />
        </div>
        <span className="pixel-font" style={{ fontSize: 11, minWidth: 74, textAlign: 'right' }}>
          {heatPct}% {fullOptic ? '(-1/+5)' : '(-2/+2)'}
        </span>
      </div>
    </div>
  );
}
