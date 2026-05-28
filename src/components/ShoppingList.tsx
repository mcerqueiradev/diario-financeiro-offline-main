import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, ShoppingBag, Euro } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ShoppingItem } from '@/types';
import { toast } from '@/hooks/use-toast';

interface ShoppingListProps {
  items: ShoppingItem[];
  onItemsChange: (items: ShoppingItem[]) => void;
}

const ShoppingListComponent = ({ items, onItemsChange }: ShoppingListProps) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({
    name: '',
    quantity: 1,
    unit: 'unidades',
    category: 'Outros'
  });

  const categories = ['Alimentos', 'Limpeza / Higiene', 'Outros'];

  const addNewItem = () => {
    if (!newItem.name.trim()) return;

    const item: ShoppingItem = {
      id: Date.now().toString(),
      name: newItem.name,
      quantity: newItem.quantity,
      unit: newItem.unit,
      category: newItem.category,
      completed: false
    };

    onItemsChange([...items, item]);
    setNewItem({ name: '', quantity: 1, unit: 'unidades', category: 'Outros' });
    setShowAddForm(false);

    toast({
      title: "Item adicionado",
      description: `${item.name} foi adicionado à lista.`,
    });
  };

  const toggleItemCompleted = (id: string) => {
    const updated = items.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    onItemsChange(updated);
  };

  const deleteItem = (id: string) => {
    onItemsChange(items.filter(item => item.id !== id));
    toast({
      title: "Item removido",
      description: "Item foi removido da lista.",
    });
  };

  const updateItem = (id: string, updates: Partial<ShoppingItem>) => {
    const updated = items.map(item =>
      item.id === id ? { ...item, ...updates } : item
    );
    onItemsChange(updated);
    setEditingId(null);
  };

  // Stats
  const completedCount = items.filter(i => i.completed).length;
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;
  const totalCost = items.reduce((sum, item) => sum + (item.estimated_price || 0), 0);

  // Group by category
  const grouped = items.reduce((acc, item) => {
    const cat = item.category || 'Outros';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {} as Record<string, ShoppingItem[]>);

  if (items.length === 0 && !showAddForm) {
    return (
      <Card className="p-6 text-center">
        <ShoppingBag className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
        <h3 className="font-medium mb-1">Lista vazia</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Fotografe a dispensa ou adicione itens manualmente
        </p>
        <Button onClick={() => setShowAddForm(true)} variant="outline" size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Adicionar Item
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Lista de Compras</h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Progress */}
      {items.length > 0 && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{completedCount} de {items.length} itens</span>
            <span className="font-medium">{progress.toFixed(0)}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Total Cost */}
      {totalCost > 0 && (
        <div className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
          <Euro className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Custo estimado:</span>
          <span className="font-semibold text-primary">€{totalCost.toFixed(2)}</span>
        </div>
      )}

      {/* Add Form */}
      {showAddForm && (
        <Card className="p-4 space-y-3">
          <Input
            placeholder="Nome do item"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            autoFocus
          />
          
          <div className="grid grid-cols-3 gap-2">
            <Input
              type="number"
              min="1"
              value={newItem.quantity}
              onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
            />
            
            <select
              value={newItem.unit}
              onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
              className="px-3 py-2 rounded-lg bg-secondary text-sm border-0"
            >
              <option value="unidades">un</option>
              <option value="kg">kg</option>
              <option value="litros">L</option>
              <option value="pacotes">pct</option>
            </select>
            
            <select
              value={newItem.category}
              onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
              className="px-3 py-2 rounded-lg bg-secondary text-sm border-0"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={addNewItem} className="flex-1" size="sm">
              <Check className="w-4 h-4 mr-1" />
              Adicionar
            </Button>
            <Button onClick={() => setShowAddForm(false)} variant="outline" size="sm">
              Cancelar
            </Button>
          </div>
        </Card>
      )}

      {/* Items by Category */}
      {Object.entries(grouped).map(([category, categoryItems]) => (
        <div key={category}>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">{category}</h3>
          <div className="space-y-2">
            {categoryItems.map((item) => (
              <Card 
                key={item.id} 
                className={`p-3 transition-opacity ${item.completed ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={() => toggleItemCompleted(item.id)}
                  />
                  
                  <div className="flex-1 min-w-0">
                    {editingId === item.id ? (
                      <Input
                        defaultValue={item.name}
                        onBlur={(e) => updateItem(item.id, { name: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            updateItem(item.id, { name: e.currentTarget.value });
                          }
                        }}
                        autoFocus
                        className="h-8"
                      />
                    ) : (
                      <>
                        <p className={`font-medium truncate ${item.completed ? 'line-through' : ''}`}>
                          {item.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.quantity} {item.unit}
                          {item.estimated_price && ` • €${item.estimated_price.toFixed(2)}`}
                        </p>
                      </>
                    )}
                  </div>
                  
                  <div className="flex gap-1">
                    <Button
                      onClick={() => setEditingId(editingId === item.id ? null : item.id)}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      onClick={() => deleteItem(item.id)}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ShoppingListComponent;
