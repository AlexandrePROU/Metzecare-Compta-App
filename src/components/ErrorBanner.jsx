import { AlertCircle, X } from 'lucide-react';

export default function ErrorBanner({ error, onDismiss }) {
  if (!error) return null;
  return (
    <div className="flex items-start gap-3 p-4 bg-red-950/50 border border-red-800/60 rounded-xl text-sm">
      <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
      <div className="flex-1 text-red-300">
        <p className="font-medium mb-0.5">Erreur de chargement</p>
        <p className="text-red-400/80 text-xs font-mono">{error}</p>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="text-red-600 hover:text-red-400">
          <X size={14} />
        </button>
      )}
    </div>
  );
}
