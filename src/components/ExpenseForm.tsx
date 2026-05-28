import { useState } from 'react';
import { ExpenseEntry } from '../types';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ExpenseFormProps {
  onAddEntry: (entry: Omit<ExpenseEntry, 'id'>) => void;
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIAS = {
  Habitação: ['Renda', 'Condomínio', 'Energia', 'Água', 'Internet'],
  Alimentação: ['Compra Mensal', 'Suplementar', 'Restaurante', 'Delivery'],
  Banco: ['Cartão de Crédito', 'Empréstimo', 'Transferência', 'Taxa'],
  Despesas: ['MEO', 'Telefone', 'Transporte', 'Saúde', 'Lazer'],
  Outros: ['Diversos', 'Emergência', 'Investimento'],
} as const;

type CategoriaTipo = keyof typeof CATEGORIAS;

const defaultForm = {
  categoria_tipo: 'Alimentação' as CategoriaTipo,
  categoria: '',
  descricao: '',
  valor: '',
  pago: false,
};

const ExpenseForm = ({ onAddEntry, isOpen, onClose }: ExpenseFormProps) => {
  const [form, setForm] = useState(defaultForm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.valor) return;

    onAddEntry({
      categoria_tipo: form.categoria_tipo,
      categoria: form.categoria || form.categoria_tipo,
      descricao: form.descricao,
      valor: parseFloat(form.valor),
      pago: form.pago,
      data: new Date().toISOString(),
    });

    setForm(defaultForm);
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
            <SheetTitle>Nova Despesa</SheetTitle>
          </SheetHeader>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6 space-y-4 safe-bottom"
        >
          <div className="space-y-1.5">
            <Label>Categoria Principal</Label>
            <Select
              value={form.categoria_tipo}
              onValueChange={(val) =>
                setForm({ ...form, categoria_tipo: val as CategoriaTipo, categoria: '' })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(CATEGORIAS) as CategoriaTipo[]).map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Subcategoria</Label>
            <Select
              value={form.categoria}
              onValueChange={(val) => setForm({ ...form, categoria: val })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecionar..." />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIAS[form.categoria_tipo].map((sub) => (
                  <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="descricao">Descrição</Label>
            <Input
              id="descricao"
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              placeholder="Ex: Compra no supermercado"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="valor">Valor (€)</Label>
            <Input
              id="valor"
              type="number"
              step="0.01"
              min="0"
              value={form.valor}
              onChange={(e) => setForm({ ...form, valor: e.target.value })}
              placeholder="0.00"
              required
            />
          </div>

          <div className="flex items-center gap-2.5">
            <Checkbox
              id="pago"
              checked={form.pago}
              onCheckedChange={(checked) => setForm({ ...form, pago: !!checked })}
            />
            <Label htmlFor="pago" className="cursor-pointer font-normal">
              Já foi pago
            </Label>
          </div>

          <Button type="submit" className="w-full mt-2">
            Adicionar Despesa
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default ExpenseForm;
