import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeaderProps {
  currentMonth: string;
  currentYear: number;
  currentView: 'monthly' | 'yearly';
  onMonthChange: (month: string, year: number) => void;
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const Header = ({ currentMonth, currentYear, currentView, onMonthChange }: HeaderProps) => {
  const handlePrev = () => {
    if (currentView === 'yearly') {
      onMonthChange(currentMonth, currentYear - 1);
    } else {
      const i = MONTHS.indexOf(currentMonth);
      if (i === 0) onMonthChange(MONTHS[11], currentYear - 1);
      else onMonthChange(MONTHS[i - 1], currentYear);
    }
  };

  const handleNext = () => {
    if (currentView === 'yearly') {
      onMonthChange(currentMonth, currentYear + 1);
    } else {
      const i = MONTHS.indexOf(currentMonth);
      if (i === 11) onMonthChange(MONTHS[0], currentYear + 1);
      else onMonthChange(MONTHS[i + 1], currentYear);
    }
  };

  const label = currentView === 'yearly'
    ? String(currentYear)
    : `${currentMonth} ${currentYear}`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md safe-top">
      <div className="px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold tracking-tight text-foreground">MCF</h1>
          <p className="text-[10px] text-muted-foreground leading-none mt-0.5">Mateus Cerqueira Finanças</p>
        </div>

        <div className="flex items-center gap-1 bg-secondary rounded-xl px-1 py-1">
          <button
            onClick={handlePrev}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white transition-colors active:scale-90"
            aria-label="Anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold px-2 min-w-[136px] text-center select-none text-foreground">
            {label}
          </span>
          <button
            onClick={handleNext}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white transition-colors active:scale-90"
            aria-label="Próximo"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
