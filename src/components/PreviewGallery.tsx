import { useMemo, useState } from 'react';
import { X, Maximize2 } from 'lucide-react';
import { PREVIEW_ASSETS, type PreviewAsset } from '../data/modData';

type GalleryFilter = 'all' | PreviewAsset['category'];

const GALLERY_TABS: { id: GalleryFilter; label: string }[] = [
  { id: 'all', label: 'Todas (13)' },
  { id: 'modelos', label: 'Modelos 3D' },
  { id: 'comparativa', label: 'Comparativas' },
  { id: 'items', label: 'Items y Trajes' },
];

export function PreviewGallery() {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [lightbox, setLightbox] = useState<PreviewAsset | null>(null);

  const items = useMemo(
    () => (filter === 'all' ? PREVIEW_ASSETS : PREVIEW_ASSETS.filter((p) => p.category === filter)),
    [filter]
  );

  return (
    <section id="galeria" className="scroll-mt-24 py-16 border-b border-[#242c44]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Galería 3D y Texturas
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Renders y hojas de sprites incluidos directamente en el repositorio del mod (previews/).
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#131828] border border-[#242c44] rounded-lg">
          {GALLERY_TABS.map((tab) => (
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((asset) => (
          <button
            key={asset.id}
            type="button"
            onClick={() => setLightbox(asset)}
            className="group text-left bg-[#131828] border border-[#242c44] hover:border-amber-400/70 rounded-xl overflow-hidden transition-colors flex flex-col cursor-pointer"
          >
            <div className="relative aspect-[16/9] w-full bg-[#0b0f1a] border-b border-[#242c44] flex items-center justify-center p-3 overflow-hidden">
              <img
                src={asset.src}
                alt={asset.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                className={`max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.03] ${
                  asset.pixelated ? 'pixelated' : ''
                }`}
              />
              <span
                className="absolute right-2.5 bottom-2.5 p-1.5 rounded-md bg-[#0d111d]/85 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-hidden="true"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{asset.category === 'modelos' ? 'Modelo 3D' : asset.category === 'items' ? 'Sprites' : 'Comparativa'}</span>
                  <span className="font-mono tabular-nums">{asset.version}</span>
                </div>
                <h3 className="mt-1 text-sm font-semibold text-slate-100">{asset.title}</h3>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">{asset.caption}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-5xl w-full bg-[#131828] border border-[#242c44] rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#242c44]">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-100 truncate">{lightbox.title}</h3>
                <p className="text-xs text-slate-400 truncate">
                  {lightbox.caption} · v{lightbox.version}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Cerrar vista ampliada"
                className="p-2 text-slate-300 hover:text-white bg-[#192034] rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 bg-[#0b0f1a] flex items-center justify-center max-h-[75vh]">
              <img
                src={lightbox.src}
                alt={lightbox.title}
                referrerPolicy="no-referrer"
                className={`max-h-[65vh] max-w-full object-contain ${
                  lightbox.pixelated ? 'pixelated' : ''
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
