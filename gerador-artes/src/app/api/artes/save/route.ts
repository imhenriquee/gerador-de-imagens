import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ARTES_DIR = path.join(process.cwd(), 'public', 'artes');

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageUrl, filename, eventoSlug } = body;

    if (!imageUrl || !filename || !eventoSlug) {
      return NextResponse.json(
        { error: 'imageUrl, filename e eventoSlug são obrigatórios' },
        { status: 400 }
      );
    }

    // Download the image
    const response = await fetch(imageUrl);
    if (!response.ok) {
      return NextResponse.json(
        { error: `Falha ao baixar imagem: ${response.statusText}` },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    // Save to filesystem
    const eventDir = path.join(ARTES_DIR, eventoSlug);
    fs.mkdirSync(eventDir, { recursive: true });

    const filePath = path.join(eventDir, filename);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/artes/${eventoSlug}/${encodeURIComponent(filename)}`;
    return NextResponse.json({ success: true, url: publicUrl, path: filePath });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
