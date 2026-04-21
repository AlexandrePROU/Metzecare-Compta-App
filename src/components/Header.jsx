import { BarChart3 } from 'lucide-react';

export default function Header({ children }) {
  return (
    <header className="sticky top-0 z-30 bg-gray-950/90 backdrop-blur border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <BarChart3 size={20} className="text-emerald-400" />
          <span className="font-semibold text-gray-100 tracking-tight">Finance Dashboard</span>
          <span className="text-gray-600 text-sm hidden sm:inline">— METZE</span>
        </div>
        <div className="flex items-center gap-3">{children}</div>
      </div>
    </header>
  );
}
