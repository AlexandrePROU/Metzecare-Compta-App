export default function TabNav({ tabs, active, onChange }) {
  return (
    <nav className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
            active === tab.id
              ? 'bg-gray-800 text-gray-100 shadow-sm'
              : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          {tab.icon && <tab.icon size={14} />}
          {tab.label}
          {tab.count != null && (
            <span className={`text-xs px-1.5 py-0.5 rounded-full tabular-nums ${
              active === tab.id ? 'bg-gray-700 text-gray-300' : 'bg-gray-800 text-gray-600'
            }`}>
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </nav>
  );
}
