
import React, { useState, useEffect } from 'react';
import type { Model } from '../types';

interface ModelFormProps {
  model: Model | null;
  onSave: (modelData: Omit<Model, 'id'> | Model) => void;
  onCancel: () => void;
}

const ModelForm: React.FC<ModelFormProps> = ({ model, onSave, onCancel }) => {
  const [name, setName] = useState('');
  const [minutes, setMinutes] = useState('0');
  const [seconds, setSeconds] = useState('0');

  useEffect(() => {
    if (model) {
      setName(model.name);
      setMinutes(String(Math.floor(model.flightTime / 60)));
      setSeconds(String(model.flightTime % 60));
    }
  }, [model]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const flightTime = parseInt(minutes, 10) * 60 + parseInt(seconds, 10);
    if (name && !isNaN(flightTime) && flightTime > 0) {
      if(model) {
        onSave({ id: model.id, name, flightTime });
      } else {
        onSave({ name, flightTime });
      }
    } else {
      alert("Inserisci un nome e un tempo di volo validi.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="text-2xl font-semibold text-cyan-300">{model ? 'Modifica Modello' : 'Aggiungi Nuovo Modello'}</h2>
      <div>
        <label htmlFor="modelName" className="block text-sm font-medium text-gray-300 mb-1">Nome Modello</label>
        <input
          id="modelName"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Tempo di Volo</label>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <input
              type="number"
              min="0"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />
            <span className="text-xs text-gray-400">Minuti</span>
          </div>
          <div className="flex-1">
            <input
              type="number"
              min="0"
              max="59"
              value={seconds}
              onChange={(e) => setSeconds(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />
             <span className="text-xs text-gray-400">Secondi</span>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-4">
        <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200">
          Annulla
        </button>
        <button type="submit" className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200">
          Salva
        </button>
      </div>
    </form>
  );
};

export default ModelForm;
