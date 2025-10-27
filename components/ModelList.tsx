
import React, { useState } from 'react';
import type { Model } from '../types';
import ModelForm from './ModelForm';
import { PlayIcon, PlusIcon, EditIcon, TrashIcon } from './icons';

interface ModelListProps {
  models: Model[];
  onSelectModel: (model: Model) => void;
  onAddModel: (model: Omit<Model, 'id'>) => void;
  onUpdateModel: (model: Model) => void;
  onDeleteModel: (id: string) => void;
}

const ModelList: React.FC<ModelListProps> = ({ models, onSelectModel, onAddModel, onUpdateModel, onDeleteModel }) => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingModel, setEditingModel] = useState<Model | null>(null);

  const handleAddNew = () => {
    setEditingModel(null);
    setIsFormVisible(true);
  };

  const handleEdit = (model: Model) => {
    setEditingModel(model);
    setIsFormVisible(true);
  };

  const handleSave = (modelData: Omit<Model, 'id'> | Model) => {
    if ('id' in modelData && modelData.id) {
      onUpdateModel(modelData as Model);
    } else {
      onAddModel(modelData);
    }
    setIsFormVisible(false);
    setEditingModel(null);
  };

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  if (isFormVisible) {
    return (
      <ModelForm 
        model={editingModel} 
        onSave={handleSave} 
        onCancel={() => setIsFormVisible(false)} 
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-cyan-300">Modelli</h2>
        <button onClick={handleAddNew} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200">
          <PlusIcon /> Aggiungi Nuovo
        </button>
      </div>
      <ul className="divide-y divide-gray-700 max-h-96 overflow-y-auto">
        {models.map(model => (
          <li key={model.id} className="p-3 flex items-center justify-between hover:bg-gray-700/50 rounded-md transition-colors duration-200 group">
            <div>
              <p className="font-semibold text-lg">{model.name}</p>
              <p className="text-gray-400">Tempo di Volo: {formatTime(model.flightTime)}</p>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button onClick={() => handleEdit(model)} className="p-2 rounded-full bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-400">
                <EditIcon />
              </button>
              <button onClick={() => onDeleteModel(model.id)} className="p-2 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-400">
                <TrashIcon />
              </button>
              <button onClick={() => onSelectModel(model)} className="p-2 rounded-full bg-green-500/20 hover:bg-green-500/40 text-green-400">
                <PlayIcon />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ModelList;
