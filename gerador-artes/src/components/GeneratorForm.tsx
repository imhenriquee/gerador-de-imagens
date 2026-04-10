'use client';

import { useState } from 'react';
import { GenerationInput, Style, Format, EventType } from '@/types';
import { eventTypes } from '@/data/eventTypes';
import { defaultChurch } from '@/data/church';
import { buildPrompts } from '@/lib/promptBuilder';
import { styleLabels, styleColors, styleDescriptions } from '@/lib/promptBuilder';
import { addHistory, generateId } from '@/lib/storage';
import PromptPreview from './PromptPreview';
import { Wand2, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

const formats: { id: Format; label: string; size: string }[] = [
  { id: 'story', label: 'Story', size: '1080×1920' },
  { id: 'feed', label: 'Feed', size: '1080×1080' },
  { id: 'poster', label: 'Poster', size: 'A4' },
];

const allStyles: Style[] = ['dramatico', 'elegante', 'moderno'];

export default function GeneratorForm() {
  const [eventType, setEventType] = useState<EventType>('culto-domingo');
  const [format, setFormat] = useState<Format>('story');
  const [selectedStyles, setSelectedStyles] = useState<Style[]>([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('19h');
  const [churchName, setChurchName] = useState(defaultChurch.name);
  const [address, setAddress] = useState(defaultChurch.address);
  const [theme, setTheme] = useState('');
  const [verse, setVerse] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [ribbonText, setRibbonText] = useState('');
  const [showOptional, setShowOptional] = useState(false);
  const [generatedPrompts, setGeneratedPrompts] = useState<ReturnType<typeof buildPrompts>>([]);
  const [lastInput, setLastInput] = useState<GenerationInput | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const toggleStyle = (style: Style) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleGenerate = () => {
    setIsGenerating(true);

    const input: GenerationInput = {
      eventType,
      format,
      styles: selectedStyles.length > 0 ? selectedStyles : allStyles,
      date: date || 'Domingo',
      time,
      churchName,
      address,
      theme: theme || undefined,
      verse: verse || undefined,
      speaker: speaker || undefined,
      ribbonText: ribbonText || undefined,
    };

    const prompts = buildPrompts(input);
    setGeneratedPrompts(prompts);
    setLastInput(input);

    addHistory({
      id: generateId(),
      createdAt: new Date().toISOString(),
      input,
      prompts,
    });

    setTimeout(() => setIsGenerating(false), 500);
  };

  return (
    <div className="space-y-8">
      {/* Event Type */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          Tipo de Culto / Evento
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {eventTypes.map((et) => (
            <button
              key={et.id}
              onClick={() => setEventType(et.id)}
              className={`p-3 rounded-lg border text-sm text-left transition-all duration-200 ${
                eventType === et.id
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-border bg-card text-muted hover:border-accent/50 hover:text-foreground'
              }`}
            >
              <span className="font-medium block">{et.label}</span>
              <span className="text-xs opacity-70">{et.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Format */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-3">Formato</label>
        <div className="flex gap-3">
          {formats.map((f) => (
            <button
              key={f.id}
              onClick={() => setFormat(f.id)}
              className={`px-5 py-3 rounded-lg border text-sm transition-all duration-200 ${
                format === f.id
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-border bg-card text-muted hover:border-accent/50'
              }`}
            >
              <span className="font-medium">{f.label}</span>
              <span className="block text-xs opacity-70">{f.size}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Styles */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          Estilo Visual{' '}
          <span className="text-muted font-normal">(vazio = todos)</span>
        </label>
        <div className="flex gap-3">
          {allStyles.map((style) => (
            <button
              key={style}
              onClick={() => toggleStyle(style)}
              className={`flex-1 p-4 rounded-lg border text-sm transition-all duration-200 ${
                selectedStyles.includes(style)
                  ? 'border-accent bg-accent/10'
                  : 'border-border bg-card hover:border-accent/50'
              }`}
            >
              <div
                className="w-3 h-3 rounded-full mb-2"
                style={{ background: styleColors[style] }}
              />
              <span className="font-medium block" style={{ color: styleColors[style] }}>
                {styleLabels[style]}
              </span>
              <span className="text-xs text-muted">{styleDescriptions[style]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Date & Time */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Data</label>
          <input
            type="text"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            placeholder="Ex: Domingo, 13/04"
            className="w-full px-4 py-3 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent transition-colors text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Horário</label>
          <input
            type="text"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="Ex: 19h"
            className="w-full px-4 py-3 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent transition-colors text-sm"
          />
        </div>
      </div>

      {/* Church Info */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Nome da Igreja
          </label>
          <input
            type="text"
            value={churchName}
            onChange={(e) => setChurchName(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:border-accent transition-colors text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Endereço</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:border-accent transition-colors text-sm"
          />
        </div>
      </div>

      {/* Optional Fields Toggle */}
      <button
        onClick={() => setShowOptional(!showOptional)}
        className="flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors"
      >
        {showOptional ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        Campos opcionais (tema, versículo, preletor, faixa)
      </button>

      {showOptional && (
        <div className="grid grid-cols-2 gap-4 animate-in fade-in">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Tema / Título
            </label>
            <input
              type="text"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="Ex: Noite de Fogo"
              className="w-full px-4 py-3 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent transition-colors text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Versículo</label>
            <input
              type="text"
              value={verse}
              onChange={(e) => setVerse(e.target.value)}
              placeholder="Ex: João 3:16"
              className="w-full px-4 py-3 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent transition-colors text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Preletor / Pregador
            </label>
            <input
              type="text"
              value={speaker}
              onChange={(e) => setSpeaker(e.target.value)}
              placeholder="Ex: Pr. João Silva"
              className="w-full px-4 py-3 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent transition-colors text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Faixa Diagonal
            </label>
            <input
              type="text"
              value={ribbonText}
              onChange={(e) => setRibbonText(e.target.value)}
              placeholder="Ex: ENTRADA FRANCA"
              className="w-full px-4 py-3 rounded-lg bg-card border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent transition-colors text-sm"
            />
          </div>
        </div>
      )}

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={isGenerating}
        className="w-full py-4 rounded-lg bg-accent hover:bg-accent-hover text-background font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isGenerating ? (
          <>
            <Sparkles className="w-5 h-5 animate-spin" />
            Preparando...
          </>
        ) : (
          <>
            <Wand2 className="w-5 h-5" />
            Gerar Arte
          </>
        )}
      </button>

      {/* Results */}
      {generatedPrompts.length > 0 && lastInput && (
        <PromptPreview prompts={generatedPrompts} input={lastInput} />
      )}
    </div>
  );
}
