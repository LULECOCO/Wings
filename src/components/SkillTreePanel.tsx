import { CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { CYCLOPS_SKILLS, Locale, SkillId } from '../data/modData';

interface Props {
  locale: Locale;
  hasLaserPower: boolean;
  xpLevels: number;
  unlockedSkills: Set<SkillId>;
  onBuySkill: (id: SkillId) => void;
  onAddXp: (amount: number) => void;
  onGrantLaser: () => void;
}

export function SkillTreePanel({
  locale,
  hasLaserPower,
  xpLevels,
  unlockedSkills,
  onBuySkill,
  onAddXp,
  onGrantLaser,
}: Props) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <Sparkles size={16} color="#f59e0b" />
          {locale === 'es'
            ? 'Árbol de habilidades de Cíclope (K)'
            : 'Cyclops Skill Tree (K)'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button className="btn btn-sm" onClick={() => onAddXp(5)}>+5 XP</button>
          <button className="btn btn-sm" onClick={() => onAddXp(15)}>+15 XP</button>
          <button className="btn btn-sm" onClick={() => onAddXp(30)}>+30 XP</button>
        </div>
      </div>

      <div className="card-body">
        {!hasLaserPower && (
          <div className="notice-bar" style={{ marginBottom: 16 }}>
            <span>
              {locale === 'es'
                ? 'Necesitas la mutación de Poder óptico para desbloquear estas mejoras. El traje de Cíclope no otorga la mutación.'
                : 'You need the Optic Power mutation to unlock these upgrades. The Cyclops suit does not grant the mutation.'}
            </span>
            <button className="btn btn-ruby btn-sm" onClick={onGrantLaser}>
              {locale === 'es' ? 'Activar mutación óptica' : 'Grant Optic Power'}
            </button>
          </div>
        )}

        <div className="tree-layout">
          {CYCLOPS_SKILLS.map((skill) => {
            const unlocked = unlockedSkills.has(skill.id);
            const prereqMet = !skill.prerequisite || unlockedSkills.has(skill.prerequisite);
            const canAfford = xpLevels >= skill.cost;
            const prereqNode = skill.prerequisite
              ? CYCLOPS_SKILLS.find((s) => s.id === skill.prerequisite)
              : null;

            return (
              <div
                key={skill.id}
                className={`skill-node ${
                  unlocked ? 'unlocked' : prereqMet && hasLaserPower ? 'available' : 'locked'
                }`}
              >
                <div className="skill-head">
                  <div className="skill-title" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    {unlocked ? (
                      <CheckCircle2 size={16} color="#34d399" />
                    ) : !prereqMet ? (
                      <Lock size={15} color="#94a3b8" />
                    ) : null}
                    {skill.name[locale]}
                  </div>
                  <span className="skill-cost">{skill.cost} XP</span>
                </div>

                <p style={{ margin: 0, fontSize: 13, color: '#cbd5e1', lineHeight: 1.45 }}>
                  {skill.description[locale]}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 11.5, color: '#94a3b8' }}>
                  <span>
                    {locale === 'es' ? 'Tecla:' : 'Key:'} <span className="kbd">{skill.keybind}</span>
                  </span>
                  {skill.cooldownSec !== null && (
                    <span>
                      {locale === 'es' ? 'Enfriamiento:' : 'Cooldown:'} {skill.cooldownSec}s
                    </span>
                  )}
                  {prereqNode && (
                    <span>
                      {locale === 'es' ? 'Requiere:' : 'Requires:'} {prereqNode.name[locale]}
                    </span>
                  )}
                </div>

                <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                  <button
                    className={`btn ${unlocked ? 'btn-emerald' : 'btn-gold'}`}
                    style={{ width: '100%' }}
                    disabled={unlocked || !hasLaserPower || !prereqMet || !canAfford}
                    onClick={() => onBuySkill(skill.id)}
                  >
                    {unlocked
                      ? locale === 'es' ? 'Desbloqueado' : 'Unlocked'
                      : !hasLaserPower
                        ? locale === 'es' ? 'Requiere mutación óptica' : 'Optic mutation required'
                        : !prereqMet
                          ? locale === 'es' ? 'Bloqueado' : 'Locked'
                          : !canAfford
                            ? locale === 'es' ? `Faltan ${skill.cost - xpLevels} XP` : `Need ${skill.cost - xpLevels} more XP`
                            : locale === 'es' ? `Desbloquear (${skill.cost} XP)` : `Unlock (${skill.cost} XP)`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
