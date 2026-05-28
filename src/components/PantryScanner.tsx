import React, { useState, useRef } from 'react';
import { Camera, Upload, Settings, Users, Loader2, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShoppingItem, HouseholdSettings } from '@/types';
import { ImageAnalysisService } from '@/services/ImageAnalysisService';
import { toast } from '@/hooks/use-toast';

interface PantryScannerProps {
  onShoppingListGenerated: (items: ShoppingItem[]) => void;
  householdSettings: HouseholdSettings;
  onSettingsChange: (settings: HouseholdSettings) => void;
}

const PantryScanner = ({ onShoppingListGenerated, householdSettings, onSettingsChange }: PantryScannerProps) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [currentImageFile, setCurrentImageFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setCurrentImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!currentImageFile) return;
    
    setIsAnalyzing(true);
    
    try {
      toast({
        title: "A analisar dispensa",
        description: "A IA está a identificar o que falta na sua dispensa...",
      });

      const analysisResults = await ImageAnalysisService.analyzeImage(
        currentImageFile, 
        householdSettings.household_size
      );

      onShoppingListGenerated(analysisResults);
      setPreviewImage(null);
      setCurrentImageFile(null);
      
      toast({
        title: "Lista gerada",
        description: `${analysisResults.length} itens adicionados à lista.`,
      });
    } catch (error) {
      toast({
        title: "Erro na análise",
        description: "Não foi possível analisar a imagem. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearImage = () => {
    setPreviewImage(null);
    setCurrentImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Scanner de Dispensa</h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowSettings(!showSettings)}
          className="text-muted-foreground"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <Card className="p-4 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Users className="w-4 h-4" />
            Configurações
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Pessoas</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={householdSettings.household_size}
                onChange={(e) => onSettingsChange({
                  ...householdSettings,
                  household_size: parseInt(e.target.value) || 1
                })}
              />
            </div>
            
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Orçamento (€)</label>
              <Input
                type="number"
                min="0"
                step="10"
                value={householdSettings.budget_limit}
                onChange={(e) => onSettingsChange({
                  ...householdSettings,
                  budget_limit: parseFloat(e.target.value) || 0
                })}
              />
            </div>
          </div>
        </Card>
      )}

      {/* Upload Area */}
      <Card className="p-4">
        {!previewImage ? (
          <div 
            className="upload-zone"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageCapture}
              className="hidden"
            />
            
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                <Upload className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">Fotografe a dispensa</p>
                <p className="text-sm text-muted-foreground">Toque para tirar foto ou selecionar</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <img
                src={previewImage}
                alt="Preview da dispensa"
                className="w-full h-48 object-cover rounded-lg"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={clearImage}
                className="absolute top-2 right-2"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <Button
              onClick={analyzeImage}
              disabled={isAnalyzing}
              className="w-full"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  A analisar...
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 mr-2" />
                  Gerar Lista de Compras
                </>
              )}
            </Button>
          </div>
        )}
      </Card>

      {/* Info */}
      <p className="text-xs text-center text-muted-foreground">
        A IA analisa a foto e sugere itens em falta • {householdSettings.household_size} {householdSettings.household_size === 1 ? 'pessoa' : 'pessoas'} • Orçamento: €{householdSettings.budget_limit}
      </p>
    </div>
  );
};

export default PantryScanner;
