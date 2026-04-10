'use client';

import { useState, useEffect } from 'react';
import { PinterestReference } from '@/types';
import { getSavedRefs, saveRef, removeRef, generateId } from '@/lib/storage';
import { Search, Bookmark, BookmarkCheck, ExternalLink, Trash2, Image as ImageIcon, Download, Check, Loader2 } from 'lucide-react';

const suggestedSearches = [
  'church poster design dramatic',
  'worship night flyer gold dark',
  'evangelical church social media design',
  'holy communion poster design',
  'praise and worship concert poster',
  'church conference flyer modern',
  'easter church poster design',
  'church event poster neon',
  'vigilia igreja design',
  'culto de domingo arte',
];

export default function ReferenciasPage() {
  const [savedRefs, setSavedRefs] = useState<PinterestReference[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [manualUrl, setManualUrl] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    setSavedRefs(getSavedRefs());
  }, []);

  const handleSaveManual = () => {
    if (!manualUrl) return;
    const ref: PinterestReference = {
      id: generateId(),
      imageUrl: manualUrl,
      sourceUrl: manualUrl,
      title: manualTitle || 'Referência',
      savedAt: new Date().toISOString(),
    };
    saveRef(ref);
    setSavedRefs(getSavedRefs());
    setManualUrl('');
    setManualTitle('');
  };

  const handleDownloadAsTemplate = async () => {
    if (!downloadUrl) return;
    setDownloading(true);
    setDownloadSuccess(false);
    try {
      const res = await fetch('/api/pinterest/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: downloadUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setDownloadSuccess(true);
        setDownloadUrl('');
        setTimeout(() => setDownloadSuccess(false), 3000);
      }
    } catch {
      // silently fail
    }
    setDownloading(false);
  };

  const handleRemove = (id: string) => {
    removeRef(id);
    setSavedRefs(getSavedRefs());
  };

  const openPinterestSearch = (query: string) => {
    window.open(
      `https://pinterest.com/search/pins/?q=${encodeURIComponent(query)}`,
      '_blank'
    );
  };

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Search className="w-6 h-6 text-accent" />
          <h1 className="text-2xl font-bold text-foreground">Referências Visuais</h1>
        </div>
        <p className="text-sm text-muted">
          Busque inspiração no Pinterest e salve referências para seus designs.
        </p>
      </div>

      {/* Pinterest Search */}
      <div className="mb-6 p-4 rounded-lg bg-card border border-border">
        <h3 className="text-sm font-medium text-foreground mb-3">Buscar no Pinterest</h3>
        <div className="flex gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchQuery && openPinterestSearch(searchQuery)}
            placeholder="Ex: church worship poster dark gold"
            className="flex-1 px-4 py-2.5 rounded-lg bg-background border border-border text-foreground placeholder:text-muted/50 text-sm focus:outline-none focus:border-accent"
          />
          <button
            onClick={() => searchQuery && openPinterestSearch(searchQuery)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E60023] hover:bg-[#cc001f] text-white font-medium text-sm transition-colors"
          >
            <Search className="w-4 h-4" />
            Pinterest
          </button>
        </div>

        {/* Suggested Searches */}
        <div className="mt-3 flex gap-2 flex-wrap">
          {suggestedSearches.map((query) => (
            <button
              key={query}
              onClick={() => openPinterestSearch(query)}
              className="px-3 py-1 rounded-full bg-background border border-border text-xs text-muted hover:text-accent hover:border-accent/50 transition-colors"
            >
              {query}
            </button>
          ))}
        </div>
      </div>

      {/* Manual Reference Add */}
      <div className="mb-8 p-4 rounded-lg bg-card border border-border">
        <h3 className="text-sm font-medium text-foreground mb-3">
          Salvar Referência Manual
        </h3>
        <div className="flex gap-3">
          <input
            type="text"
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="Título da referência"
            className="w-48 px-3 py-2.5 rounded-lg bg-background border border-border text-foreground placeholder:text-muted/50 text-sm focus:outline-none focus:border-accent"
          />
          <input
            type="url"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder="URL da imagem ou pin"
            className="flex-1 px-3 py-2.5 rounded-lg bg-background border border-border text-foreground placeholder:text-muted/50 text-sm focus:outline-none focus:border-accent"
          />
          <button
            onClick={handleSaveManual}
            disabled={!manualUrl}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-background font-medium text-sm transition-colors disabled:opacity-50"
          >
            <Bookmark className="w-4 h-4" />
            Salvar
          </button>
        </div>
      </div>

      {/* Download as Template */}
      <div className="mb-8 p-4 rounded-lg bg-accent/5 border border-accent/20">
        <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          <Download className="w-4 h-4 text-accent" />
          Baixar Imagem como Template
        </h3>
        <p className="text-xs text-muted mb-3">
          Cole a URL de uma imagem do Pinterest ou qualquer site. Ela será salva na pasta de templates para usar no gerador.
        </p>
        <div className="flex gap-3">
          <input
            type="url"
            value={downloadUrl}
            onChange={(e) => setDownloadUrl(e.target.value)}
            placeholder="https://i.pinimg.com/..."
            className="flex-1 px-3 py-2.5 rounded-lg bg-background border border-border text-foreground placeholder:text-muted/50 text-sm focus:outline-none focus:border-accent"
          />
          <button
            onClick={handleDownloadAsTemplate}
            disabled={!downloadUrl || downloading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-background font-medium text-sm transition-colors disabled:opacity-50"
          >
            {downloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : downloadSuccess ? (
              <Check className="w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {downloadSuccess ? 'Salvo!' : 'Baixar Template'}
          </button>
        </div>
      </div>

      {/* Saved References */}
      <div>
        <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
          <BookmarkCheck className="w-4 h-4 text-accent" />
          Referências Salvas ({savedRefs.length})
        </h3>

        {savedRefs.length === 0 ? (
          <div className="text-center py-16">
            <ImageIcon className="w-12 h-12 text-muted/30 mx-auto mb-4" />
            <p className="text-muted text-sm">Nenhuma referência salva.</p>
            <p className="text-muted/50 text-xs mt-1">
              Busque no Pinterest ou adicione URLs manualmente.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedRefs.map((ref) => (
              <div
                key={ref.id}
                className="rounded-lg border border-border bg-card overflow-hidden group"
              >
                <div className="aspect-video bg-background flex items-center justify-center overflow-hidden">
                  <img
                    src={ref.imageUrl}
                    alt={ref.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground truncate">{ref.title}</p>
                    {ref.savedAt && (
                      <p className="text-xs text-muted">
                        {new Date(ref.savedAt).toLocaleDateString('pt-BR')}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <a
                      href={ref.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded text-muted hover:text-accent transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      onClick={() => handleRemove(ref.id)}
                      className="p-1.5 rounded text-muted hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
