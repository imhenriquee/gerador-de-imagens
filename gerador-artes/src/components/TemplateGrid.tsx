'use client';

import { useState, useEffect } from 'react';
import { Image as ImageIcon, RefreshCw } from 'lucide-react';

interface Template {
  filename: string;
  url: string;
}

interface Props {
  selected: string | null;
  onSelect: (url: string) => void;
}

export default function TemplateGrid({ selected, onSelect }: Props) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/templates');
      const data = await res.json();
      setTemplates(data.templates || []);
    } catch {
      setTemplates([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-5 h-5 text-muted animate-spin" />
        <span className="ml-2 text-sm text-muted">Carregando templates...</span>
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="text-center py-12">
        <ImageIcon className="w-10 h-10 text-muted/30 mx-auto mb-3" />
        <p className="text-sm text-muted">Nenhum template encontrado.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-muted">
          {templates.length} templates disponíveis — clique para selecionar
        </p>
        <button
          onClick={fetchTemplates}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-accent transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Atualizar
        </button>
      </div>
      <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
        {templates.map((t) => (
          <button
            key={t.filename}
            onClick={() => onSelect(t.url)}
            className={`relative aspect-[9/16] rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-105 ${
              selected === t.url
                ? 'border-accent shadow-lg shadow-accent/20 ring-2 ring-accent/30'
                : 'border-border hover:border-accent/50'
            }`}
          >
            <img
              src={t.url}
              alt={t.filename}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            {selected === t.url && (
              <div className="absolute inset-0 bg-accent/10 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center">
                  <svg className="w-4 h-4 text-background" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
