'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Wand2,
  Image,
  Search,
  Clock,
  LayoutDashboard,
  Church,
  Sparkles,
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/gerar', label: 'Gerar Arte', icon: Wand2 },
  { href: '/artes', label: 'Artes Geradas', icon: Sparkles },
  { href: '/galeria', label: 'Galeria', icon: Image },
  { href: '/referencias', label: 'Referências', icon: Search },
  { href: '/historico', label: 'Histórico', icon: Clock },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border flex flex-col z-50">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
            <Church className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-foreground">Gênesis Church</h1>
            <p className="text-xs text-muted">Gerador de Artes</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-accent/15 text-accent font-medium'
                  : 'text-muted hover:text-foreground hover:bg-card-hover'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <p className="text-xs text-muted text-center">
          Rua Tijuca, 161 - Bairro Tijuca
        </p>
      </div>
    </aside>
  );
}
