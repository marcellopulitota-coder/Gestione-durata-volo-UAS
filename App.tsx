
import React, { useState } from 'react';
import ModelList from './components/ModelList';
import Timer from './components/Timer';
import type { Model } from './types';
import { useModels } from './hooks/useModels';

const App: React.FC = () => {
  const { models, addModel, updateModel, deleteModel } = useModels();
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);

  const handleSelectModel = (model: Model) => {
    setSelectedModel(model);
  };

  const handleTimerEnd = () => {
    setSelectedModel(null);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 font-sans">
      <div className="w-full max-w-md">
        <header className="text-center mb-6">
          <h1 className="text-4xl font-bold text-cyan-400">GESTIONE FLOTTA UAS</h1>
          <p className="text-gray-400">Timer di volo per UAS</p>
        </header>
        
        <main className="bg-gray-800 rounded-lg shadow-2xl p-6">
          {selectedModel ? (
            <Timer model={selectedModel} onTimerEnd={handleTimerEnd} />
          ) : (
            <ModelList 
              models={models}
              onSelectModel={handleSelectModel}
              onAddModel={addModel}
              onUpdateModel={updateModel}
              onDeleteModel={deleteModel}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;