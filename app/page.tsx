'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';

// ============================
// CONSTANTES
// ============================

const FREQUENCIES = [
  { value: 174, name: '174 Hz', description: 'Fondation & Sécurité', color: '#E74C3C' },
  { value: 285, name: '285 Hz', description: 'Guérison Quantique', color: '#E67E22' },
  { value: 396, name: '396 Hz', description: 'Libération de la Peur', color: '#F39C12' },
  { value: 417, name: '417 Hz', description: 'Facilitation du Changement', color: '#F1C40F' },
  { value: 432, name: '432 Hz', description: 'Harmonie Universelle', color: '#2ECC71' },
  { value: 528, name: '528 Hz', description: 'Transformation & Miracles', color: '#1ABC9C' },
  { value: 639, name: '639 Hz', description: 'Connexion & Relations', color: '#3498DB' },
  { value: 741, name: '741 Hz', description: 'Éveil de l\'Intuition', color: '#9B59B6' },
  { value: 852, name: '852 Hz', description: 'Retour à l\'Ordre Spirituel', color: '#8E44AD' },
  { value: 963, name: '963 Hz', description: 'Connexion Divine', color: '#E91E63' }
];

const CATEGORIES = [
  { id: 'work', name: 'Travail', color: '#3B82F6', icon: '💼' },
  { id: 'personal', name: 'Personnel', color: '#10B981', icon: '🏠' },
  { id: 'health', name: 'Santé', color: '#EF4444', icon: '❤️' },
  { id: 'learning', name: 'Apprentissage', color: '#8B5CF6', icon: '📚' },
  { id: 'creative', name: 'Créativité', color: '#F59E0B', icon: '🎨' }
];

const PRIORITY_LABELS: { [key: string]: { label: string; color: string } } = {
  low: { label: 'Faible', color: '#10B981' },
  medium: { label: 'Moyenne', color: '#F59E0B' },
  high: { label: 'Haute', color: '#EF4444' }
};

const KANBAN_COLUMNS = [
  { id: 'backlog', title: 'Backlog', color: '#6B7280' },
  { id: 'todo', title: 'À Faire', color: '#3B82F6' },
  { id: 'inProgress', title: 'En Cours', color: '#F59E0B' },
  { id: 'review', title: 'En Révision', color: '#8B5CF6' },
  { id: 'done', title: 'Terminé', color: '#10B981' }
];

const TESLA_QUOTES = [
  "Si vous voulez trouver les secrets de l'univers, pensez en termes d'énergie, de fréquence et de vibration.",
  "Les nombres 3, 6 et 9 sont la clé de l'univers.",
  "L'instinct est quelque chose qui transcende la connaissance.",
  "Le présent est à eux; le futur, pour lequel j'ai vraiment travaillé, est à moi."
];

// ============================
// HOOKS PERSONNALISÉS
// ============================

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const item = window.localStorage.getItem(key);
        if (item) {
          setStoredValue(JSON.parse(item));
        }
      } catch (error) {
        console.error(error);
      }
    }
  }, [key]);

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
}

function useAudio(frequency: number) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const start = useCallback(() => {
    if (typeof window === 'undefined') return;

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const context = audioContextRef.current;
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      gainNode.gain.setValueAtTime(0.3, context.currentTime);

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillator.start();

      oscillatorRef.current = oscillator;
      gainNodeRef.current = gainNode;
    } catch (error) {
      console.error('Audio error:', error);
    }
  }, [frequency]);

  const stop = useCallback(() => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
      oscillatorRef.current.disconnect();
      oscillatorRef.current = null;
    }
    if (gainNodeRef.current) {
      gainNodeRef.current.disconnect();
      gainNodeRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  return { start, stop };
}

// ============================
// COMPOSANTS DE BASE
// ============================

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-md ${className}`}>
    {children}
  </div>
);

const Button: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  className?: string;
  disabled?: boolean;
}> = ({ children, onClick, variant = 'primary', className = '', disabled = false }) => {
  const baseClasses = 'px-4 py-2 rounded-lg font-medium transition-all duration-200';
  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
    danger: 'bg-red-600 hover:bg-red-700 text-white'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
};

const Input: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  className?: string;
}> = ({ value, onChange, placeholder = '', type = 'text', className = '' }) => (
  <input
    type={type}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className={`px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
  />
);

// ============================
// COMPOSANTS TESLA
// ============================

const TeslaIcon: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12">
    <defs>
      <linearGradient id="teslaGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#3B82F6', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#8B5CF6', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    <path
      d="M50 10 L50 30 M30 30 L70 30 M40 40 L60 40 M35 50 L65 50 M40 60 L60 60 M45 70 L55 70 M48 80 L52 80"
      stroke="url(#teslaGradient)"
      strokeWidth="3"
      fill="none"
    />
    <circle cx="50" cy="50" r="45" stroke="url(#teslaGradient)" strokeWidth="2" fill="none" opacity="0.3" />
  </svg>
);

const TeslaClock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  const theosophicSum = (n: number): number => {
    return n.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
  };

  return (
    <div className="text-center">
      <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </div>
      <div className="text-sm text-gray-500 mt-2">
        Numérologie: {theosophicSum(hours)} - {theosophicSum(minutes)} - {theosophicSum(seconds)}
      </div>
    </div>
  );
};

const TeslaQuote: React.FC = () => {
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % TESLA_QUOTES.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="italic text-gray-600 text-sm text-center px-4">
      "{TESLA_QUOTES[quoteIndex]}"
    </div>
  );
};

// ============================
// MODULES FONCTIONNELS
// ============================

const FrequencyGenerator: React.FC = () => {
  const [selectedFrequency, setSelectedFrequency] = useState(528);
  const [isPlaying, setIsPlaying] = useState(false);
  const { start, stop } = useAudio(selectedFrequency);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-6">Générateur de Fréquences</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {FREQUENCIES.map((freq) => (
          <button
            key={freq.value}
            onClick={() => {
              if (isPlaying) stop();
              setSelectedFrequency(freq.value);
              setIsPlaying(false);
            }}
            className={`p-4 rounded-lg border-2 transition-all ${
              selectedFrequency === freq.value
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
            style={{ borderColor: selectedFrequency === freq.value ? freq.color : undefined }}
          >
            <div className="font-bold">{freq.name}</div>
            <div className="text-xs text-gray-600 mt-1">{freq.description}</div>
          </button>
        ))}
      </div>
      <div className="flex justify-center">
        <Button onClick={handleTogglePlay} variant="primary">
          {isPlaying ? '⏸ Pause' : '▶ Lecture'}
        </Button>
      </div>
    </Card>
  );
};

const PomodoroTimer: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(27 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsBreak(!isBreak);
      setTimeLeft(isBreak ? 27 * 60 : 9 * 60);
      setIsActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, isBreak]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-6">Minuteur Pomodoro Tesla</h2>
      <div className="text-center">
        <div className="text-6xl font-bold mb-4">
          {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
        </div>
        <div className="text-lg mb-4">{isBreak ? 'Pause (9 min)' : 'Focus (27 min)'}</div>
        <div className="flex gap-4 justify-center">
          <Button onClick={() => setIsActive(!isActive)}>
            {isActive ? 'Pause' : 'Démarrer'}
          </Button>
          <Button
            onClick={() => {
              setIsActive(false);
              setTimeLeft(isBreak ? 9 * 60 : 27 * 60);
            }}
            variant="secondary"
          >
            Réinitialiser
          </Button>
        </div>
      </div>
    </Card>
  );
};

const QuickNotes: React.FC = () => {
  const [notes, setNotes] = useLocalStorage<string>('quickNotes', '');

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-4">Notes Rapides</h2>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Écrivez vos notes ici..."
        className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </Card>
  );
};

// ============================
// COMPOSANT PRINCIPAL
// ============================

export default function LifeSyncUltra() {
  const [activeView, setActiveView] = useState('frequency');

  const views: { [key: string]: { name: string; icon: string; component: React.ReactNode } } = {
    frequency: { name: 'Fréquences', icon: '🎵', component: <FrequencyGenerator /> },
    pomodoro: { name: 'Pomodoro', icon: '⏱', component: <PomodoroTimer /> },
    notes: { name: 'Notes', icon: '📝', component: <QuickNotes /> }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <TeslaIcon />
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                LifeSync Ultra
              </h1>
              <p className="text-sm text-gray-600">Suite Créative pour Concepteurs</p>
            </div>
          </div>
          <TeslaClock />
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Navigation */}
        <div className="flex gap-4 mb-8">
          {Object.entries(views).map(([key, view]) => (
            <button
              key={key}
              onClick={() => setActiveView(key)}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeView === key
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="mr-2">{view.icon}</span>
              {view.name}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {views[activeView].component}
          <div className="mt-8">
            <TeslaQuote />
          </div>
        </div>
      </div>
    </div>
  );
}
