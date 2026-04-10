import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const REF_DIR = 'C:\\Users\\dinnh\\OneDrive\\Área de Trabalho\\ref';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to download image' }, { status: 400 });
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      return NextResponse.json({ error: 'URL is not an image' }, { status: 400 });
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    const ext = contentType.includes('png') ? '.png' : contentType.includes('webp') ? '.webp' : '.jpg';
    const filename = `pinterest-${Date.now()}${ext}`;
    const filePath = path.join(REF_DIR, filename);

    fs.writeFileSync(filePath, buffer);

    return NextResponse.json({
      success: true,
      filename,
      url: `/api/templates/${encodeURIComponent(filename)}`,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to download' }, { status: 500 });
  }
}
