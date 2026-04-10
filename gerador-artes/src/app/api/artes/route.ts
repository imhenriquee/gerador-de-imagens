import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ARTES_DIR = path.join(process.cwd(), 'public', 'artes');
const META_FILE = path.join(ARTES_DIR, 'metadata.json');

export interface ArteMetadata {
  id: string;
  filename: string;
  url: string;
  evento: string;
  eventoSlug: string;
  formato: string;
  data: string;
  tema?: string;
  categoria: string;
  tags: string[];
  savedAt: string;
}

function readMetadata(): ArteMetadata[] {
  try {
    if (!fs.existsSync(META_FILE)) return [];
    return JSON.parse(fs.readFileSync(META_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function writeMetadata(data: ArteMetadata[]): void {
  fs.mkdirSync(ARTES_DIR, { recursive: true });
  fs.writeFileSync(META_FILE, JSON.stringify(data, null, 2));
}

export async function GET() {
  const artes = readMetadata();
  return NextResponse.json({ artes });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, filename, url, evento, eventoSlug, formato, data, tema, categoria, tags } = body;

    const artes = readMetadata();
    const existing = artes.findIndex((a) => a.id === id);

    const entry: ArteMetadata = {
      id,
      filename,
      url,
      evento,
      eventoSlug,
      formato,
      data,
      tema,
      categoria: categoria || 'Eventos',
      tags: tags || [],
      savedAt: new Date().toISOString(),
    };

    if (existing >= 0) {
      artes[existing] = entry;
    } else {
      artes.unshift(entry);
    }

    writeMetadata(artes);
    return NextResponse.json({ success: true, arte: entry });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao salvar metadados' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    const artes = readMetadata();
    const arte = artes.find((a) => a.id === id);

    if (arte) {
      const filePath = path.join(ARTES_DIR, arte.eventoSlug, arte.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    writeMetadata(artes.filter((a) => a.id !== id));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao deletar arte' }, { status: 500 });
  }
}
