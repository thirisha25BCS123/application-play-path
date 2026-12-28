export interface GradientPreset {
  colors: readonly [string, string, ...string[]];
  start: { x: number; y: number };
  end: { x: number; y: number };
}

export type GradientName =
  | 'hero'
  | 'lavenderMint'
  | 'peachSky'
  | 'creamSoft'
  | 'mintCalm'
  | 'peachWarm'
  | 'skyGlow';

export const lightGradients: Record<GradientName, GradientPreset> = {
  hero: {
    colors: ['#B8A9E8', '#9BE0C8'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  lavenderMint: {
    colors: ['#E9E2FC', '#DCF5EC'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  peachSky: {
    colors: ['#FFE4D4', '#DCF0FD'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  creamSoft: {
    colors: ['#FFFDF9', '#FFF3E2'],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
  mintCalm: {
    colors: ['#D6F5EA', '#A8E6CF'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  peachWarm: {
    colors: ['#FFE5D6', '#FFC4A3'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  skyGlow: {
    colors: ['#E2F3FE', '#A6D8FA'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
};

export const darkGradients: Record<GradientName, GradientPreset> = {
  hero: {
    colors: ['#4C3D8C', '#245C4B'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  lavenderMint: {
    colors: ['#2F294D', '#1E3A33'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  peachSky: {
    colors: ['#3E2B24', '#1F3347'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  creamSoft: {
    colors: ['#262336', '#2E2940'],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
  mintCalm: {
    colors: ['#1D3C34', '#26584A'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  peachWarm: {
    colors: ['#3F2A22', '#5B3A2C'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  skyGlow: {
    colors: ['#1E3245', '#294B66'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
};
