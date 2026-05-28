import { useState } from 'react';
import { Zap } from 'lucide-react';
import { ExpenseEntry } from '../types';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface QuickExpenseFormProps {
  onAddEntry: (entry: Omit<ExpenseEntry, 'id'>) => void;
  isOpen: boolean;
  onClose: () => void;
  onOpenFullForm?: () => void;
}

const QUICK_PICKS: { label: string; tipo: ExpenseEntry['categoria_tipo']; sub: string }[] = [
  { label: '🏠 Renda', tipo: 'Habitação', sub: 'Renda' },
  { label: '⚡ Energia', tipo: 'Habitação', sub: 'Energia' },
  { label: '💧 Água', tipo: 'Habitação', sub: 'Água' },
  { label: '🛒 Compras', tipo: 'Alimentação', sub: 'Compra Mensal' },
  { label: '🍽️ Restaurante', tipo: 'Alimentação', sub: 'Restaurante' },
  { label: '💳 Cartão', tipo: 'Banco', sub: 'Cartão de Crédito' },
  { label: '📱 MEO', tipo: 'Despesas', sub: 'MEO' },
  { label: '🚌 Transporte', tipo: 'Despesas', sub: 'Transporte' },
];

const QuickExpenseForm = ({ onAddEntry, isOpen, onClose, onOpenFullForm }: QuickExpenseFormProps) => {
  const [valor, setValor] = useState('');
  const [selected, setSelected] = useState<typeof QUICK_PICKS[0] | null>(null);
  const [descricao, setDescricao] = useState('');

  const handleSubmit = () => {
    if (!valor || !selected) return;

    onAddEntry({
      categoria_tipo: selected.tipo,
      categoria: selected.sub,
      descricao,
      valor: parseFloat(valor),
      pago: false,
      data: new Date().toISOString(),
    });

    setValor('');
    setSelected(null);
    setDescricao('');
    onClose();
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side="bottom"
        className="rounded-t-2xl p-0 max-h-[85dvh] flex flex-col"
      >
        <div className="px-5 pt-5 pb-3">
          <SheetHeader className="text-left">
            <SheetTitle className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              Adição Rápida
            </SheetTitle>
          </SheetHeader>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6 space-y-4 safe-bottom">
          {/* Category quick picks */}
          <div className="flex flex-wrap gap-2">
            {QUICK_PICKS.map((cat) => (
              <button
                key={cat.sub}
                type="button"
                onClick={() => setSelected(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  selected?.sub === cat.sub
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-accent'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Value input */}
          <div className="flex items-center gap-2">
            <span className="text-2xl font-semibold text-muted-foreground">€</span>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0.00"
              className="text-2xl font-bold h-12"
              autoFocus
            />
          </div>

          <Input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descrição (opcional)"
          />

          <Button
            onClick={handleSubmit}
            disabled={!valor || !selected}
            className="w-full h-11"
          >
            Adicionar
          </Button>

          {onOpenFullForm && (
            <button
              type="button"
              onClick={() => { onClose(); onOpenFullForm(); }}
              className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Formulário completo →
            </button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default QuickExpenseForm;
