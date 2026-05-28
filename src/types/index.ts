
export interface ExpenseEntry {
  id: string;
  categoria: string;
  descricao: string;
  valor: number;
  pago: boolean;
  data: string;
  categoria_tipo: 'Habitação' | 'Alimentação' | 'Banco' | 'Despesas' | 'Outros';
}

export interface MonthlyData {
  month: string;
  year: number;
  entries: ExpenseEntry[];
  receitaMensal: number;
  cartaoRefeicao: number;
  totalGastos: number;
  balanco: number;
}

export interface YearlyData {
  [key: string]: MonthlyData;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  completed: boolean;
  estimated_price?: number;
}

export interface ShoppingList {
  id: string;
  name: string;
  created_date: string;
  items: ShoppingItem[];
  household_size: number;
}

export interface HouseholdSettings {
  household_size: number;
  dietary_preferences: string[];
  budget_limit: number;
}
