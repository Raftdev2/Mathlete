import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathDisplayProps { latex: string; displayMode?: boolean; className?: string; error?: boolean; }

const MathDisplay: React.FC<MathDisplayProps> = ({ latex, displayMode = true, className = '', error = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (containerRef.current && latex) {
      try { katex.render(latex, containerRef.current, { displayMode, throwOnError: false, errorColor: '#EF4444', trust: true }); }
      catch { if (containerRef.current) containerRef.current.textContent = latex; }
    }
  }, [latex, displayMode]);
  if (!latex) return null;
  return <div ref={containerRef} className={`${className} ${error ? 'text-red-400' : ''}`} aria-label={`Math expression: ${latex}`} />;
};
export default MathDisplay;
