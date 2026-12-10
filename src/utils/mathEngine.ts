import { create, all, MathJsInstance } from 'mathjs';

const math: MathJsInstance = create(all, { number: 'BigNumber', precision: 64 });
export type AngleUnit = 'deg' | 'rad' | 'grad';
export interface HistoryEntry { id: string; expression: string; result: string; timestamp: Date; mode: string; }

export function toRadians(value: number, unit: AngleUnit): number {
  switch (unit) { case 'deg': return value * Math.PI / 180; case 'grad': return value * Math.PI / 200; default: return value; }
}
export function fromRadians(value: number, unit: AngleUnit): number {
  switch (unit) { case 'deg': return value * 180 / Math.PI; case 'grad': return value * 200 / Math.PI; default: return value; }
}
export function evaluateExpression(expression: string, angleUnit: AngleUnit = 'rad', scope: Record<string, any> = {}): { result: string; latex: string; error?: string } {
  try {
    let processedExpr = expression;
    if (angleUnit !== 'rad') {
      processedExpr = processedExpr.replace(/\bsin\(/g, `sin(${angleUnit === 'deg' ? 'pi/180' : 'pi/200'}*(`).replace(/\bcos\(/g, `cos(${angleUnit === 'deg' ? 'pi/180' : 'pi/200'}*(`).replace(/\btan\(/g, `tan(${angleUnit === 'deg' ? 'pi/180' : 'pi/200'}*(`);
    }
    const fullScope = { phi: (1 + Math.sqrt(5)) / 2, c: 299792458, h: 6.62607015e-34, N_A: 6.02214076e23, G: 6.67430e-11, k_B: 1.380649e-23, ...scope };
    const result = math.evaluate(processedExpr, fullScope);
    return { result: math.format(result, { precision: 14 }), latex: math.parse(processedExpr).toString() };
  } catch (e: any) { return { result: '', latex: '', error: e.message || 'Invalid expression' }; }
}
export function evaluateAndFormat(expression: string, angleUnit: AngleUnit = 'rad'): string {
  const { result, error } = evaluateExpression(expression, angleUnit); return error || result;
}
export function parseComplex(str: string): math.Complex { return math.complex(str); }
export function complexToPolar(z: math.Complex): { r: number; theta: number } { return { r: math.abs(z) as number, theta: math.arg(z) as number }; }
export function computeStatistics(data: number[]): Record<string, number> {
  const n = data.length; if (!n) return {};
  const sorted = [...data].sort((a, b) => a - b); const sum = data.reduce((a, b) => a + b, 0); const mean = sum / n;
  const variance = data.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / n; const sampleVariance = n > 1 ? data.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (n - 1) : 0;
  const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];
  const q1 = sorted[Math.floor(n * 0.25)], q3 = sorted[Math.floor(n * 0.75)];
  const freq: Record<number, number> = {}; data.forEach(v => { freq[v] = (freq[v] || 0) + 1; }); const maxFreq = Math.max(...Object.values(freq)); const modes = Object.keys(freq).filter(k => freq[Number(k)] === maxFreq).map(Number);
  return { n, min: sorted[0], max: sorted[n - 1], sum, mean, median, mode: modes.length === n ? NaN : modes[0], variance, sampleVariance, stdDev: Math.sqrt(variance), sampleStdDev: Math.sqrt(sampleVariance), q1, q3, iqr: q3 - q1, skewness: 0, kurtosis: 0, product: data.reduce((a, b) => a * b, 1) };
}
export function linearRegression(x: number[], y: number[]): { slope: number; intercept: number; r: number; r2: number } {
  const n = x.length, sumX = x.reduce((a, b) => a + b, 0), sumY = y.reduce((a, b) => a + b, 0), sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0), sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0), sumY2 = y.reduce((acc, yi) => acc + yi * yi, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX); const intercept = (sumY - slope * sumX) / n; const r = (n * sumXY - sumX * sumY) / Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY)); return { slope, intercept, r, r2: r * r };
}
export function normalPDF(x: number, mean: number = 0, std: number = 1): number { return Math.exp(-0.5 * Math.pow((x - mean) / std, 2)) / (std * Math.sqrt(2 * Math.PI)); }
export function normalCDF(x: number, mean: number = 0, std: number = 1): number { const z = (x - mean) / std; return 0.5 * (1 + erf(z / Math.sqrt(2))); }
function erf(x: number): number { const sign = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t + -1.453152027) * t + 1.421413741) * t + -0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); return sign * y; }
export function binomialPMF(k: number, n: number, p: number): number { return (math.combinations(n, k) as number) * Math.pow(p, k) * Math.pow(1 - p, n - k); }
export function binomialCDF(k: number, n: number, p: number): number { let sum = 0; for (let i = 0; i <= k; i++) sum += binomialPMF(i, n, p); return sum; }
export function poissonPMF(k: number, lambda: number): number { return Math.pow(lambda, k) * Math.exp(-lambda) / (math.factorial(k) as number); }
export function numericalDerivative(f: (x: number) => number, x: number, h: number = 1e-8): number { return (f(x + h) - f(x - h)) / (2 * h); }
export function numericalIntegrate(f: (x: number) => number, a: number, b: number, n: number = 1000): number { const h = (b - a) / n; let sum = f(a) + f(b); for (let i = 1; i < n; i++) sum += (i % 2 === 0 ? 2 : 4) * f(a + i * h); return h / 3 * sum; }
export function symbolicDerivative(expr: string, variable: string = 'x'): string { try { return math.derivative(math.parse(expr), variable).toString(); } catch { return 'Error: Cannot differentiate expression'; } }
export { math };
