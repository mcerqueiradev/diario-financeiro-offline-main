
import { useState, useEffect } from 'react';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

export function useNativeStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);

  const fileName = `${key}.json`;

  // Função para ler dados do arquivo nativo
  const readFromFile = async (): Promise<T> => {
    if (!Capacitor.isNativePlatform()) {
      // Fallback para localStorage em ambiente web
      try {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : initialValue;
      } catch (error) {
        console.log('Error reading localStorage:', error);
        return initialValue;
      }
    }

    try {
      const result = await Filesystem.readFile({
        path: fileName,
        directory: Directory.Documents,
        encoding: Encoding.UTF8
      });
      
      return JSON.parse(result.data as string);
    } catch (error) {
      console.log('File not found or error reading file, using initial value:', error);
      return initialValue;
    }
  };

  // Função para escrever dados no arquivo nativo
  const writeToFile = async (value: T): Promise<void> => {
    if (!Capacitor.isNativePlatform()) {
      // Fallback para localStorage em ambiente web
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return;
      } catch (error) {
        console.log('Error setting localStorage:', error);
        return;
      }
    }

    try {
      await Filesystem.writeFile({
        path: fileName,
        data: JSON.stringify(value, null, 2),
        directory: Directory.Documents,
        encoding: Encoding.UTF8
      });
    } catch (error) {
      console.log('Error writing file:', error);
    }
  };

  // Carregar dados iniciais
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await readFromFile();
        setStoredValue(data);
      } catch (error) {
        console.log('Error loading initial data:', error);
        setStoredValue(initialValue);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [key]);

  // Função para atualizar o valor
  const setValue = async (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      await writeToFile(valueToStore);
    } catch (error) {
      console.log('Error setting value:', error);
    }
  };

  return [storedValue, setValue, isLoading] as const;
}
