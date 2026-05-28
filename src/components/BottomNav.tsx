import { Home, BarChart2, Plus, MoreHorizontal } from 'lucide-react';

interface BottomNavProps {
  currentView: 'monthly' | 'yearly';
  onViewChange: (view: 'monthly' | 'yearly') => void;
  onAdd: () => void;
  onActions: () => void;
}

interface TabProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  highlight?: boolean;
  onClick: () => void;
}

const Tab = ({ icon, label, active, highlight, onClick }: TabProps) => (
  <button
    onClick={onClick}
    className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 transition-colors ${
      active ? 'text-primary' : highlight ? 'text-primary/80' : 'text-muted-foreground hover:text-foreground'
    }`}
  >
    <span className={`flex items-center justify-center w-8 h-8 rounded-xl transition-colors ${
      active ? 'bg-primary/10' : ''
    }`}>
      {icon}
    </span>
    <span className="text-[10px] font-medium leading-none">{label}</span>
  </button>
);

const BottomNav = ({ currentView, onViewChange, onAdd, onActions }: BottomNavProps) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md safe-bottom">
      <div className="flex items-stretch h-16 max-w-lg mx-auto">

        <Tab
          icon={<Home className="w-5 h-5" />}
          label="Início"
          active={currentView === 'monthly'}
          onClick={() => onViewChange('monthly')}
        />

        <Tab
          icon={<Plus className="w-5 h-5" />}
          label="Adicionar"
          highlight
          onClick={onAdd}
        />

        <Tab
          icon={<BarChart2 className="w-5 h-5" />}
          label="Anual"
          active={currentView === 'yearly'}
          onClick={() => onViewChange('yearly')}
        />

        <Tab
          icon={<MoreHorizontal className="w-5 h-5" />}
          label="Ações"
          onClick={onActions}
        />

      </div>
    </nav>
  );
};

export default BottomNav;
