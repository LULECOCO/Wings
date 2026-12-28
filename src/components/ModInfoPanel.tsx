import { CheckSquare, Keyboard, Package, Square } from 'lucide-react';
import { KEYBINDS, Locale, MOD_CONSTANTS, ROADMAP_ITEMS } from '../data/modData';

interface Props {
  locale: Locale;
}

export function ModInfoPanel({ locale }: Props) {
  return (
    <div className="info-grid">
      <div className="stack">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Keyboard size={16} color="#38bdf8" />
              {locale === 'es' ? 'Controles del mod' : 'Mod Keybinds'}
            </div>
          </div>
          <div className="card-body">
            <table className="key-table">
              <tbody>
                {KEYBINDS.map((kb) => (
                  <tr key={kb.key}>
                    <td style={{ width: 130 }}>
                      <span className="kbd">{kb.key}</span>
                    </td>
                    <td style={{ color: '#e2e8f0' }}>{kb[locale]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Package size={16} color="#f59e0b" />
              {locale === 'es' ? 'Metadatos y dependencias (alas_arcangel.zip)' : 'Mod Metadata & Dependencies'}
            </div>
          </div>
          <div className="card-body">
            <table className="key-table">
              <tbody>
                <tr>
                  <td style={{ color: '#94a3b8' }}>Mod ID / Version</td>
                  <td><code>{MOD_CONSTANTS.modId}</code> · v{MOD_CONSTANTS.version}</td>
                </tr>
                <tr>
                  <td style={{ color: '#94a3b8' }}>Author</td>
                  <td>{MOD_CONSTANTS.author}</td>
                </tr>
                <tr>
                  <td style={{ color: '#94a3b8' }}>Minecraft</td>
                  <td>{MOD_CONSTANTS.minecraftVersion} (Fabric)</td>
                </tr>
                <tr>
                  <td style={{ color: '#94a3b8' }}>Java</td>
                  <td>Java {MOD_CONSTANTS.javaVersion} (Gradle CI uses JDK 25)</td>
                </tr>
                <tr>
                  <td style={{ color: '#94a3b8' }}>Fabric Loader / API</td>
                  <td>{MOD_CONSTANTS.fabricLoader} · {MOD_CONSTANTS.fabricApi}</td>
                </tr>
                <tr>
                  <td style={{ color: '#94a3b8' }}>GeckoLib</td>
                  <td>{MOD_CONSTANTS.geckolib} (Modrinth)</td>
                </tr>
                <tr>
                  <td style={{ color: '#94a3b8' }}>Player Animator</td>
                  <td>{MOD_CONSTANTS.playerAnimator} (Modrinth)</td>
                </tr>
                <tr>
                  <td style={{ color: '#94a3b8' }}>GitHub Action</td>
                  <td><code>.github/workflows/build.yml</code> → <code>mod-alas-arcangel.jar</code></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <CheckSquare size={16} color="#34d399" />
            {locale === 'es' ? 'Hoja de ruta (DEV_ROADMAP.md)' : 'Development Roadmap (DEV_ROADMAP.md)'}
          </div>
        </div>
        <div className="card-body">
          <ul className="roadmap-list">
            {ROADMAP_ITEMS.map((item, idx) => (
              <li key={idx} className={`roadmap-item ${item.done ? 'done' : ''}`}>
                {item.done ? (
                  <CheckSquare size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                ) : (
                  <Square size={16} color="#64748b" style={{ flexShrink: 0, marginTop: 1 }} />
                )}
                <span>{item[locale]}</span>
              </li>
            ))}
          </ul>
          <p style={{ margin: '14px 0 0', fontSize: 12, color: '#94a3b8', lineHeight: 1.5 }}>
            {locale === 'es'
              ? 'Nota sobre migración: el repositorio original es un mod de Minecraft (Java/Fabric) empaquetado en alas_arcangel.zip. No es posible ejecutar un cliente/servidor de Minecraft dentro de este navegador, por lo que esta aplicación web replica las mecánicas principales, probabilidades, recetas y texturas reales del mod en un simulador interactivo. El archivo alas_arcangel.zip y el workflow de GitHub Actions se mantienen intactos.'
              : 'Migration note: the original repository is a Minecraft mod (Java/Fabric) packaged inside alas_arcangel.zip. A Minecraft runtime cannot execute in a Node.js web container, so this web app replicates the core mechanics, probabilities, recipes, and real PNG textures as an interactive simulator. Both alas_arcangel.zip and .github/workflows/build.yml remain untouched.'}
          </p>
        </div>
      </div>
    </div>
  );
}
