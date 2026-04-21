export default function LoadingOverlay({ message = 'Chargement des données…' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 p-8 bg-gray-900 rounded-2xl border border-gray-800 shadow-2xl max-w-xs text-center">
        {/* Spinner */}
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-gray-800" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-emerald-400 animate-spin" />
        </div>
        <p className="text-sm text-gray-400">{message}</p>
        <p className="text-xs text-gray-600">Pagination automatique en cours…</p>
      </div>
    </div>
  );
}
