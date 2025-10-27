
import { useState, useEffect, useCallback } from 'react';
import type { Model } from '../types';

const STORAGE_KEY = 'flight_models';

const defaultModels: Model[] = Array.from({ length: 10 }, (_, i) => ({
  id: `default-${i + 1}`,
  name: `Modello Predefinito ${i + 1}`,
  flightTime: (i + 1) * 60,
}));

export const useModels = () => {
  const [models, setModels] = useState<Model[]>([]);

  useEffect(() => {
    try {
      const storedModels = localStorage.getItem(STORAGE_KEY);
      if (storedModels) {
        setModels(JSON.parse(storedModels));
      } else {
        setModels(defaultModels);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultModels));
      }
    } catch (error) {
      console.error("Failed to load models from localStorage", error);
      setModels(defaultModels);
    }
  }, []);

  const saveModels = useCallback((newModels: Model[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newModels));
      setModels(newModels);
    } catch (error) {
      console.error("Failed to save models to localStorage", error);
    }
  }, []);

  const addModel = useCallback((model: Omit<Model, 'id'>) => {
    const newModel = { ...model, id: new Date().toISOString() };
    saveModels([...models, newModel]);
  }, [models, saveModels]);

  const updateModel = useCallback((updatedModel: Model) => {
    const newModels = models.map(m => m.id === updatedModel.id ? updatedModel : m);
    saveModels(newModels);
  }, [models, saveModels]);

  const deleteModel = useCallback((id: string) => {
    const newModels = models.filter(m => m.id !== id);
    saveModels(newModels);
  }, [models, saveModels]);

  return { models, addModel, updateModel, deleteModel };
};
