import { useState } from 'react';
import { Copy, Download, FileText } from 'lucide-react';
import { ExpenseEntry, YearlyData } from '../types';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ExpenseActionsProps {
  isOpen: boolean;
  onClose: () => void;
  entries: ExpenseEntry[];
  currentMonth: string;
  currentYear: number;
  yearlyData: YearlyData;
  onReplicateExpenses: (sourceKey: string, targetKey: string) => void;
  onExportReport: () => void;
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const ExpenseActions = ({
  isOpen,
  onClose,
  entries,
  currentMonth,
  currentYear,
  onReplicateExpenses,
  onExportReport,
}: ExpenseActionsProps) => {
  const [replicateOpen, setReplicateOpen] = useState(false);
  const [targetMonth, setTargetMonth] = useState('');
  const [targetYear, setTargetYear] = useState(String(currentYear));

  const handleReplicate = () => {
    if (!targetMonth) return;
    onReplicateExpenses(
      `${currentMonth}-${currentYear}`,
      `${targetMonth}-${targetYear}`
    );
    setReplicateOpen(false);
    setTargetMonth('');
    onClose();
  };

  const handleExport = () => {
    onExportReport();
    onClose();
  };

  const years = [currentYear - 1, currentYear, currentYear + 1].map(String);

  return (
    <>
      <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <SheetContent side="bottom" className="rounded-t-2xl p-0 max-h-[85dvh] flex flex-col">
          <div className="px-5 pt-5 pb-4">
            <SheetHeader className="text-left">
              <SheetTitle>Ações</SheetTitle>
            </SheetHeader>
            <p className="text-xs text-muted-foreground mt-1">
              {currentMonth} {currentYear} · {entries.length} despesas
            </p>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6 space-y-2 safe-bottom">
            <button
              onClick={handleExport}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-secondary/60 hover:bg-secondary transition-colors text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Download className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Exportar PDF</p>
                <p className="text-xs text-muted-foreground">Relatório do mês</p>
              </div>
            </button>

            <button
              onClick={() => setReplicateOpen(true)}
              disabled={entries.length === 0}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-secondary/60 hover:bg-secondary transition-colors text-left disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center shrink-0">
                <Copy className="w-4 h-4 text-violet-500" />
              </div>
              <div>
                <p className="text-sm font-medium">Replicar Despesas</p>
                <p className="text-xs text-muted-foreground">Copiar para outro mês</p>
              </div>
            </button>

            <button
              disabled
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-secondary/60 text-left opacity-40 cursor-not-allowed"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm font-medium">Lista de Compras</p>
                <p className="text-xs text-muted-foreground">Em breve</p>
              </div>
            </button>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={replicateOpen} onOpenChange={setReplicateOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Replicar Despesas</DialogTitle>
          </DialogHeader>

          <p className="text-sm text-muted-foreground">
            Copiar de{' '}
            <span className="font-medium text-foreground">{currentMonth} {currentYear}</span> para:
          </p>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Mês de destino</Label>
              <Select value={targetMonth} onValueChange={setTargetMonth}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar mês..." />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Ano de destino</Label>
              <Select value={targetYear} onValueChange={setTargetYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={y}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReplicateOpen(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleReplicate} disabled={!targetMonth} className="flex-1">
              Replicar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ExpenseActions;
