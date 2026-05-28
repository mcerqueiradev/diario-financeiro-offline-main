import { useState, useRef } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useNativeStorage } from '../hooks/useNativeStorage';
import { ExpenseEntry, YearlyData, MonthlyData } from '../types';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import ExpenseForm from '../components/ExpenseForm';
import QuickExpenseForm from '../components/QuickExpenseForm';
import ExpenseList from '../components/ExpenseList';
import Summary from '../components/Summary';
import YearlyView from '../components/YearlyView';
import ExpenseActions from '../components/ExpenseActions';
import EditExpenseForm from '../components/EditExpenseForm';

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const Index = () => {
  const currentDate = new Date();

  const [currentMonth, setCurrentMonth] = useState(MONTHS[currentDate.getMonth()]);
  const [currentYear, setCurrentYear] = useState(currentDate.getFullYear());
  const [currentView, setCurrentView] = useState<'monthly' | 'yearly'>('monthly');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isQuickFormOpen, setIsQuickFormOpen] = useState(false);
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ExpenseEntry | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const [yearlyData, setYearlyData, isLoading] = useNativeStorage<YearlyData>('controle-domestico-data', {});

  const currentKey = `${currentMonth}-${currentYear}`;
  const currentData = yearlyData[currentKey] || {
    month: currentMonth,
    year: currentYear,
    entries: [],
    receitaMensal: 0,
    cartaoRefeicao: 0,
    totalGastos: 0,
    balanco: 0
  };

  const handleMonthChange = (month: string, year: number) => {
    setCurrentMonth(month);
    setCurrentYear(year);
  };

  const navigateMonth = (direction: 1 | -1) => {
    const idx = MONTHS.indexOf(currentMonth);
    if (direction === 1) {
      if (idx === 11) handleMonthChange(MONTHS[0], currentYear + 1);
      else handleMonthChange(MONTHS[idx + 1], currentYear);
    } else {
      if (idx === 0) handleMonthChange(MONTHS[11], currentYear - 1);
      else handleMonthChange(MONTHS[idx - 1], currentYear);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    // Only trigger on clearly horizontal swipes
    if (Math.abs(deltaX) > 80 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      navigateMonth(deltaX < 0 ? 1 : -1);
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const updateCurrentData = (updates: Partial<MonthlyData>) => {
    const totalGastos = updates.entries?.reduce((sum, entry) => sum + entry.valor, 0)
      ?? currentData.totalGastos;
    const receitaMensal = updates.receitaMensal ?? currentData.receitaMensal;
    const cartaoRefeicao = updates.cartaoRefeicao ?? currentData.cartaoRefeicao;

    setYearlyData(prev => ({
      ...prev,
      [currentKey]: {
        ...currentData,
        ...updates,
        totalGastos,
        balanco: (receitaMensal + cartaoRefeicao) - totalGastos
      }
    }));
  };

  const handleAddEntry = (entryData: Omit<ExpenseEntry, 'id'>) => {
    const newEntry: ExpenseEntry = { ...entryData, id: Date.now().toString() };
    updateCurrentData({ entries: [...currentData.entries, newEntry] });
  };

  const handleDeleteEntry = (id: string) => {
    updateCurrentData({ entries: currentData.entries.filter(entry => entry.id !== id) });
  };

  const handleTogglePaid = (id: string) => {
    updateCurrentData({
      entries: currentData.entries.map(entry =>
        entry.id === id ? { ...entry, pago: !entry.pago } : entry
      )
    });
  };

  const handleSaveEditedEntry = (updatedEntry: ExpenseEntry) => {
    updateCurrentData({
      entries: currentData.entries.map(entry =>
        entry.id === updatedEntry.id ? updatedEntry : entry
      )
    });
  };

  const handleReplicateExpenses = (sourceKey: string, targetKey: string) => {
    const sourceData = yearlyData[sourceKey];
    if (!sourceData) return;

    const targetData = yearlyData[targetKey] || {
      month: targetKey.split('-')[0],
      year: parseInt(targetKey.split('-')[1]),
      entries: [],
      receitaMensal: 0,
      cartaoRefeicao: 0,
      totalGastos: 0,
      balanco: 0
    };

    const replicatedEntries = sourceData.entries.map(entry => ({
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      pago: false
    }));

    const newEntries = [...targetData.entries, ...replicatedEntries];
    const totalGastos = newEntries.reduce((sum, entry) => sum + entry.valor, 0);

    setYearlyData(prev => ({
      ...prev,
      [targetKey]: {
        ...targetData,
        entries: newEntries,
        totalGastos,
        balanco: (targetData.receitaMensal + targetData.cartaoRefeicao) - totalGastos
      }
    }));
  };

  const generateReport = () => {
    const data = currentData;
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(`${currentMonth} ${currentYear}`, 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatório Mensal', 105, 28, { align: 'center' });

    autoTable(doc, {
      startY: 36,
      head: [['Salário', 'Cartão Refeição', 'Total Gastos', 'Balanço']],
      body: [[
        `€${data.receitaMensal.toFixed(2)}`,
        `€${data.cartaoRefeicao.toFixed(2)}`,
        `€${data.totalGastos.toFixed(2)}`,
        `€${data.balanco.toFixed(2)}`
      ]],
      styles: { fontSize: 10, cellPadding: 4, halign: 'center' },
      headStyles: { fillColor: [30, 30, 30], textColor: 255 },
    });

    const categories: Record<string, typeof data.entries> = {};
    data.entries.forEach(e => {
      const cat = e.categoria_tipo || 'Outros';
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(e);
    });

    let yPos = (doc as any).lastAutoTable.finalY + 12;

    Object.entries(categories).forEach(([cat, entries]) => {
      const catTotal = entries.reduce((s, e) => s + e.valor, 0);
      const paidCount = entries.filter(e => e.pago).length;

      autoTable(doc, {
        startY: yPos,
        head: [[`${cat} — €${catTotal.toFixed(2)} (${paidCount}/${entries.length} pagos)`, 'Valor', 'Estado']],
        body: entries.map(e => [
          e.descricao || e.categoria,
          `€${e.valor.toFixed(2)}`,
          e.pago ? '✓ Pago' : '✗ Pendente'
        ]),
        styles: { fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: [30, 30, 30], textColor: 255 },
        alternateRowStyles: { fillColor: [248, 248, 248] },
        columnStyles: {
          0: { cellWidth: 100 },
          1: { cellWidth: 35, halign: 'right' },
          2: { cellWidth: 35, halign: 'center' }
        },
      });

      yPos = (doc as any).lastAutoTable.finalY + 8;
    });

    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(`MCF — Página ${i}/${pageCount}`, 105, 290, { align: 'center' });
      doc.setTextColor(0);
    }

    const pdfBlob = doc.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `relatorio-${currentMonth}-${currentYear}.pdf`;

    if (navigator.userAgent.match(/iPhone|iPad|iPod/i)) {
      window.open(blobUrl, '_blank');
    } else {
      link.click();
    }

    setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        currentMonth={currentMonth}
        currentYear={currentYear}
        currentView={currentView}
        onMonthChange={handleMonthChange}
      />

      <main
        className="p-4 pb-nav"
        onTouchStart={currentView === 'monthly' ? handleTouchStart : undefined}
        onTouchEnd={currentView === 'monthly' ? handleTouchEnd : undefined}
      >
        {currentView === 'monthly' && (
          <div className="space-y-4">
            <Summary
              entries={currentData.entries}
              receitaMensal={currentData.receitaMensal}
              cartaoRefeicao={currentData.cartaoRefeicao}
              onReceitaChange={(value) => updateCurrentData({ receitaMensal: value })}
              onCartaoRefeicaoChange={(value) => updateCurrentData({ cartaoRefeicao: value })}
            />
            <ExpenseList
              entries={currentData.entries}
              onDeleteEntry={handleDeleteEntry}
              onTogglePaid={handleTogglePaid}
              onEditEntry={setEditingEntry}
            />
          </div>
        )}

        {currentView === 'yearly' && (
          <YearlyView yearlyData={yearlyData} currentYear={currentYear} />
        )}
      </main>

      <BottomNav
        currentView={currentView}
        onViewChange={setCurrentView}
        onAdd={() => setIsFormOpen(true)}
        onActions={() => setIsActionsOpen(true)}
      />

      <ExpenseActions
        isOpen={isActionsOpen}
        onClose={() => setIsActionsOpen(false)}
        entries={currentData.entries}
        currentMonth={currentMonth}
        currentYear={currentYear}
        yearlyData={yearlyData}
        onReplicateExpenses={handleReplicateExpenses}
        onExportReport={generateReport}
      />

      <QuickExpenseForm
        onAddEntry={handleAddEntry}
        isOpen={isQuickFormOpen}
        onClose={() => setIsQuickFormOpen(false)}
        onOpenFullForm={() => setIsFormOpen(true)}
      />
      <ExpenseForm
        onAddEntry={handleAddEntry}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
      />

      {editingEntry && (
        <EditExpenseForm
          entry={editingEntry}
          onSave={handleSaveEditedEntry}
          onClose={() => setEditingEntry(null)}
        />
      )}
    </div>
  );
};

export default Index;
