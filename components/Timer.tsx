
import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Model } from '../types';
import { generateSpeech } from '../services/ttsService';
import { decodeBase64, decodeAudioData, playBeep } from '../utils/audioUtils';

interface TimerProps {
  model: Model;
  onTimerEnd: () => void;
}

const Timer: React.FC<TimerProps> = ({ model, onTimerEnd }) => {
  const [timeLeft, setTimeLeft] = useState(model.flightTime);
  const [timerState, setTimerState] = useState<'idle' | 'running' | 'finished'>('idle');
  const audioContextRef = useRef<AudioContext | null>(null);
  const mainIntervalRef = useRef<number | null>(null);
  const finishedIntervalRef = useRef<number | null>(null);

  const formatTime = useCallback((totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }, []);

  const playAudioFromBase64 = useCallback(async (base64: string) => {
    if (!audioContextRef.current) return;
    try {
      const bytes = decodeBase64(base64);
      const audioBuffer = await decodeAudioData(bytes, audioContextRef.current);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.start();
    } catch (error) {
      console.error("Failed to play audio:", error);
    }
  }, []);

  const speak = useCallback(async (text: string) => {
    try {
      const audioData = await generateSpeech(text);
      if (audioData) {
        await playAudioFromBase64(audioData);
      }
    } catch (error) {
      console.error("Speech generation failed:", error);
    }
  }, [playAudioFromBase64]);

  const startTimer = () => {
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    audioContextRef.current.resume();

    const flightTimeMinutes = Math.floor(model.flightTime / 60);
    const flightTimeSeconds = model.flightTime % 60;
    
    const minString = flightTimeMinutes > 0 ? `${flightTimeMinutes} ${flightTimeMinutes > 1 ? 'minuti' : 'minuto'}` : '';
    const secString = flightTimeSeconds > 0 ? `${flightTimeSeconds} ${flightTimeSeconds > 1 ? 'secondi' : 'secondo'}` : '';
    const timeString = [minString, secString].filter(Boolean).join(' e ');

    speak(`${model.name}. Tempo di volo: ${timeString}.`);
    setTimerState('running');
  };

  useEffect(() => {
    if (timerState === 'running') {
      mainIntervalRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          const newTime = prev - 1;
          if (newTime <= 0) {
            clearInterval(mainIntervalRef.current!);
            setTimerState('finished');
            return 0;
          }
          
          if (newTime <= 12 && audioContextRef.current) {
            playBeep(audioContextRef.current);
          }

          if (newTime > 0 && newTime % 60 === 0) {
            const minutesLeft = newTime / 60;
            speak(`${minutesLeft} ${minutesLeft > 1 ? 'minuti' : 'minuto'} rimanenti all'atterraggio.`);
          }
          
          return newTime;
        });
      }, 1000);
    }
    return () => {
      if(mainIntervalRef.current) clearInterval(mainIntervalRef.current);
    };
  }, [timerState, speak]);

  useEffect(() => {
    if (timerState === 'finished') {
      const finishedMessage = "Tempo di volo terminato, devi atterrare quanto prima.";
      speak(finishedMessage);
      finishedIntervalRef.current = window.setInterval(() => {
        speak(finishedMessage);
      }, 15000);
    }
    return () => {
      if(finishedIntervalRef.current) clearInterval(finishedIntervalRef.current);
    };
  }, [timerState, speak]);

  const handleReset = () => {
    onTimerEnd();
  };
  
  const circumference = 2 * Math.PI * 90;
  const progress = (timeLeft / model.flightTime) * circumference;

  return (
    <div className="flex flex-col items-center text-center space-y-4">
      <h2 className="text-xl font-semibold text-gray-300">{model.name}</h2>
      <div className="relative w-64 h-64 flex items-center justify-center">
        <svg className="absolute w-full h-full" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="90" stroke="#374151" strokeWidth="10" fill="transparent" />
          <circle 
            cx="100" 
            cy="100" 
            r="90" 
            stroke="#10B981" 
            strokeWidth="10" 
            fill="transparent" 
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            transform="rotate(-90 100 100)"
            className="transition-all duration-500"
          />
        </svg>
        <div className={`text-6xl font-mono ${timerState === 'finished' && timeLeft === 0 ? 'animate-pulse text-red-500' : 'text-green-400'}`}>
          {formatTime(timeLeft)}
        </div>
      </div>
      <div className="h-16">
        {timerState === 'idle' && (
          <button onClick={startTimer} className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-lg text-xl transition-colors duration-200">
            AVVIA
          </button>
        )}
        {timerState === 'running' && (
          <button onClick={handleReset} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-8 rounded-lg text-xl transition-colors duration-200">
            RESET TEMPO
          </button>
        )}
        {timerState === 'finished' && (
          <button onClick={handleReset} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg text-xl transition-colors duration-200">
            HO CAPITO
          </button>
        )}
      </div>
    </div>
  );
};

export default Timer;