import { BarChart2, Calendar, Award, Activity } from 'lucide-react';
import { YearlyData } from '../types';
import { Card } from '@/components/ui/card';

interface YearlyViewProps {
  yearlyData: YearlyData;
  currentYear: number;
}

const YearlyView = ({ yearlyData, currentYear }: YearlyViewProps) => {
  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const monthlyTotals = months.map(month => {
    const key = `${month}-${currentYear}`;
    const data = yearlyData[key];
    return {
      month,
      receita: data?.receitaMensal || 0,
      gastos: data?.totalGastos || 0,
      balanco: data?.balanco || 0,
      entries: data?.entries.length || 0
    };
  });

  const yearlyTotals = monthlyTotals.reduce((acc, m) => ({
    receita: acc.receita + m.receita,
    gastos: acc.gastos + m.gastos,
    balanco: acc.balanco + m.balanco,
    entries: acc.entries + m.entries
  }), { receita: 0, gastos: 0, balanco: 0, entries: 0 });

  const maxValue = Math.max(...monthlyTotals.map(m => Math.max(m.receita, m.gastos)), 1);

  const bestMonth = monthlyTotals.reduce((best, cur) =>
    cur.balanco > best.balanco ? cur : best
  );

  return (
    <div className="space-y-6">
      {/* Annual summary hero */}
      <Card className="p-5">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-primary/10 rounded-xl">
            <Calendar className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Resumo {currentYear}</h2>
            <p className="text-xs text-muted-foreground">Visão anual</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="p-4 bg-green-500/10 rounded-xl">
            <p className="text-xs text-muted-foreground mb-1">Receita Total</p>
            <p className="text-xl font-bold text-green-500">€{yearlyTotals.receita.toFixed(2)}</p>
          </div>
          <div className="p-4 bg-destructive/10 rounded-xl">
            <p className="text-xs text-muted-foreground mb-1">Gastos Total</p>
            <p className="text-xl font-bold text-destructive">€{yearlyTotals.gastos.toFixed(2)}</p>
          </div>
        </div>

        <div className={`p-4 rounded-xl ${yearlyTotals.balanco >= 0 ? 'bg-primary/10' : 'bg-destructive/10'}`}>
          <p className="text-xs text-muted-foreground mb-1">Balanço Final</p>
          <p className={`text-2xl font-bold ${yearlyTotals.balanco >= 0 ? 'text-primary' : 'text-destructive'}`}>
            {yearlyTotals.balanco >= 0 ? '+' : ''}€{yearlyTotals.balanco.toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{yearlyTotals.entries} transações no ano</p>
        </div>
      </Card>

      {/* Monthly chart */}
      <Card className="p-5">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-violet-500/10 rounded-xl">
            <BarChart2 className="w-5 h-5 text-violet-500" />
          </div>
          <div>
            <h3 className="text-base font-bold">Evolução Mensal</h3>
            <p className="text-xs text-muted-foreground">Performance por mês</p>
          </div>
        </div>

        <div className="space-y-5">
          {monthlyTotals.map(month => {
            const isPositive = month.balanco >= 0;
            return (
              <div key={month.month}>
                <div className="flex justify-between items-baseline mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold w-10">{month.month.slice(0, 3)}</span>
                    <span className="text-xs text-muted-foreground">
                      {month.entries} {month.entries === 1 ? 'item' : 'itens'}
                    </span>
                  </div>
                  <div className="flex gap-4 text-xs font-medium">
                    <span className="text-green-500">+€{month.receita.toFixed(0)}</span>
                    <span className="text-destructive">-€{month.gastos.toFixed(0)}</span>
                    <span className={`font-bold ${isPositive ? 'text-primary' : 'text-destructive'}`}>
                      {isPositive ? '+' : ''}€{month.balanco.toFixed(0)}
                    </span>
                  </div>
                </div>

                <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 left-0 h-full bg-green-500/60 rounded-full transition-all duration-700"
                    style={{ width: `${(month.receita / maxValue) * 100}%` }}
                  />
                  <div
                    className="absolute top-0 left-0 h-full bg-destructive/70 rounded-full transition-all duration-700"
                    style={{ width: `${(month.gastos / maxValue) * 100}%` }}
                  />
                </div>

                {month.receita > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {((month.gastos / month.receita) * 100).toFixed(0)}% gasto
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Insights */}
      <div className="grid grid-cols-1 gap-4">
        <Card className="p-4 border-l-4 border-l-green-500">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-500/10 rounded-xl">
              <Award className="w-4 h-4 text-green-500" />
            </div>
            <span className="text-sm font-bold">Melhor Mês</span>
          </div>
          <p className="text-lg font-bold">{bestMonth.month}</p>
          <p className="text-xl font-bold text-green-500">€{bestMonth.balanco.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {bestMonth.entries} transações
            {bestMonth.receita > 0 && ` • ${((bestMonth.gastos / bestMonth.receita) * 100).toFixed(0)}% gastos`}
          </p>
        </Card>

        <Card className="p-4 border-l-4 border-l-primary">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary/10 rounded-xl">
              <Activity className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm font-bold">Médias Mensais</span>
          </div>
          <p className="text-base font-bold">€{(yearlyTotals.receita / 12).toFixed(0)} receita</p>
          <p className="text-xl font-bold text-primary">€{(yearlyTotals.gastos / 12).toFixed(0)} gastos</p>
          <p className="text-xs text-muted-foreground mt-1">
            {Math.round(yearlyTotals.entries / 12)} transações/mês em média
          </p>
        </Card>
      </div>
    </div>
  );
};

export default YearlyView;
