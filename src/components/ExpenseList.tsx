import { Trash2, Check, X, Pencil, Home, Utensils, CreditCard, Receipt, MoreHorizontal } from 'lucide-react';
import { ExpenseEntry } from '../types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ExpenseListProps {
  entries: ExpenseEntry[];
  onDeleteEntry: (id: string) => void;
  onTogglePaid: (id: string) => void;
  onEditEntry: (entry: ExpenseEntry) => void;
}

const CATEGORY_CONFIG = {
  Habitação:  { icon: Home,          color: 'text-blue-500',   bg: 'bg-blue-500/10'  },
  Alimentação:{ icon: Utensils,      color: 'text-emerald-500',bg: 'bg-emerald-500/10'},
  Banco:      { icon: CreditCard,    color: 'text-violet-500', bg: 'bg-violet-500/10' },
  Despesas:   { icon: Receipt,       color: 'text-orange-500', bg: 'bg-orange-500/10' },
  Outros:     { icon: MoreHorizontal,color: 'text-muted-foreground', bg: 'bg-muted'  },
} as const;

const ORDER: ExpenseEntry['categoria_tipo'][] = ['Habitação', 'Alimentação', 'Banco', 'Despesas', 'Outros'];

const ExpenseList = ({ entries, onDeleteEntry, onTogglePaid, onEditEntry }: ExpenseListProps) => {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <Receipt className="w-7 h-7 text-muted-foreground" />
        </div>
        <p className="font-semibold text-foreground mb-1">Nenhuma despesa</p>
        <p className="text-sm text-muted-foreground">Toca no + para adicionar</p>
      </div>
    );
  }

  const grouped = entries.reduce((acc, entry) => {
    if (!acc[entry.categoria_tipo]) acc[entry.categoria_tipo] = [];
    acc[entry.categoria_tipo].push(entry);
    return acc;
  }, {} as Record<ExpenseEntry['categoria_tipo'], ExpenseEntry[]>);

  const orderedGroups = ORDER.filter((cat) => grouped[cat]?.length > 0);

  return (
    <div className="space-y-6">
      {orderedGroups.map((categoria, groupIdx) => {
        const config = CATEGORY_CONFIG[categoria];
        const Icon = config.icon;
        const categoryEntries = grouped[categoria];
        const categoryTotal = categoryEntries.reduce((s, e) => s + e.valor, 0);

        return (
          <div key={categoria}>
            {/* Category header */}
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-8 h-8 rounded-xl ${config.bg} flex items-center justify-center shrink-0`}>
                <Icon className={`w-4 h-4 ${config.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{categoria}</p>
                <p className="text-xs text-muted-foreground">
                  {categoryEntries.length} {categoryEntries.length === 1 ? 'item' : 'itens'} · €{categoryTotal.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Entries */}
            <Card className="overflow-hidden">
              {categoryEntries.map((entry) => (
                <div
                  key={entry.id}
                  className={`flex items-center gap-3 px-4 py-3 transition-opacity ${
                    entry.pago ? 'opacity-55' : ''
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0 h-4 font-medium border-0 ${
                          entry.pago
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : 'bg-amber-500/10 text-amber-500'
                        }`}
                      >
                        {entry.pago ? 'Pago' : 'Pendente'}
                      </Badge>
                      {entry.categoria && (
                        <span className="text-[10px] text-muted-foreground truncate">
                          {entry.categoria}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium truncate leading-snug">
                      {entry.descricao || 'Sem descrição'}
                    </p>
                    <p className="text-base font-bold tabular-nums">
                      €{entry.valor.toFixed(2)}
                    </p>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={() => onEditEntry(entry)} className="gap-2.5">
                        <Pencil className="w-3.5 h-3.5" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onTogglePaid(entry.id)}
                        className={`gap-2.5 ${entry.pago ? 'text-amber-500 focus:text-amber-500' : 'text-emerald-600 focus:text-emerald-600'}`}
                      >
                        {entry.pago ? <X className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                        {entry.pago ? 'Marcar pendente' : 'Marcar pago'}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDeleteEntry(entry.id)}
                        className="gap-2.5 text-destructive focus:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </Card>

          </div>
        );
      })}
    </div>
  );
};

export default ExpenseList;
