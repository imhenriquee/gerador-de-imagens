'use client';

import { useState, useEffect, useRef } from 'react';
import { GalleryImage } from '@/types';
import { getGallery, addGalleryImage, removeGalleryImage, generateId } from '@/lib/storage';
import { Image as ImageIcon, Upload, X, Plus, Tag, Trash2 } from 'lucide-react';

const categories = [
  'Todos',
  'Cultos',
  'Louvor',
  'Eventos',
  'Páscoa',
  'Natal',
  'Conferência',
  'Outros',
];

export default function GaleriaPage() {
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [newCategory, setNewCategory] = useState('Outros');
  const [newTags, setNewTags] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setGallery(getGallery());
  }, []);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const image: GalleryImage = {
          id: generateId(),
          src: reader.result as string,
          category: newCategory,
          tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
          addedAt: new Date().toISOString(),
        };
        addGalleryImage(image);
        setGallery(getGallery());
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const handleDelete = (id: string) => {
    removeGalleryImage(id);
    setGallery(getGallery());
    setSelectedImage(null);
  };

  const filtered =
    selectedCategory === 'Todos'
      ? gallery
      : gallery.filter((img) => img.category === selectedCategory);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <ImageIcon className="w-6 h-6 text-accent" />
            <h1 className="text-2xl font-bold text-foreground">Galeria de Inspiração</h1>
          </div>
          <p className="text-sm text-muted">
            Salve referências visuais para inspirar seus designs.
          </p>
        </div>
      </div>

      {/* Upload Section */}
      <div className="mb-6 p-4 rounded-lg bg-card border border-border">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-foreground mb-2">Categoria</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:border-accent"
            >
              {categories.filter((c) => c !== 'Todos').map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-foreground mb-2">
              Tags <span className="text-muted font-normal">(separadas por vírgula)</span>
            </label>
            <input
              type="text"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              placeholder="dourado, fogo, dramático"
              className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted/50 text-sm focus:outline-none focus:border-accent"
            />
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-background font-medium text-sm transition-colors shrink-0"
          >
            <Upload className="w-4 h-4" />
            Upload
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-accent text-background'
                : 'bg-card border border-border text-muted hover:text-foreground'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <ImageIcon className="w-12 h-12 text-muted/30 mx-auto mb-4" />
          <p className="text-muted text-sm">Nenhuma imagem na galeria.</p>
          <p className="text-muted/50 text-xs mt-1">Faça upload de referências visuais acima.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((img) => (
            <div
              key={img.id}
              onClick={() => setSelectedImage(img)}
              className="group relative aspect-square rounded-lg overflow-hidden border border-border cursor-pointer hover:border-accent transition-colors"
            >
              <img
                src={img.src}
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-end">
                <div className="p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex gap-1 flex-wrap">
                    {img.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-accent/80 rounded text-[10px] text-background"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-8"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-3xl max-h-[80vh] rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage.src}
              alt=""
              className="max-w-full max-h-[80vh] object-contain"
            />
            <div className="absolute top-3 right-3 flex gap-2">
              <button
                onClick={() => handleDelete(selectedImage.id)}
                className="p-2 rounded-lg bg-red-500/80 hover:bg-red-500 text-white transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSelectedImage(null)}
                className="p-2 rounded-lg bg-black/50 hover:bg-black/70 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80">
              <div className="flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-accent" />
                <span className="text-xs text-white/70">{selectedImage.category}</span>
                {selectedImage.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 bg-accent/30 rounded text-[10px] text-white/80"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
