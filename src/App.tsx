import React, { useState, useCallback, useEffect } from 'react';
import StandardCalculator from './components/StandardCalculator';
import ComplexCalculator from './components/ComplexCalculator';
import CalculusEngine from './components/CalculusEngine';
import LinearAlgebra from './components/LinearAlgebra';
import Statistics from './components/Statistics';
import Graphing from './components/Graphing';
import { HistoryEntry, AngleUnit } from './utils/mathEngine';

type Mode = 'standard' | 'complex' | 'calculus' | 'linalg' | 'stats' | 'graphing';

const MODES: { id: Mode; label: string; icon: string }[] = [
  { id: 'standard', label: 'Standard', icon: '🔢' },
  { id: 'complex', label: 'Complex', icon: 'ℂ' },
  { id: 'calculus', label: 'Calculus', icon: '∫' },
  { id: 'linalg', label: 'Linear Algebra', icon: '▦' },
  { id: 'stats', label: 'Statistics', icon: '📊' },
  { id: 'graphing', label: 'Graphing', icon: '📈' },
];

const App: React.FC = () => {
  const [mode, setMode] = useState<Mode>('standard');
  const [angleUnit, setAngleUnit] = useState<AngleUnit>('rad');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light' | 'contrast'>('dark');

  const toggleAngleUnit = useCallback(() => {
    setAngleUnit(prev => {
      switch (prev) {
        case 'deg': return 'rad';
        case 'rad': return 'grad';
        case 'grad': return 'deg';
      }
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      switch (prev) {
        case 'dark': return 'light';
        case 'light': return 'contrast';
        case 'contrast': return 'dark';
      }
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    switch (theme) {
      case 'light':
        root.style.setProperty('--bg-primary', '#F1F5F9');
        root.style.setProperty('--bg-surface', '#E2E8F0');
        root.style.setProperty('--text-primary', '#0F172A');
        root.style.setProperty('--text-muted', '#475569');
        root.style.setProperty('--glass-bg', 'rgba(226, 232, 240, 0.8)');
        root.style.setProperty('--glass-border', 'rgba(99, 102, 241, 0.3)');
        break;
      case 'contrast':
        root.style.setProperty('--bg-primary', '#000000');
        root.style.setProperty('--bg-surface', '#1a1a1a');
        root.style.setProperty('--text-primary', '#FFFFFF');
        root.style.setProperty('--text-muted', '#CCCCCC');
        root.style.setProperty('--glass-bg', 'rgba(26, 26, 26, 0.95)');
        root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.3)');
        break;
      default:
        root.style.setProperty('--bg-primary', '#0F172A');
        root.style.setProperty('--bg-surface', '#1E293B');
        root.style.setProperty('--text-primary', '#F8FAFC');
        root.style.setProperty('--text-muted', '#94A3B8');
        root.style.setProperty('--glass-bg', 'rgba(30, 41, 59, 0.8)');
        root.style.setProperty('--glass-border', 'rgba(99, 102, 241, 0.2)');
    }
  }, [theme]);

  const clearHistory = () => setHistory([]);

  const insertFromHistory = (entry: HistoryEntry) => {
    setShowHistory(false);
  };

  const renderMode = () => {
    switch (mode) {
      case 'standard': return <StandardCalculator angleUnit={angleUnit} history={history} setHistory={setHistory} />;
      case 'complex': return <ComplexCalculator history={history} setHistory={setHistory} />;
      case 'calculus': return <CalculusEngine history={history} setHistory={setHistory} />;
      case 'linalg': return <LinearAlgebra history={history} setHistory={setHistory} />;
      case 'stats': return <Statistics history={history} setHistory={setHistory} />;
      case 'graphing': return <Graphing />;
      default: return null;
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      <header className="glass-card-sm mx-2 mt-2 px-4 py-2 flex items-center justify-between gap-4 z-50 flex-shrink-0">
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">∞</div>
          <h1 className="text-base font-bold hidden sm:block" style={{ color: 'var(--text-primary)' }}>OmniMath <span className="text-indigo-400">Studio</span></h1>
        </div>
        <nav className="flex gap-1 overflow-x-auto flex-1 justify-center" role="tablist" aria-label="Calculator modes">
          {MODES.map(m => (
            <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)} className={`mode-tab ${mode === m.id ? 'active' : ''}`}>
              <span className="mr-1">{m.icon}</span><span className="hidden md:inline">{m.label}</span>
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={toggleAngleUnit} className="calc-btn px-3 py-1.5 text-xs font-mono" aria-label={`Angle unit: ${angleUnit}`} title="Toggle angle unit">{angleUnit.toUpperCase()}</button>
          <button onClick={toggleTheme} className="calc-btn px-3 py-1.5 text-xs" aria-label={`Theme: ${theme}`} title="Toggle theme">{theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '⚡'}</button>
          <button onClick={() => setShowHistory(!showHistory)} className="calc-btn px-3 py-1.5 text-xs relative" aria-label="Toggle history">
            📜
            {history.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 rounded-full text-[10px] flex items-center justify-center">{history.length > 9 ? '9+' : history.length}</span>}
          </button>
        </div>
      </header>
      <div className="flex-1 flex overflow-hidden relative">
        <main className="flex-1 overflow-y-auto p-3" role="main"><div className="fade-in">{renderMode()}</div></main>
        {showHistory && (
          <aside className="w-72 glass-card m-2 p-3 overflow-y-auto flex-shrink-0 fade-in" role="complementary" aria-label="Calculation history">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>📜 History</h2>
              <div className="flex gap-1">
                <button onClick={clearHistory} className="text-xs text-red-400 hover:text-red-300 px-2 py-1" aria-label="Clear history">Clear</button>
                <button onClick={() => setShowHistory(false)} className="text-xs text-slate-400 hover:text-slate-300 px-2 py-1" aria-label="Close history">✕</button>
              </div>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-center py-8" style={{ color: 'var(--text-muted)' }}>No calculations yet. Start computing!</p>
            ) : (
              <div className="flex flex-col gap-1">
                {history.map(entry => (
                  <div key={entry.id} className="history-item" onClick={() => insertFromHistory(entry)} role="button" tabIndex={0} aria-label={`${entry.expression} equals ${entry.result}`}>
                    <div className="text-xs font-mono truncate" style={{ color: 'var(--text-muted)' }}>{entry.expression}</div>
                    <div className="text-sm font-mono text-emerald-400 truncate">= {entry.result}</div>
                    <div className="flex justify-between items-center mt-1"><span className="text-[10px] text-indigo-400">{entry.mode}</span><span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{entry.timestamp.toLocaleTimeString()}</span></div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        )}
      </div>
      <footer className="glass-card-sm mx-2 mb-2 px-4 py-1 flex items-center justify-between text-xs flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
        <span>Mode: {MODES.find(m => m.id === mode)?.label}</span><span>Angle: {angleUnit.toUpperCase()} | Precision: 64 digits</span><span>OmniMath Studio v1.0</span>
      </footer>
    </div>
  );
};

export default App;
