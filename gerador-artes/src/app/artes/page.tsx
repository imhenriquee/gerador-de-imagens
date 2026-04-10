'use client';

import { useState, useEffect } from 'react';
import { ArteMetadata } from '@/app/api/artes/route';
import { Sparkles, X, Trash2, Tag, Filter, ExternalLink } from 'lucide-react';

const FORMATOS = ['Todos', 'post', 'story', 'banner', 'flyer'];
const FORMATO_LABELS: Record<string, string> = {
  post: 'Post',
  story: 'Story',
  banner: 'Banner',
  flyer: 'Flyer A4',
};

export default function ArtesPage() {
  const [artes, setArtes] = useState<ArteMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFormato, setSelectedFormato] = useState('Todos');
  const [selectedEvento, setSelectedEvento] = useState('Todos');
  const [selected, setSelected] = useState<ArteMetadata | null>(null);

  const fetchArtes = async () => {
    try {
      const res = await fetch('/api/artes');
      const data = await res.json();
      setArtes(data.artes || []);
    } catch {
      setArtes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtes();
  }, []);

  const handleDelete = async (id: string) => {
    await fetch('/api/artes', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    setSelected(null);
    fetchArtes();
  };

  const eventos = ['Todos', ...Array.from(new Set(artes.map((a) => a.evento)))];

  const filtered = artes.filter((a) => {
    const formatoOk = selectedFormato === 'Todos' || a.formato === selectedFormato;
    const eventoOk = selectedEvento === 'Todos' || a.evento === selectedEvento;
    return formatoOk && eventoOk;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6 text-accent" />
            <h1 className="text-2xl font-bold text-foreground">Artes Geradas</h1>
          </div>
          <p className="text-sm text-muted">
            Designs criados pelo squad via Canva — prontos para publicar.
          </p>
        </div>
        <div className="text-xs text-muted bg-card border border-border rounded-lg px-3 py-2">
          {artes.length} arte{artes.length !== 1 ? 's' : ''} salva{artes.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Filter className="w-3.5 h-3.5 text-muted" />
            <span className="text-xs text-muted font-medium">Formato</span>
          </div>
          <div className="flex gap-2">
            {FORMATOS.map((f) => (
              <button
                key={f}
                onClick={() => setSelectedFormato(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  selectedFormato === f
                    ? 'bg-accent text-background'
                    : 'bg-card border border-border text-muted hover:text-foreground'
                }`}
              >
                {f === 'Todos' ? 'Todos' : FORMATO_LABELS[f] || f}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Tag className="w-3.5 h-3.5 text-muted" />
            <span className="text-xs text-muted font-medium">Evento</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {eventos.map((e) => (
              <button
                key={e}
                onClick={() => setSelectedEvento(e)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  selectedEvento === e
                    ? 'bg-accent text-background'
                    : 'bg-card border border-border text-muted hover:text-foreground'
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-20">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted text-sm">Carregando artes...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Sparkles className="w-12 h-12 text-muted/30 mx-auto mb-4" />
          <p className="text-muted text-sm">Nenhuma arte gerada ainda.</p>
          <p className="text-muted/50 text-xs mt-1">
            Execute o squad <code className="bg-card px-1.5 py-0.5 rounded text-accent">criador-artes-genesis</code> para gerar artes.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((arte) => (
            <div
              key={arte.id}
              onClick={() => setSelected(arte)}
              className="group relative rounded-lg overflow-hidden border border-border cursor-pointer hover:border-accent transition-colors bg-card"
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={arte.url}
                  alt={arte.evento}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-3">
                <p className="text-xs font-medium text-foreground truncate">{arte.evento}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-muted">{arte.data}</span>
                  <span className="px-1.5 py-0.5 bg-accent/20 text-accent rounded text-[10px] font-medium">
                    {FORMATO_LABELS[arte.formato] || arte.formato}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {selected && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-8"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-xl overflow-hidden bg-card border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={selected.url}
                alt={selected.evento}
                className="w-full max-h-[70vh] object-contain bg-black"
              />
              <div className="absolute top-3 right-3 flex gap-2">
                <a
                  href={selected.url}
                  download={selected.filename}
                  className="p-2 rounded-lg bg-accent/80 hover:bg-accent text-background transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  onClick={() => handleDelete(selected.id)}
                  className="p-2 rounded-lg bg-red-500/80 hover:bg-red-500 text-white transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelected(null)}
                  className="p-2 rounded-lg bg-black/50 hover:bg-black/70 text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-foreground">{selected.evento}</h3>
                  {selected.tema && (
                    <p className="text-sm text-accent mt-0.5">"{selected.tema}"</p>
                  )}
                  <p className="text-xs text-muted mt-1">{selected.data}</p>
                </div>
                <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-xs font-medium">
                  {FORMATO_LABELS[selected.formato] || selected.formato}
                </span>
              </div>
              {selected.tags.length > 0 && (
                <div className="flex gap-1.5 flex-wrap mt-3">
                  {selected.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 bg-background border border-border rounded text-[10px] text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
