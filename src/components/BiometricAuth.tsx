import React, { useState, useEffect } from 'react';
import { NativeBiometric, BiometryType } from '@capgo/capacitor-native-biometric';
import { Fingerprint, Shield, Lock } from 'lucide-react';

interface BiometricAuthProps {
  onAuthenticated: () => void;
}

const BiometricAuth = ({ onAuthenticated }: BiometricAuthProps) => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometryType, setBiometryType] = useState<BiometryType | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const result = await NativeBiometric.isAvailable();
      setIsAvailable(result.isAvailable);
      setBiometryType(result.biometryType);
    } catch (err) {
      console.error('Biometric availability check failed:', err);
      setError('Biometria não disponível neste dispositivo');
    }
  };

  const authenticate = async () => {
    if (!isAvailable) {
      setError('Biometria não está disponível');
      return;
    }

    setIsAuthenticating(true);
    setError('');

    try {
      await NativeBiometric.verifyIdentity({
        reason: 'Autenticar para acessar FinanceFlow',
        title: 'Autenticação Biométrica',
        subtitle: 'Use Face ID ou Touch ID para continuar',
        description: 'Confirme sua identidade para acessar seus dados financeiros'
      });
      
      onAuthenticated();
    } catch (err: any) {
      console.error('Biometric authentication failed:', err);
      if (err.code === 'userCancel') {
        setError('Autenticação cancelada');
      } else if (err.code === 'biometryNotEnrolled') {
        setError('Nenhuma biometria configurada no dispositivo');
      } else {
        setError('Falha na autenticação biométrica');
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const getBiometricIcon = () => {
    if (biometryType === BiometryType.FACE_ID) {
      return <Shield size={48} className="text-primary" />;
    } else if (biometryType === BiometryType.TOUCH_ID) {
      return <Fingerprint size={48} className="text-primary" />;
    }
    return <Lock size={48} className="text-primary" />;
  };

  const getBiometricText = () => {
    if (biometryType === BiometryType.FACE_ID) {
      return 'Face ID';
    } else if (biometryType === BiometryType.TOUCH_ID) {
      return 'Touch ID';
    }
    return 'Biometria';
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Abstract background shapes */}
      <div className="abstract-blob abstract-blob-1"></div>
      <div className="abstract-blob abstract-blob-2"></div>
      <div className="abstract-blob abstract-blob-3"></div>
      
      <div className="glass-morphism rounded-3xl p-8 max-w-md w-full text-center modern-shadow">
        <div className="mb-8">
          <div className="p-6 gradient-primary rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
            {getBiometricIcon()}
          </div>
          
          <h1 className="text-3xl font-bold text-gradient-primary mb-2">
            FinanceFlow
          </h1>
          <p className="text-muted-foreground text-lg">
            Controle inteligente das suas finanças
          </p>
        </div>

        {isAvailable ? (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Autenticação Segura
              </h2>
              <p className="text-muted-foreground">
                Use {getBiometricText()} para acessar seus dados
              </p>
            </div>

            <button
              onClick={authenticate}
              disabled={isAuthenticating}
              className={`w-full p-4 rounded-2xl font-semibold text-lg transition-all duration-300 ${
                isAuthenticating
                  ? 'gradient-secondary text-white opacity-70 cursor-not-allowed'
                  : 'gradient-primary text-white hover:scale-105 glow-shadow'
              }`}
            >
              {isAuthenticating ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Autenticando...
                </div>
              ) : (
                `Usar ${getBiometricText()}`
              )}
            </button>

            {error && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-center">
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center space-y-4">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              Biometria não disponível neste dispositivo
            </div>
            <button
              onClick={onAuthenticated}
              className="w-full p-4 rounded-2xl gradient-primary text-white font-semibold hover:scale-105 transition-all duration-300"
            >
              Continuar sem Biometria
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BiometricAuth;