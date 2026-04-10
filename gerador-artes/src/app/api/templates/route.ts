import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const REF_DIR = 'C:\\Users\\dinnh\\OneDrive\\Área de Trabalho\\ref';

export async function GET() {
  try {
    const files = fs.readdirSync(REF_DIR).filter((f) =>
      /\.(png|jpg|jpeg|webp)$/i.test(f)
    );

    const templates = files.map((filename) => ({
      filename,
      url: `/api/templates/${encodeURIComponent(filename)}`,
    }));

    return NextResponse.json({ templates });
  } catch (error) {
    return NextResponse.json({ templates: [], error: 'Failed to read templates directory' }, { status: 500 });
  }
}
