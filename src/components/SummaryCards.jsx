import { TrendingUp, TrendingDown, Scale, Receipt } from 'lucide-react';
import { fmt } from '../utils/stats.js';

function Card({ label, value, sub, icon: Icon, colorClass }) {
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`p-2.5 rounded-lg ${colorClass} shrink-0`}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</p>
        <p className={`text-xl font-bold tabular-nums leading-tight ${
          label.includes('Entrée') ? 'text-emerald-400' :
          label.includes('Sortie') ? 'text-red-400' :
          label.includes('Net') ? (parseFloat(value) >= 0 ? 'text-emerald-400' : 'text-red-400') :
          'text-gray-100'
        }`}>
          {value}
        </p>
        {sub && <p className="text-xs text-gray-600 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function SummaryCards({ stats }) {
  const { totalIn, totalOut, net, count } = stats;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card
        label="Entrées"
        value={fmt(totalIn)}
        icon={TrendingUp}
        colorClass="bg-emerald-400/10 text-emerald-400"
      />
      <Card
        label="Sorties"
        value={fmt(totalOut)}
        icon={TrendingDown}
        colorClass="bg-red-400/10 text-red-400"
      />
      <Card
        label="Solde net"
        value={fmt(net, { sign: true })}
        icon={Scale}
        colorClass={net >= 0 ? 'bg-emerald-400/10 text-emerald-400' : 'bg-red-400/10 text-red-400'}
      />
      <Card
        label="Transactions"
        value={count.toLocaleString('fr-FR')}
        icon={Receipt}
        colorClass="bg-blue-400/10 text-blue-400"
      />
    </div>
  );
}
