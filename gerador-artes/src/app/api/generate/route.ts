import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

export const maxDuration = 300;

const ARTES_DIR = path.join(process.cwd(), 'public', 'artes');
const META_FILE = path.join(ARTES_DIR, 'metadata.json');

// Dimensões otimizadas para FLUX (múltiplos de 64)
const FORMATO_SIZES: Record<string, { width: number; height: number }> = {
  post:   { width: 1024, height: 1024 },
  story:  { width: 768,  height: 1344 },
  banner: { width: 1344, height: 768  },
  flyer:  { width: 832,  height: 1216 },
};

// ─── Metadata ────────────────────────────────────────────────────────────────

function readMetadata(): object[] {
  try {
    if (!fs.existsSync(META_FILE)) return [];
    return JSON.parse(fs.readFileSync(META_FILE, 'utf-8'));
  } catch { return []; }
}

function writeMetadata(data: object[]) {
  fs.mkdirSync(ARTES_DIR, { recursive: true });
  fs.writeFileSync(META_FILE, JSON.stringify(data, null, 2));
}

// ─── Image generation (background only, no text) ─────────────────────────────

// Always generate at 1024x1024 (most stable for Pollinations) — sharp handles final resize
const BG_SIZE = 1024;

async function generateBackground(prompt: string): Promise<Buffer> {
  const encoded = encodeURIComponent(prompt);
  const seed = Math.floor(Math.random() * 9999999);
  const url = `https://image.pollinations.ai/prompt/${encoded}?width=${BG_SIZE}&height=${BG_SIZE}&model=flux&seed=${seed}&nologo=true&enhance=true`;
  const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
  if (!response.ok) throw new Error(`Pollinations error: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

// ─── SVG text overlay ─────────────────────────────────────────────────────────

interface TextData {
  nomeIgreja: string;
  tipoEvento: string;
  tema?: string;
  versiculo?: string;
  data: string;
  horario: string;
  local?: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildTextOverlay(formato: string, w: number, h: number, txt: TextData): string {
  const gold = '#C9A84C';
  const goldLight = '#F5E6C8';
  const white = '#FFFFFF';
  const shadow = 'rgba(0,0,0,0.75)';

  // Common gradient overlay for better text legibility
  const gradients = `
    <defs>
      <linearGradient id="topGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(0,0,0,0.65)"/>
        <stop offset="35%" stop-color="rgba(0,0,0,0)"/>
      </linearGradient>
      <linearGradient id="botGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(0,0,0,0)"/>
        <stop offset="60%" stop-color="rgba(0,0,0,0.70)"/>
      </linearGradient>
      <filter id="shadow">
        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="rgba(0,0,0,0.8)"/>
      </filter>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#topGrad)"/>
    <rect width="${w}" height="${h}" fill="url(#botGrad)"/>
  `;

  if (formato === 'post') {
    const cx = w / 2;
    // Vertical rhythm
    const churchY  = Math.round(h * 0.10);
    const horaY    = Math.round(h * 0.50);
    const eventoY  = Math.round(h * 0.66);
    const dataY    = Math.round(h * 0.76);
    const versY    = Math.round(h * 0.86);
    const localY   = Math.round(h * 0.93);

    const horaSize    = Math.round(h * 0.18);
    const eventoSize  = Math.round(h * 0.07);
    const dataSize    = Math.round(h * 0.048);
    const churchSize  = Math.round(h * 0.038);
    const versSize    = Math.round(h * 0.032);

    const temaBlock = txt.tema ? `
      <text x="${cx}" y="${Math.round(h * 0.42)}" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-size="${Math.round(h * 0.052)}"
        font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.9">
        ${escapeXml(txt.tema)}
      </text>` : '';

    const versBlock = txt.versiculo ? `
      <text x="${cx}" y="${versY}" text-anchor="middle"
        font-family="Georgia, serif" font-size="${versSize}" font-style="italic"
        fill="${goldLight}" filter="url(#shadow)" opacity="0.75">
        ${escapeXml(txt.versiculo)}
      </text>` : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      ${gradients}
      <!-- Church name -->
      <text x="${cx}" y="${churchY}" text-anchor="middle"
        font-family="'Trebuchet MS', Arial, sans-serif" font-size="${churchSize}"
        letter-spacing="6" fill="${gold}" filter="url(#shadow)">
        ${escapeXml(txt.nomeIgreja.toUpperCase())}
      </text>
      <!-- Divider line -->
      <line x1="${cx - 60}" y1="${churchY + 14}" x2="${cx + 60}" y2="${churchY + 14}"
        stroke="${gold}" stroke-width="1" opacity="0.6"/>
      ${temaBlock}
      <!-- Hora — hero -->
      <text x="${cx}" y="${horaY}" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-size="${horaSize}"
        font-weight="bold" fill="${gold}" filter="url(#shadow)">
        ${escapeXml(txt.horario)}
      </text>
      <!-- Tipo de evento -->
      <text x="${cx}" y="${eventoY}" text-anchor="middle"
        font-family="'Trebuchet MS', Arial, sans-serif" font-size="${eventoSize}"
        letter-spacing="4" fill="${white}" filter="url(#shadow)">
        ${escapeXml(txt.tipoEvento.toUpperCase())}
      </text>
      <!-- Data -->
      <text x="${cx}" y="${dataY}" text-anchor="middle"
        font-family="Georgia, serif" font-size="${dataSize}"
        font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.85">
        ${escapeXml(txt.data)}
      </text>
      ${versBlock}
      <!-- Local -->
      <text x="${cx}" y="${localY}" text-anchor="middle"
        font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(h * 0.026)}"
        letter-spacing="2" fill="${white}" filter="url(#shadow)" opacity="0.55">
        ${escapeXml((txt.local ?? '').toUpperCase())}
      </text>
    </svg>`;
  }

  if (formato === 'story') {
    const cx = w / 2;
    const churchY  = Math.round(h * 0.08);
    const horaY    = Math.round(h * 0.48);
    const eventoY  = Math.round(h * 0.60);
    const dataY    = Math.round(h * 0.69);
    const versY    = Math.round(h * 0.78);
    const localY   = Math.round(h * 0.95);

    const horaSize   = Math.round(h * 0.16);
    const eventoSize = Math.round(h * 0.055);
    const dataSize   = Math.round(h * 0.038);
    const churchSize = Math.round(h * 0.030);

    const temaBlock = txt.tema ? `
      <text x="${cx}" y="${Math.round(h * 0.38)}" text-anchor="middle"
        font-family="Georgia, serif" font-size="${Math.round(h * 0.042)}"
        font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.9">
        ${escapeXml(txt.tema)}
      </text>` : '';

    const versBlock = txt.versiculo ? `
      <text x="${cx}" y="${versY}" text-anchor="middle"
        font-family="Georgia, serif" font-size="${Math.round(h * 0.026)}"
        font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.75">
        ${escapeXml(txt.versiculo)}
      </text>` : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      ${gradients}
      <text x="${cx}" y="${churchY}" text-anchor="middle"
        font-family="'Trebuchet MS', Arial, sans-serif" font-size="${churchSize}"
        letter-spacing="6" fill="${gold}" filter="url(#shadow)">
        ${escapeXml(txt.nomeIgreja.toUpperCase())}
      </text>
      <line x1="${cx - 50}" y1="${churchY + 12}" x2="${cx + 50}" y2="${churchY + 12}"
        stroke="${gold}" stroke-width="1" opacity="0.5"/>
      ${temaBlock}
      <text x="${cx}" y="${horaY}" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-size="${horaSize}"
        font-weight="bold" fill="${gold}" filter="url(#shadow)">
        ${escapeXml(txt.horario)}
      </text>
      <text x="${cx}" y="${eventoY}" text-anchor="middle"
        font-family="'Trebuchet MS', Arial, sans-serif" font-size="${eventoSize}"
        letter-spacing="4" fill="${white}" filter="url(#shadow)">
        ${escapeXml(txt.tipoEvento.toUpperCase())}
      </text>
      <text x="${cx}" y="${dataY}" text-anchor="middle"
        font-family="Georgia, serif" font-size="${dataSize}"
        font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.85">
        ${escapeXml(txt.data)}
      </text>
      ${versBlock}
      <text x="${cx}" y="${localY}" text-anchor="middle"
        font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(h * 0.022)}"
        letter-spacing="2" fill="${white}" filter="url(#shadow)" opacity="0.50">
        ${escapeXml((txt.local ?? '').toUpperCase())}
      </text>
    </svg>`;
  }

  if (formato === 'banner') {
    // Horizontal: left-aligned text block, image fills right
    const lx = Math.round(w * 0.07);
    const churchY  = Math.round(h * 0.18);
    const horaY    = Math.round(h * 0.57);
    const eventoY  = Math.round(h * 0.72);
    const dataY    = Math.round(h * 0.84);
    const localY   = Math.round(h * 0.93);

    const temaBlock = txt.tema ? `
      <text x="${lx}" y="${Math.round(h * 0.44)}"
        font-family="Georgia, serif" font-size="${Math.round(h * 0.065)}"
        font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.9">
        ${escapeXml(txt.tema)}
      </text>` : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      ${gradients}
      <text x="${lx}" y="${churchY}"
        font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(h * 0.042)}"
        letter-spacing="6" fill="${gold}" filter="url(#shadow)">
        ${escapeXml(txt.nomeIgreja.toUpperCase())}
      </text>
      <line x1="${lx}" y1="${churchY + 14}" x2="${lx + 180}" y2="${churchY + 14}"
        stroke="${gold}" stroke-width="1" opacity="0.6"/>
      ${temaBlock}
      <text x="${lx}" y="${horaY}"
        font-family="Georgia, 'Times New Roman', serif" font-size="${Math.round(h * 0.22)}"
        font-weight="bold" fill="${gold}" filter="url(#shadow)">
        ${escapeXml(txt.horario)}
      </text>
      <text x="${lx}" y="${eventoY}"
        font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(h * 0.060)}"
        letter-spacing="4" fill="${white}" filter="url(#shadow)">
        ${escapeXml(txt.tipoEvento.toUpperCase())}
      </text>
      <text x="${lx}" y="${dataY}"
        font-family="Georgia, serif" font-size="${Math.round(h * 0.045)}"
        font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.85">
        ${escapeXml(txt.data)}
      </text>
      <text x="${lx}" y="${localY}"
        font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(h * 0.032)}"
        letter-spacing="2" fill="${white}" filter="url(#shadow)" opacity="0.55">
        ${escapeXml((txt.local ?? '').toUpperCase())}
      </text>
    </svg>`;
  }

  // flyer — similar to post but tighter margins
  const cx = w / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    ${gradients}
    <text x="${cx}" y="${Math.round(h * 0.08)}" text-anchor="middle"
      font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(h * 0.030)}"
      letter-spacing="5" fill="${gold}" filter="url(#shadow)">
      ${escapeXml(txt.nomeIgreja.toUpperCase())}
    </text>
    ${txt.tema ? `<text x="${cx}" y="${Math.round(h * 0.36)}" text-anchor="middle"
      font-family="Georgia, serif" font-size="${Math.round(h * 0.048)}"
      font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.9">
      ${escapeXml(txt.tema)}</text>` : ''}
    <text x="${cx}" y="${Math.round(h * 0.50)}" text-anchor="middle"
      font-family="Georgia, serif" font-size="${Math.round(h * 0.14)}"
      font-weight="bold" fill="${gold}" filter="url(#shadow)">
      ${escapeXml(txt.horario)}
    </text>
    <text x="${cx}" y="${Math.round(h * 0.62)}" text-anchor="middle"
      font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(h * 0.055)}"
      letter-spacing="3" fill="${white}" filter="url(#shadow)">
      ${escapeXml(txt.tipoEvento.toUpperCase())}
    </text>
    <text x="${cx}" y="${Math.round(h * 0.71)}" text-anchor="middle"
      font-family="Georgia, serif" font-size="${Math.round(h * 0.038)}"
      font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.85">
      ${escapeXml(txt.data)}
    </text>
    ${txt.versiculo ? `<text x="${cx}" y="${Math.round(h * 0.82)}" text-anchor="middle"
      font-family="Georgia, serif" font-size="${Math.round(h * 0.028)}"
      font-style="italic" fill="${goldLight}" filter="url(#shadow)" opacity="0.75">
      ${escapeXml(txt.versiculo)}</text>` : ''}
    <text x="${cx}" y="${Math.round(h * 0.95)}" text-anchor="middle"
      font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(h * 0.025)}"
      letter-spacing="2" fill="${white}" filter="url(#shadow)" opacity="0.55">
      ${escapeXml((txt.local ?? '').toUpperCase())}
    </text>
  </svg>`;
}

// ─── Main handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      backgroundPrompt, // prompt only for the visual background (NO text)
      formato = 'post',
      evento,
      eventoSlug,
      filename,
      data,
      tema,
      horario,
      nomeIgreja = 'Gênesis Church',
      local,
      versiculo,
      categoria = 'Cultos',
      tags = [],
      provider = 'pollinations',
    } = body;

    if (!backgroundPrompt || !evento || !eventoSlug || !filename || !horario) {
      return NextResponse.json(
        { error: 'backgroundPrompt, evento, eventoSlug, filename e horario são obrigatórios' },
        { status: 400 }
      );
    }

    const { width, height } = FORMATO_SIZES[formato] ?? FORMATO_SIZES.post;

    // 1. Generate background at 1024x1024 (stable), sharp resizes to final format
    const bgBuffer = await generateBackground(backgroundPrompt);

    // 2. Build SVG text overlay
    const textData: TextData = {
      nomeIgreja,
      tipoEvento: evento,
      tema,
      versiculo,
      data,
      horario,
      local,
    };
    const svgOverlay = buildTextOverlay(formato, width, height, textData);

    // 3. Composite: background + text overlay using sharp
    const finalBuffer = await sharp(bgBuffer)
      .resize(width, height, { fit: 'cover' })
      .composite([{ input: Buffer.from(svgOverlay), top: 0, left: 0 }])
      .png()
      .toBuffer();

    // 4. Save to filesystem
    const eventDir = path.join(ARTES_DIR, eventoSlug);
    fs.mkdirSync(eventDir, { recursive: true });
    const filePath = path.join(eventDir, filename);
    fs.writeFileSync(filePath, finalBuffer);

    const publicUrl = `/artes/${eventoSlug}/${encodeURIComponent(filename)}`;

    // 5. Register metadata
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const artes = readMetadata();
    artes.unshift({
      id, filename, url: publicUrl, evento, eventoSlug, formato,
      data, tema, categoria, tags, provider, savedAt: new Date().toISOString(),
    });
    writeMetadata(artes);

    return NextResponse.json({ success: true, url: publicUrl, id, provider, dimensions: { width, height } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
