'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getHistory, getGallery, getSavedRefs } from '@/lib/storage';
import { eventTypes } from '@/data/eventTypes';
import {
  Wand2,
  Image,
  Search,
  Clock,
  ArrowRight,
  Church,
  Flame,
} from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({ history: 0, gallery: 0, refs: 0 });

  useEffect(() => {
    setStats({
      history: getHistory().length,
      gallery: getGallery().length,
      refs: getSavedRefs().length,
    });
  }, []);

  return (
    <div>
      {/* Hero */}
      <div className="mb-10">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-xl bg-accent/20 flex items-center justify-center">
            <Church className="w-8 h-8 text-accent" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gênesis Church</h1>
            <p className="text-muted text-sm">Gerador de Artes Profissionais</p>
          </div>
        </div>
        <p className="text-muted max-w-xl">
          Crie designs impactantes para cultos, eventos e celebrações. Escolha o tipo,
          estilo e formato — os prompts são gerados automaticamente.
        </p>
      </div>

      {/* Quick Action */}
      <Link
        href="/gerar"
        className="flex items-center justify-between p-6 rounded-xl bg-gradient-to-r from-accent/20 to-accent/5 border border-accent/30 hover:border-accent transition-all duration-300 mb-8 group"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center group-hover:bg-accent/30 transition-colors">
            <Wand2 className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Gerar Nova Arte</h2>
            <p className="text-sm text-muted">10 tipos de culto, 3 estilos visuais, 3 formatos</p>
          </div>
        </div>
        <ArrowRight className="w-5 h-5 text-accent group-hover:translate-x-1 transition-transform" />
      </Link>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        <Link
          href="/historico"
          className="p-5 rounded-xl bg-card border border-border hover:border-accent/50 transition-colors"
        >
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-accent" />
            <span className="text-2xl font-bold text-foreground">{stats.history}</span>
          </div>
          <p className="text-xs text-muted">Artes Geradas</p>
        </Link>
        <Link
          href="/galeria"
          className="p-5 rounded-xl bg-card border border-border hover:border-accent/50 transition-colors"
        >
          <div className="flex items-center gap-3 mb-2">
            <Image className="w-5 h-5 text-accent" />
            <span className="text-2xl font-bold text-foreground">{stats.gallery}</span>
          </div>
          <p className="text-xs text-muted">Na Galeria</p>
        </Link>
        <Link
          href="/referencias"
          className="p-5 rounded-xl bg-card border border-border hover:border-accent/50 transition-colors"
        >
          <div className="flex items-center gap-3 mb-2">
            <Search className="w-5 h-5 text-accent" />
            <span className="text-2xl font-bold text-foreground">{stats.refs}</span>
          </div>
          <p className="text-xs text-muted">Referências Salvas</p>
        </Link>
      </div>

      {/* Event Types Quick Access */}
      <div>
        <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
          <Flame className="w-4 h-4 text-accent" />
          Tipos de Evento Disponíveis
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {eventTypes.map((et) => (
            <Link
              key={et.id}
              href={`/gerar?tipo=${et.id}`}
              className="p-4 rounded-lg bg-card border border-border hover:border-accent/50 hover:bg-card-hover transition-all group"
            >
              <span className="text-sm font-medium text-foreground group-hover:text-accent transition-colors">
                {et.label}
              </span>
              <p className="text-xs text-muted mt-1">{et.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
