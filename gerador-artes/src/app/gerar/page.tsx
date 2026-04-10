'use client';

import { useState } from 'react';
import { EventType, Format, Style } from '@/types';
import { eventTypes } from '@/data/eventTypes';
import { defaultChurch } from '@/data/church';
import { textPresets, TextPreset } from '@/lib/textPresets';
import TemplateGrid from '@/components/TemplateGrid';
import ImageEditor from '@/components/ImageEditor';
import { Wand2, ChevronDown, ChevronUp, Palette, Layout } from 'lucide-react';

const formats: { id: Format; label: string; size: string }[] = [
  { id: 'story', label: 'Story', size: '1080×1920' },
  { id: 'feed', label: 'Feed', size: '1080×1080' },
  { id: 'poster', label: 'Poster', size: 'A4' },
];

export default function GerarPage() {
  // Form
  const [eventType, setEventType] = useState<EventType>('culto-domingo');
  const [format, setFormat] = useState<Format>('story');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('19h');
  const [churchName, setChurchName] = useState(defaultChurch.name);
  const [address, setAddress] = useState(defaultChurch.address);
  const [theme, setTheme] = useState('');
  const [verse, setVerse] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [showOptional, setShowOptional] = useState(false);

  // Template & Preset
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<TextPreset>(textPresets[0]);

  const editorData = {
    eventType,
    date: date || 'Domingo, 12/04',
    time,
    churchName,
    address,
    theme: theme || undefined,
    verse: verse || undefined,
    speaker: speaker || undefined,
  };

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Wand2 className="w-6 h-6 text-accent" />
          <h1 className="text-2xl font-bold text-foreground">Gerar Arte</h1>
        </div>
        <p className="text-sm text-muted">
          Escolha o evento, template e estilo de texto para gerar sua arte.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
        {/* Left: Form + Templates */}
        <div className="space-y-6">
          {/* Event Type */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Tipo de Culto / Evento
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
              {eventTypes.map((et) => (
                <button
                  key={et.id}
                  onClick={() => setEventType(et.id)}
                  className={`p-2.5 rounded-lg border text-xs text-left transition-all ${
                    eventType === et.id
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-border bg-card text-muted hover:border-accent/50'
                  }`}
                >
                  <span className="font-medium block">{et.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Format + Date/Time Row */}
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-foreground mb-2">Formato</label>
              <div className="flex gap-2">
                {formats.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFormat(f.id)}
                    className={`flex-1 px-2 py-2 rounded-lg border text-xs transition-all ${
                      format === f.id
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-border bg-card text-muted hover:border-accent/50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-2">Data</label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="Domingo, 12/04"
                className="w-full px-3 py-2 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-2">Horário</label>
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="19h"
                className="w-full px-3 py-2 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-2">Igreja</label>
              <input
                type="text"
                value={churchName}
                onChange={(e) => setChurchName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:border-accent text-xs"
              />
            </div>
          </div>

          {/* Optional Fields */}
          <button
            onClick={() => setShowOptional(!showOptional)}
            className="flex items-center gap-2 text-xs text-muted hover:text-accent transition-colors"
          >
            {showOptional ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            Campos opcionais (tema, versículo, preletor)
          </button>

          {showOptional && (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-foreground mb-2">Tema / Título</label>
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="Noite de Fogo"
                  className="w-full px-3 py-2 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-2">Versículo</label>
                <input
                  type="text"
                  value={verse}
                  onChange={(e) => setVerse(e.target.value)}
                  placeholder="João 3:16"
                  className="w-full px-3 py-2 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-2">Preletor</label>
                <input
                  type="text"
                  value={speaker}
                  onChange={(e) => setSpeaker(e.target.value)}
                  placeholder="Pr. João Silva"
                  className="w-full px-3 py-2 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent text-xs"
                />
              </div>
            </div>
          )}

          {/* Text Preset Selection */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Layout className="w-4 h-4 text-accent" />
              Layout do Texto
            </label>
            <div className="flex gap-2">
              {textPresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setSelectedPreset(preset)}
                  className={`flex-1 p-3 rounded-lg border text-left transition-all ${
                    selectedPreset.id === preset.id
                      ? 'border-accent bg-accent/10'
                      : 'border-border bg-card hover:border-accent/50'
                  }`}
                >
                  <span className={`text-xs font-medium block ${
                    selectedPreset.id === preset.id ? 'text-accent' : 'text-foreground'
                  }`}>
                    {preset.name}
                  </span>
                  <span className="text-[10px] text-muted">{preset.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Template Grid */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Palette className="w-4 h-4 text-accent" />
              Escolha um Template
            </label>
            <TemplateGrid
              selected={selectedTemplate}
              onSelect={setSelectedTemplate}
            />
          </div>
        </div>

        {/* Right: Preview */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          <h3 className="text-sm font-medium text-foreground mb-3">Preview</h3>
          {selectedTemplate ? (
            <ImageEditor
              templateUrl={selectedTemplate}
              preset={selectedPreset}
              data={editorData}
              format={format}
            />
          ) : (
            <div className="aspect-[9/16] rounded-xl border-2 border-dashed border-border flex items-center justify-center bg-card/50">
              <div className="text-center px-6">
                <Palette className="w-8 h-8 text-muted/30 mx-auto mb-3" />
                <p className="text-sm text-muted">Selecione um template</p>
                <p className="text-xs text-muted/50 mt-1">Clique em uma imagem abaixo</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
