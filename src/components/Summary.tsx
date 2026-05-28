import { TrendingUp, TrendingDown, Wallet, UtensilsCrossed } from 'lucide-react';
import { ExpenseEntry } from '../types';
import { Card } from '@/components/ui/card';

interface SummaryProps {
  entries: ExpenseEntry[];
  receitaMensal: number;
  cartaoRefeicao: number;
  onReceitaChange: (value: number) => void;
  onCartaoRefeicaoChange: (value: number) => void;
}

const Summary = ({ entries, receitaMensal, cartaoRefeicao, onReceitaChange, onCartaoRefeicaoChange }: SummaryProps) => {
  const totalGastos = entries.reduce((s, e) => s + e.valor, 0);
  const gastosPagos = entries.filter(e => e.pago).reduce((s, e) => s + e.valor, 0);
  const gastosPendentes = totalGastos - gastosPagos;
  const receitaTotal = receitaMensal + cartaoRefeicao;
  const balanco = receitaTotal - totalGastos;
  const spendingPct = receitaTotal > 0 ? Math.min((totalGastos / receitaTotal) * 100, 100) : 0;
  const isPositive = balanco >= 0;

  return (
    <div className="space-y-3">

      {/* ── Hero balance card ── */}
      <div className={`rounded-2xl p-5 shadow-lg ${
        isPositive
          ? 'bg-gradient-to-br from-primary to-blue-700 shadow-primary/20'
          : 'bg-gradient-to-br from-red-500 to-rose-700 shadow-red-500/20'
      }`}>
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-xs text-white/70 mb-1 font-medium tracking-wide uppercase">
              Balanço do mês
            </p>
            <p className="text-4xl font-bold tracking-tight text-white">
              {isPositive ? '+' : ''}€{balanco.toFixed(2)}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-white/20">
            {isPositive
              ? <TrendingUp className="w-5 h-5 text-white" />
              : <TrendingDown className="w-5 h-5 text-white" />}
          </div>
        </div>

        {/* Spending bar */}
        <div>
          <div className="flex justify-between text-xs text-white/70 mb-2">
            <span>€{totalGastos.toFixed(2)} gastos</span>
            <span>{spendingPct.toFixed(0)}% da receita</span>
          </div>
          <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${spendingPct}%` }}
            />
          </div>
          <p className="text-xs text-white/60 mt-2">
            de €{receitaTotal.toFixed(2)} disponível
          </p>
        </div>
      </div>

      {/* ── Income inputs ── */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3.5">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Salário</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">€</span>
            <input
              type="number"
              step="0.01"
              value={receitaMensal || ''}
              onChange={(e) => onReceitaChange(parseFloat(e.target.value) || 0)}
              className="text-base font-bold bg-transparent border-none outline-none w-full text-foreground placeholder:text-muted-foreground/50"
              placeholder="0.00"
            />
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <UtensilsCrossed className="w-3.5 h-3.5 text-orange-500" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">C. Refeição</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">€</span>
            <input
              type="number"
              step="0.01"
              value={cartaoRefeicao || ''}
              onChange={(e) => onCartaoRefeicaoChange(parseFloat(e.target.value) || 0)}
              className="text-base font-bold bg-transparent border-none outline-none w-full text-foreground placeholder:text-muted-foreground/50"
              placeholder="0.00"
            />
          </div>
        </Card>
      </div>

      {/* ── Paid / Pending ── */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3.5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <p className="text-xs text-muted-foreground">Pago</p>
          </div>
          <p className="text-lg font-bold text-emerald-600">€{gastosPagos.toFixed(2)}</p>
        </Card>
        <Card className="p-3.5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <p className="text-xs text-muted-foreground">Pendente</p>
          </div>
          <p className="text-lg font-bold text-amber-500">€{gastosPendentes.toFixed(2)}</p>
        </Card>
      </div>

    </div>
  );
};

export default Summary;
