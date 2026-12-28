import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ArmorSetId, Locale, MOD_RECIPES, RecipeItem } from '../data/modData';

interface Props {
  locale: Locale;
  armorSet: ArmorSetId;
  wingsEquipped: boolean;
  onEquipSet: (set: ArmorSetId) => void;
  onToggleWings: () => void;
}

export function RecipesPanel({
  locale,
  armorSet,
  wingsEquipped,
  onEquipSet,
  onToggleWings,
}: Props) {
  const [filter, setFilter] = useState<'all' | RecipeItem['category']>('all');

  const visible = filter === 'all'
    ? MOD_RECIPES
    : MOD_RECIPES.filter((r) => r.category === filter);

  const tabs: { id: 'all' | RecipeItem['category']; es: string; en: string }[] = [
    { id: 'all', es: 'Todas (12)', en: 'All (12)' },
    { id: 'power', es: 'Alas', en: 'Wings' },
    { id: 'serum', es: 'Sueros y cámara', en: 'Serums & Chamber' },
    { id: 'optic', es: 'Traje Cíclope', en: 'Cyclops Suit' },
    { id: 'xeno', es: 'Traje Xeno Heroes', en: 'Xeno Heroes Suit' },
  ];

  return (
    <div>
      <div className="filter-row">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`btn btn-sm ${filter === t.id ? 'btn-cyan' : ''}`}
            onClick={() => setFilter(t.id)}
          >
            {t[locale]}
          </button>
        ))}
      </div>

      <div className="recipe-grid">
        {visible.map((recipe) => {
          const slots: ({ color: string; short: string; label: string } | null)[] = [];
          if (recipe.type === 'shaped' && recipe.pattern && recipe.legend) {
            for (let row = 0; row < 3; row++) {
              const line = recipe.pattern[row] ?? '   ';
              for (let col = 0; col < 3; col++) {
                const ch = line[col] ?? ' ';
                const ing = recipe.legend[ch];
                slots.push(
                  ing ? { color: ing.color, short: ing.short, label: ing.label[locale] } : null
                );
              }
            }
          } else if (recipe.ingredients) {
            for (let i = 0; i < 9; i++) {
              const ing = recipe.ingredients[i];
              slots.push(
                ing ? { color: ing.color, short: ing.short, label: ing.label[locale] } : null
              );
            }
          }

          const uniqueIngredients = recipe.type === 'shaped' && recipe.legend
            ? Object.values(recipe.legend)
            : recipe.ingredients ?? [];

          return (
            <div className="recipe-card" key={recipe.id}>
              <div className="recipe-header">
                <img src={recipe.texture} alt={recipe.name[locale]} className="pixel-art" />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{recipe.name[locale]}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>
                    {recipe.type === 'shaped'
                      ? locale === 'es' ? 'Crafteo con forma' : 'Shaped crafting'
                      : locale === 'es' ? 'Crafteo sin forma' : 'Shapeless crafting'}
                  </div>
                </div>
              </div>

              <div className="craft-row">
                <div className="craft-grid">
                  {slots.map((slot, idx) => (
                    <div
                      key={idx}
                      className="craft-slot"
                      title={slot?.label ?? ''}
                      style={
                        slot
                          ? { background: slot.color }
                          : { background: '#1e2636', color: 'transparent' }
                      }
                    >
                      {slot?.short ?? ''}
                    </div>
                  ))}
                </div>
                <ArrowRight size={18} color="#64748b" />
                <div className="craft-output">
                  <img src={recipe.texture} alt={recipe.name[locale]} className="pixel-art" />
                </div>
              </div>

              <div className="legend-list">
                {uniqueIngredients.map((ing) => (
                  <span key={ing.id} className="legend-item">
                    <span className="legend-dot" style={{ background: ing.color }} />
                    {ing.label[locale]}
                  </span>
                ))}
              </div>

              <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', lineHeight: 1.4 }}>
                {recipe.note[locale]}
              </p>

              {recipe.category === 'optic' && (
                <button
                  className={`btn btn-sm ${armorSet === 'optic' ? 'btn-ruby' : ''}`}
                  onClick={() => onEquipSet(armorSet === 'optic' ? 'none' : 'optic')}
                >
                  {armorSet === 'optic'
                    ? locale === 'es' ? 'Quitar traje Cíclope' : 'Unequip Cyclops Suit'
                    : locale === 'es' ? 'Equipar conjunto completo' : 'Equip Full Set'}
                </button>
              )}

              {recipe.category === 'xeno' && (
                <button
                  className={`btn btn-sm ${armorSet === 'xeno' ? 'btn-cyan' : ''}`}
                  onClick={() => onEquipSet(armorSet === 'xeno' ? 'none' : 'xeno')}
                >
                  {armorSet === 'xeno'
                    ? locale === 'es' ? 'Quitar traje Xeno Heroes' : 'Unequip Xeno Suit'
                    : locale === 'es' ? 'Equipar conjunto completo' : 'Equip Full Set'}
                </button>
              )}

              {recipe.id === 'alas_arcangel' && (
                <button
                  className={`btn btn-sm ${wingsEquipped ? 'btn-gold' : ''}`}
                  onClick={onToggleWings}
                >
                  {wingsEquipped
                    ? locale === 'es' ? 'Quitar alas' : 'Unequip Wings'
                    : locale === 'es' ? 'Equipar en simulador' : 'Equip in Simulator'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
