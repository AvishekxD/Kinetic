'use client';

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  lazy,
  Suspense,
} from 'react';
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  type MotionStyle,
  type MotionValue,
} from 'framer-motion';
import { LiquidGlassSoundEngine } from './light-systems/sound-engine';
import { copyToClipboard } from './light-systems/clipboard';
import { normalizeHexColor } from './light-systems/color-utils';

import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Music,
  Check,
  AtSign,
  Maximize2,
  LayoutGrid,
  Columns,
  Code2,
  Scan,
  Eye,
  EyeOff,
  Plus,
  ChevronLeft,
  Copy,
  Sparkles,
  ArrowDown,
  ArrowUp,
  Sliders,
  Bell,
  Terminal,
  Layers,
  Command,
  Activity,
  ShieldCheck,
  FileCode2,
} from 'lucide-react';

// ============================================================================
// 1. TYPESCRIPT INTERFACES (NEXT.JS APP ROUTER SUB-PAGE MODULE)
// ============================================================================

export type AspectRatio = '4:5' | '9:16' | '1:1' | '16:9';
export type ColorFormat = 'HEX' | 'OKLCH';
export type CvdMode = 'normal' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';
export type ShowcasePhase = 'INTRO' | 'LIVE' | 'FINALE';
export type SpecimenTab = 'SPEC' | 'TOKENS' | 'TYPE';
export type TokenRole = 'canvas' | 'surface' | 'border' | 'ink' | 'accent';
export type CodeStack = 'NEXT_TSX' | 'REACT_JSX' | 'HTML_TW' | 'CSS_VARS';

export interface LightSystem {
  id: string;
  num: string;
  name: string;
  provenance: string;
  canvas: string;
  surface: string;
  border: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  contrast: string;
  oklch: Record<TokenRole, string>;
  specDomain: string;
  curveLabel: string;
  curvePath: string;
  curveEnd: { x: number; y: number; coord: string };
  faderStart: number;
  faderEnd: number;
  rows: [string, string, string][];
  ratios: [number, number, number, number, number];
  rootHz: number;
}

export interface LightSystemsSubPageProps {
  onBackToArchive?: () => void;
  initialAspect?: AspectRatio;
  initialHideHud?: boolean;
  routeSlug?: string;
}

// ============================================================================
// 2. MOTION CONSTANTS & 8 ARCHIVAL / MINERAL LIGHT SYSTEMS
// ============================================================================

const STUDIO_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
const SNAP_SPRING = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.8 };
const GLASS_SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 };
const TACTILE_SPRING = { type: 'spring' as const, stiffness: 520, damping: 36 };
const BUTTON_SPRING = { type: 'spring' as const, stiffness: 560, damping: 32, mass: 0.6 };
const INITIAL_LIGHT_POS = { x: 0.24, y: 0.16 };

const SYSTEMS: LightSystem[] = [
  {
    id: 'braun-dieter',
    num: '01',
    name: 'BRAUN DIETER',
    provenance: '1962 · Industrial Hardware',
    canvas: '#F4F3EE',
    surface: '#EAE8E1',
    border: '#D2CFC5',
    ink: '#1A1A18',
    muted: '#63625C',
    accent: '#D94E1F',
    accentInk: '#FFFDF9',
    contrast: '15.8:1 AAA',
    oklch: {
      canvas: 'oklch(0.96 0.006 95)',
      surface: 'oklch(0.93 0.008 90)',
      border: 'oklch(0.85 0.011 88)',
      ink: 'oklch(0.21 0.004 95)',
      accent: 'oklch(0.58 0.17 36)',
    },
    specDomain: 'TP 1 TRANSISTOR · 142×84MM · 440HZ CAL · MATTE ABS',
    curveLabel: 'HARMONIC RESPONSE · 440HZ',
    curvePath:
      'M 4 36 C 24 8, 42 8, 62 36 C 82 64, 100 64, 120 36 C 140 12, 158 12, 178 36 C 194 56, 206 56, 216 36',
    curveEnd: { x: 178, y: 36, coord: '440.0 HZ' },
    faderStart: 3,
    faderEnd: 8,
    rows: [
      ['MODEL', 'TP 1 Transistor', '1962'],
      ['CHASSIS', 'Matte ABS / Al', '142×84MM'],
      ['CALIBRATION', 'Oscillator Ref', '440 HZ'],
      ['FINISH', 'Bead-Blasted', 'ISO-M'],
    ],
    ratios: [60, 22, 10, 5, 3],
    rootHz: 246.94,
  },
  {
    id: 'swiss-paper',
    num: '02',
    name: 'SWISS PAPER',
    provenance: '1958 · Editorial Grid',
    canvas: '#F7F7F5',
    surface: '#EFEFED',
    border: '#D5D5D0',
    ink: '#141413',
    muted: '#5F5F5B',
    accent: '#C8281E',
    accentInk: '#FFFFFF',
    contrast: '17.2:1 AAA',
    oklch: {
      canvas: 'oklch(0.97 0.002 106)',
      surface: 'oklch(0.95 0.003 106)',
      border: 'oklch(0.87 0.005 106)',
      ink: 'oklch(0.18 0.002 106)',
      accent: 'oklch(0.52 0.19 26)',
    },
    specDomain: 'NEUE GRAFIK · 12-COL GRID · 180GSM RAG · 1:1.414 DIN',
    curveLabel: 'GOLDEN PROPORTION · 1:1.414',
    curvePath:
      'M 8 62 L 8 10 L 96 10 C 148 10, 180 28, 180 56 C 180 62, 162 64, 148 56 C 138 50, 138 36, 152 34 L 212 34',
    curveEnd: { x: 152, y: 34, coord: '1:1.414' },
    faderStart: 2,
    faderEnd: 7,
    rows: [
      ['PUBLICATION', 'Neue Grafik', '1958'],
      ['GRID', 'Modular System', '12-COL'],
      ['STOCK', 'Cold Cotton Rag', '180 GSM'],
      ['PROPORTION', 'DIN Format', '1:1.414'],
    ],
    ratios: [62, 20, 10, 5, 3],
    rootHz: 261.63,
  },
  {
    id: 'kyoto-washi',
    num: '03',
    name: 'KYOTO WASHI',
    provenance: '1974 · Tactile Print',
    canvas: '#F5F1E8',
    surface: '#ECE6D9',
    border: '#D6CEBD',
    ink: '#1F1D1A',
    muted: '#6B6559',
    accent: '#24426B',
    accentInk: '#FAF8F4',
    contrast: '14.6:1 AAA',
    oklch: {
      canvas: 'oklch(0.95 0.014 85)',
      surface: 'oklch(0.92 0.018 84)',
      border: 'oklch(0.85 0.022 84)',
      ink: 'oklch(0.23 0.007 75)',
      accent: 'oklch(0.38 0.08 255)',
    },
    specDomain: 'KOZO FIBER · 92GSM UNCOATED · PH 7.2 NEUTRAL · DECKLE',
    curveLabel: 'TENSILE FIBER WAVE · KOZO',
    curvePath: 'M 6 48 Q 32 18, 58 44 T 110 38 T 162 24 T 214 32',
    curveEnd: { x: 162, y: 24, coord: '92 GSM' },
    faderStart: 4,
    faderEnd: 9,
    rows: [
      ['FIBER', 'Unbleached Kozo', '100%'],
      ['WEIGHT', 'Uncoated Sheet', '92 GSM'],
      ['ACIDITY', 'Archival Neutral', 'PH 7.2'],
      ['EDGE', 'Hand-Screened', 'DECKLE'],
    ],
    ratios: [58, 24, 10, 5, 3],
    rootHz: 293.66,
  },
  {
    id: 'archival-forest',
    num: '04',
    name: 'ARCHIVAL FOREST',
    provenance: '1968 · Cartography',
    canvas: '#F2F1EC',
    surface: '#E7E6DF',
    border: '#CECDC2',
    ink: '#171C19',
    muted: '#57615B',
    accent: '#1F5C42',
    accentInk: '#F6FAF7',
    contrast: '15.9:1 AAA',
    oklch: {
      canvas: 'oklch(0.95 0.007 100)',
      surface: 'oklch(0.92 0.009 100)',
      border: 'oklch(0.84 0.012 100)',
      ink: 'oklch(0.22 0.010 155)',
      accent: 'oklch(0.43 0.09 156)',
    },
    specDomain: 'ORDNANCE MAP · 1:25000 SCALE · CONTOUR 5M · LINEN BACK',
    curveLabel: 'TOPOGRAPHIC CONTOUR · 5M',
    curvePath:
      'M 6 58 C 40 56, 54 14, 92 16 C 126 18, 134 50, 168 44 C 190 40, 200 22, 214 18',
    curveEnd: { x: 168, y: 44, coord: '1:25000' },
    faderStart: 2,
    faderEnd: 6,
    rows: [
      ['SERIES', 'Ordnance Survey', '1968'],
      ['SCALE', 'Metric Quad', '1:25000'],
      ['INTERVAL', 'Elevation Line', '5.0 M'],
      ['MOUNTING', 'Folded Cloth', 'LINEN'],
    ],
    ratios: [60, 22, 10, 5, 3],
    rootHz: 329.63,
  },
  {
    id: 'milan-travertine',
    num: '05',
    name: 'MILAN TRAVERTINE',
    provenance: '1971 · Architecture',
    canvas: '#F4EFEA',
    surface: '#EAE3DB',
    border: '#D5C9BC',
    ink: '#211B17',
    muted: '#6E6259',
    accent: '#A64B2A',
    accentInk: '#FDFBF8',
    contrast: '14.9:1 AAA',
    oklch: {
      canvas: 'oklch(0.95 0.010 60)',
      surface: 'oklch(0.91 0.013 58)',
      border: 'oklch(0.84 0.018 58)',
      ink: 'oklch(0.23 0.012 48)',
      accent: 'oklch(0.49 0.12 38)',
    },
    specDomain: 'TRAVERTINO · HONED MATTE · 22MM SLAB · DRY JOINT',
    curveLabel: 'CATENARY ARCH · 22MM SLAB',
    curvePath: 'M 10 60 Q 110 -8, 210 60',
    curveEnd: { x: 110, y: 26, coord: '22.0 MM' },
    faderStart: 5,
    faderEnd: 9,
    rows: [
      ['MATERIAL', 'Roman Travertino', 'QUARRY'],
      ['SURFACE', 'Honed Limestone', 'MATTE'],
      ['THICKNESS', 'Cut Panel', '22 MM'],
      ['DETAIL', 'Shadow Reveal', 'DRY JOINT'],
    ],
    ratios: [59, 23, 10, 5, 3],
    rootHz: 349.23,
  },
  {
    id: 'copenhagen-chalk',
    num: '06',
    name: 'COPENHAGEN CHALK',
    provenance: '1982 · Ceramic Studio',
    canvas: '#F3F5F6',
    surface: '#E8ECEF',
    border: '#CDD5DC',
    ink: '#161B22',
    muted: '#5A6673',
    accent: '#1B5299',
    accentInk: '#F7FAFD',
    contrast: '16.4:1 AAA',
    oklch: {
      canvas: 'oklch(0.96 0.005 225)',
      surface: 'oklch(0.93 0.008 225)',
      border: 'oklch(0.86 0.013 230)',
      ink: 'oklch(0.22 0.014 250)',
      accent: 'oklch(0.44 0.13 256)',
    },
    specDomain: 'PORCELAIN · 1280C KILN · SATIN GLAZE · 0.4% SHRINK',
    curveLabel: 'KILN THERMAL RAMP · 1280C',
    curvePath: 'M 8 60 L 58 46 L 122 14 L 166 14 L 212 52',
    curveEnd: { x: 166, y: 14, coord: '1280 °C' },
    faderStart: 3,
    faderEnd: 10,
    rows: [
      ['BODY', 'Nordic Porcelain', '1982'],
      ['FIRING', 'Reduction Kiln', '1280 °C'],
      ['COATING', 'Cobalt Oxide', 'SATIN'],
      ['VARIANCE', 'Thermal Shrink', '0.4%'],
    ],
    ratios: [60, 22, 10, 5, 3],
    rootHz: 392.0,
  },
  {
    id: 'paris-vellum',
    num: '07',
    name: 'PARIS VELLUM',
    provenance: '1966 · Monographic Press',
    canvas: '#F6F2EE',
    surface: '#EDE6DF',
    border: '#D8CEC5',
    ink: '#1E181A',
    muted: '#6B5F63',
    accent: '#8C2338',
    accentInk: '#FFFDFB',
    contrast: '15.5:1 AAA',
    oklch: {
      canvas: 'oklch(0.96 0.008 65)',
      surface: 'oklch(0.92 0.012 62)',
      border: 'oklch(0.85 0.016 58)',
      ink: 'oklch(0.22 0.010 350)',
      accent: 'oklch(0.41 0.13 12)',
    },
    specDomain: 'COTTON VELLUM · LETTERPRESS · 14PT GARAMOND · SEWN',
    curveLabel: 'OPTICAL BASELINE · 14PT',
    curvePath: 'M 8 54 C 48 54, 62 18, 108 18 C 154 18, 168 50, 212 50',
    curveEnd: { x: 108, y: 18, coord: '14.0 PT' },
    faderStart: 2,
    faderEnd: 7,
    rows: [
      ['STOCK', 'Cotton Vellum', '1966'],
      ['IMPRESSION', 'Platen Press', 'LETTERPRESS'],
      ['TYPEFACE', 'Garamond Lead', '14 PT'],
      ['BINDING', 'Smyth-Thread', 'SEWN'],
    ],
    ratios: [61, 21, 10, 5, 3],
    rootHz: 329.63,
  },
  {
    id: 'monolith-paper',
    num: '08',
    name: 'MONOLITH PAPER',
    provenance: '2026 · Precision Tool',
    canvas: '#F6F6F4',
    surface: '#ECECE8',
    border: '#D4D4CD',
    ink: '#121211',
    muted: '#5C5C56',
    accent: '#9A6B16',
    accentInk: '#FFFDF8',
    contrast: '17.6:1 AAA',
    oklch: {
      canvas: 'oklch(0.97 0.003 100)',
      surface: 'oklch(0.94 0.005 100)',
      border: 'oklch(0.87 0.008 100)',
      ink: 'oklch(0.18 0.003 100)',
      accent: 'oklch(0.55 0.12 80)',
    },
    specDomain: 'ANODIZED AL · 0.02MM TOL · BRASS DIAL · ZERO GLARE',
    curveLabel: 'STEP CALIBRATION · 0.02MM',
    curvePath:
      'M 8 56 L 44 56 L 44 42 L 94 42 L 94 26 L 154 26 L 154 14 L 212 14',
    curveEnd: { x: 154, y: 14, coord: '0.02 MM' },
    faderStart: 1,
    faderEnd: 8,
    rows: [
      ['HOUSING', 'Anodized Al', '2026'],
      ['TOLERANCE', 'CNC Machined', '0.02 MM'],
      ['CONTROL', 'Knurled Dial', 'BRASS'],
      ['OPTICS', 'Matte Diffuser', 'ZERO GLARE'],
    ],
    ratios: [60, 22, 10, 5, 3],
    rootHz: 261.63,
  },
];

const BASE_INTRO_MS = 2800;
const BASE_SYSTEM_MS = 3900;
const FINALE_MS = 6400;

const ASPECT_MAP: Record<AspectRatio, { width: number; height: number }> = {
  '4:5': { width: 468, height: 585 },
  '9:16': { width: 396, height: 704 },
  '1:1': { width: 528, height: 528 },
  '16:9': { width: 736, height: 414 },
};

const TABS: SpecimenTab[] = ['SPEC', 'TOKENS', 'TYPE'];

const CVD_MODES: { id: CvdMode; label: string; short: string }[] = [
  { id: 'normal', label: 'Normal', short: 'RGB' },
  { id: 'deuteranopia', label: 'Deuteranopia', short: 'Deutan' },
  { id: 'tritanopia', label: 'Tritanopia', short: 'Tritan' },
  { id: 'achromatopsia', label: 'Achromatopsia', short: 'Mono' },
];

// ============================================================================
// 3. COLOR SCIENCE & MULTI-STACK CODE GENERATORS (ACETERNITY-STYLE STACKS)
// ============================================================================

function parseHexRgb(hex: string) {
  const clean = String(hex || '').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16) || 0;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(
    a.r * (1 - w) + b.r * w,
    a.g * (1 - w) + b.g * w,
    a.b * (1 - w) + b.b * w
  );
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = parseHexRgb(hex);
  const lin = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function computeWcagRatio(fgHex: string, bgHex: string): string {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'A';
  return `${ratio.toFixed(1)}:1 ${grade}`;
}

function computeApcaLc(textHex: string, bgHex: string): number {
  const toY = (hex: string) => {
    const { r, g, b } = parseHexRgb(hex);
    return (
      0.2126729 * Math.pow(r / 255, 2.4) +
      0.7151522 * Math.pow(g / 255, 2.4) +
      0.072175 * Math.pow(b / 255, 2.4)
    );
  };
  let Ytxt = toY(textHex);
  let Ybg = toY(bgHex);
  if (Ytxt < 0.022) Ytxt += Math.pow(0.022 - Ytxt, 1.414);
  if (Ybg < 0.022) Ybg += Math.pow(0.022 - Ybg, 1.414);
  if (Math.abs(Ybg - Ytxt) < 0.0005) return 0;

  if (Ybg > Ytxt) {
    const sapc = (Math.pow(Ybg, 0.56) - Math.pow(Ytxt, 0.57)) * 1.14;
    return sapc < 0.1 ? 0 : Math.round((sapc - 0.027) * 100);
  } else {
    const sapc = (Math.pow(Ybg, 0.65) - Math.pow(Ytxt, 0.62)) * 1.14;
    return sapc > -0.1 ? 0 : Math.round(Math.abs(sapc + 0.027) * 100);
  }
}

function hexToOklchString(hex: string): string {
  const { r, g, b } = parseHexRgb(hex);
  const toLin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lr = toLin(r);
  const lg = toLin(g);
  const lb = toLin(b);

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bVal = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.sqrt(a * a + bVal * bVal);
  let H = (Math.atan2(bVal, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return `oklch(${Math.max(0, L).toFixed(2)} ${C.toFixed(3)} ${Math.round(H)})`;
}

function buildCustomSystem(rawHex: string): LightSystem {
  const accent = normalizeHexColor(rawHex) ?? '#2563EB';
  const canvas = mixHex('#F6F6F3', accent, 0.045);
  const surface = mixHex('#ECECE7', accent, 0.075);
  const border = mixHex('#D4D3CC', accent, 0.14);
  const ink = mixHex('#151514', accent, 0.08);
  const muted = mixHex('#5F5F5A', accent, 0.12);
  const accentInk = relativeLuminance(accent) > 0.42 ? '#141413' : '#FFFFFF';
  const contrast = computeWcagRatio(ink, canvas);

  return {
    id: 'custom-studio',
    num: '09',
    name: 'CUSTOM STUDIO',
    provenance: '2026 · Live Synthesis',
    canvas,
    surface,
    border,
    ink,
    muted,
    accent,
    accentInk,
    contrast,
    oklch: {
      canvas: hexToOklchString(canvas),
      surface: hexToOklchString(surface),
      border: hexToOklchString(border),
      ink: hexToOklchString(ink),
      accent: hexToOklchString(accent),
    },
    specDomain: `SYNTHESIZED DAYLIGHT · ${accent} · AUTO-CALIBRATED`,
    curveLabel: `SPECTRAL HARMONIC · ${accent}`,
    curvePath:
      'M 8 52 C 36 16, 68 16, 98 44 C 128 66, 156 14, 186 22 L 212 18',
    curveEnd: { x: 186, y: 22, coord: accent },
    faderStart: 3,
    faderEnd: 8,
    rows: [
      ['SOURCE', 'Custom Pigment', accent],
      ['CANVAS', '4.5% Tint Paper', canvas],
      ['SURFACE', '7.5% Frosted', surface],
      ['CONTRAST', 'Perceptual Pair', contrast],
    ],
    ratios: [60, 22, 10, 5, 3],
    rootHz: 329.63,
  };
}

function buildMultiStackCode(
  s: LightSystem,
  stack: CodeStack,
  colorFormat: ColorFormat
): string {
  const ok = colorFormat === 'OKLCH';
  const cVal = ok ? s.oklch.canvas : s.canvas;
  const sVal = ok ? s.oklch.surface : s.surface;
  const bVal = ok ? s.oklch.border : s.border;
  const iVal = ok ? s.oklch.ink : s.ink;
  const aVal = ok ? s.oklch.accent : s.accent;

  if (stack === 'NEXT_TSX') {
    return `'use client';

import React from 'react';
import { motion } from 'framer-motion';

export const ${s.id.replace(/-/g, '_').toUpperCase()}_THEME = {
  canvas: '${cVal}',
  surface: '${sVal}',
  border: '${bVal}',
  ink: '${iVal}',
  muted: '${s.muted}',
  accent: '${aVal}',
  accentInk: '${s.accentInk}',
} as const;

export function LiquidGlassSurface({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.86) 0%, ${hexToRgba(s.surface, 0.54)} 100%)',
        backdropFilter: 'blur(22px) saturate(165%)',
        borderTop: '1px solid rgba(255,255,255,0.95)',
        borderLeft: '1px solid rgba(255,255,255,0.90)',
        borderBottom: '1px solid ${hexToRgba(s.ink, 0.12)}',
        borderRight: '1px solid ${hexToRgba(s.ink, 0.10)}',
        color: '${s.ink}',
      }}
      className="rounded-2xl p-5 shadow-[0_14px_34px_-8px_rgba(20,20,19,0.11)]"
    >
      {children}
    </motion.div>
  );
}`;
  }

  if (stack === 'REACT_JSX') {
    return `import React from 'react';
import { motion } from 'framer-motion';

export function LiquidGlassCard({ title, metric, badge }) {
  return (
    <motion.article
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.985 }}
      style={{
        backgroundColor: '${cVal}',
        borderColor: '${bVal}',
        color: '${iVal}',
      }}
      className="rounded-2xl border p-5 backdrop-blur-xl shadow-sm"
    >
      <div className="flex items-center justify-between text-xs font-mono">
        <span style={{ color: '${s.muted}' }}>{title}</span>
        <span
          style={{ backgroundColor: '${aVal}', color: '${s.accentInk}' }}
          className="px-2 py-0.5 rounded-full font-bold"
        >
          {badge}
        </span>
      </div>
      <div className="mt-3 text-3xl font-black tracking-tight">{metric}</div>
    </motion.article>
  );
}`;
  }

  if (stack === 'HTML_TW') {
    return `<!-- ${s.num} ${s.name} · Pure HTML + Tailwind CSS v4 -->
<section class="min-h-screen bg-[${s.canvas}] text-[${s.ink}] p-8">
  <div
    class="max-w-md rounded-2xl border border-[${s.border}] bg-white/75 backdrop-blur-xl p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_34px_-8px_rgba(20,20,19,0.1)]"
  >
    <span class="font-mono text-xs uppercase tracking-widest text-[${s.muted}]">
      ${s.provenance}
    </span>
    <h2 class="mt-1 text-2xl font-black tracking-tight">${s.name}</h2>
    <button
      class="mt-4 rounded-lg bg-[${s.accent}] px-4 py-2 font-mono text-xs font-bold text-[${s.accentInk}] transition-transform active:scale-95"
    >
      SPECIFY SYSTEM
    </button>
  </div>
</section>`;
  }

  return `:root {
  /* ${s.num} ${s.name} — ${s.provenance} */
  --canvas: ${cVal};
  --surface: ${sVal};
  --border: ${bVal};
  --ink: ${iVal};
  --ink-muted: ${s.muted};
  --accent: ${aVal};
  --accent-ink: ${s.accentInk};

  /* 2026 Daylight Liquid Glass Optical Recipe */
  --glass-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.86), ${hexToRgba(s.surface, 0.54)});
  --glass-blur: blur(22px) saturate(165%);
  --glass-rim-light: rgba(255, 255, 255, 0.94);
  --glass-rim-shadow: ${hexToRgba(s.ink, 0.12)};
}`;
}

function buildSystemPrompt(s: LightSystem): string {
  const inkLc = computeApcaLc(s.ink, s.canvas);
  return `Create a polished, production-ready interface inspired by "${s.name}" (${s.provenance}). Treat the reference as a visual system, not a literal product replica.

DESIGN TOKENS
- Canvas (60%): ${s.canvas} / ${s.oklch.canvas}
- Surface (22%): ${s.surface} / ${s.oklch.surface}; use restrained 22px backdrop blur and 165% saturation only on elevated surfaces
- Borders and glass rims (10%): ${s.border} / ${s.oklch.border}; use subtle hairlines and directional highlights, not heavy outlines
- Primary ink: ${s.ink} / ${s.oklch.ink}; contrast reference ${s.contrast}, APCA Lc ${inkLc}
- Muted ink: ${s.muted}; reserve for secondary information and verify readable contrast
- Accent (5%): ${s.accent} / ${s.oklch.accent}; use ${s.accentInk} for accent-filled controls
- Keep the stated proportions as a visual guide; do not force every token into every component.

VISUAL DIRECTION
- Use Swiss neo-grotesque headings with tight tracking (-0.035em) and tabular monospace telemetry labels.
- Use this system detail as supporting content where appropriate: ${s.specDomain}.
- Establish a clear hierarchy, generous spacing, crisp alignment, and a restrained daylight palette.
- Make the result unmistakably a liquid-glass UI: translucent, layered surfaces over a softly lit background, with restrained blur, a fine rim, and subtle inset highlights. Keep all text crisp and readable.
- Avoid decorative gradients, excessive glow, low-contrast text, and unnecessary glass effects.

IMPLEMENTATION REQUIREMENTS
- Build a responsive interface that works at narrow mobile and wide desktop widths.
- Use semantic HTML, keyboard-operable controls, visible focus states, and accessible names. Respect reduced-motion preferences.
- Keep text and controls legible; never rely on color alone to communicate state.
- Use the supplied tokens consistently. Do not invent extra brand colors or replace the specified palette.
- Define reusable color and glass-surface tokens. Each glass surface should combine a translucent surface color, backdrop blur with a solid-color fallback, a subtle border/rim, a restrained shadow, and an inset highlight.
- Keep the implementation focused and reusable. Use realistic sample content rather than TODOs, lorem ipsum, or empty placeholders.

DELIVERABLE
Return a complete, ready-to-run glass UI starter template—not just a description, wireframe, or list of tokens. Include:
- A compact navigation/header and a clear hero with a primary action.
- A set of reusable glass cards that demonstrate hierarchy and varied elevation.
- At least one useful control or information panel, plus clear hover, focus, and active states.
- Responsive styling for mobile and desktop, including a graceful no-backdrop-filter fallback.

Use the framework and language requested by the user. If none is specified, provide one self-contained HTML file with embedded CSS and only the JavaScript needed for working interactions. Put the complete code first, then briefly explain how to run it and note any assumptions.`;
}

// ============================================================================
// 4. 2026 PHYSICAL OPTICAL LIQUID GLASS PRIMITIVES & TACTILE BUTTON
// ============================================================================

function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = parseHexRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getLightAngleDeg(lightPos: { x: number; y: number }): number {
  return (
    (Math.atan2(0.5 - lightPos.y, 0.5 - lightPos.x) * 180) / Math.PI + 90
  );
}

function getLiquidGlassStyle(
  system: LightSystem,
  {
    elevated = false,
    recessed = false,
    lightPos = { x: 0.25, y: 0.18 },
  }: {
    elevated?: boolean;
    recessed?: boolean;
    lightPos?: { x: number; y: number };
  } = {}
): React.CSSProperties {
  const angleDeg = Math.round(getLightAngleDeg(lightPos));
  const topHighlight = Math.max(0.76, Math.min(0.98, 0.96 - lightPos.y * 0.22));
  const leftHighlight = Math.max(0.74, Math.min(0.96, 0.94 - lightPos.x * 0.22));

  if (recessed) {
    return {
      background: `linear-gradient(var(--light-angle, ${angleDeg}deg), ${hexToRgba(
        system.surface,
        0.74
      )} 0%, ${hexToRgba(system.canvas, 0.52)} 100%)`,
      backdropFilter: 'blur(12px) saturate(140%)',
      WebkitBackdropFilter: 'blur(12px) saturate(140%)',
      borderTop: `1px solid ${hexToRgba(system.ink, 0.14)}`,
      borderLeft: `1px solid ${hexToRgba(system.ink, 0.11)}`,
      borderBottom: '1px solid rgba(255, 255, 255, 0.85)',
      borderRight: '1px solid rgba(255, 255, 255, 0.72)',
      boxShadow:
        'inset 0 1px 2px rgba(0, 0, 0, 0.045), inset 0 -1px 0 rgba(255, 255, 255, 0.75)',
    };
  }

  return {
    background: elevated
    ? `linear-gradient(var(--light-angle, ${angleDeg}deg), rgba(255, 255, 255, 0.86) 0%, ${hexToRgba(
          system.surface,
          0.54
        )} 100%)`
    : `linear-gradient(var(--light-angle, ${angleDeg}deg), rgba(255, 255, 255, 0.74) 0%, ${hexToRgba(
          system.surface,
          0.42
        )} 100%)`,
    backdropFilter: 'blur(22px) saturate(165%)',
    WebkitBackdropFilter: 'blur(22px) saturate(165%)',
    borderTop: `1px solid rgba(255, 255, 255, var(--light-top-highlight, ${topHighlight.toFixed(
      2
    )}))`,
    borderLeft: `1px solid rgba(255, 255, 255, var(--light-left-highlight, ${leftHighlight.toFixed(
      2
    )}))`,
    borderBottom: `1px solid ${hexToRgba(system.ink, 0.12)}`,
    borderRight: `1px solid ${hexToRgba(system.ink, 0.1)}`,
    boxShadow: elevated
      ? `inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 14px 34px -8px ${hexToRgba(
          system.ink,
          0.11
        )}, 0 2px 6px rgba(0, 0, 0, 0.035)`
      : `inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 8px 24px -6px ${hexToRgba(
          system.ink,
          0.075
        )}, 0 1px 3px rgba(0, 0, 0, 0.025)`,
  };
}

function OpticalSpecularRim({
  accent,
  lightPos = { x: 0.25, y: 0.18 },
}: {
  accent: string;
  lightPos?: { x: number; y: number };
}) {
  const lx = Math.round(lightPos.x * 100);
  const ly = Math.round(lightPos.y * 100);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden z-20"
    >
      <div
        style={{
          background: `radial-gradient(circle at var(--light-x, ${lx}%) 0%, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.3) 55%, transparent 100%)`,
        }}
        className="absolute top-0 left-0 right-0 h-[1.5px]"
      />
      <div
        style={{
          background: `radial-gradient(circle at 0% var(--light-y, ${ly}%), rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.22) 60%, transparent 100%)`,
        }}
        className="absolute top-0 left-0 bottom-0 w-[1.5px]"
      />
      <div
        style={{
          background: `radial-gradient(circle at var(--light-x, ${lx}%) var(--light-y, ${ly}%), ${hexToRgba(
            accent,
            0.13
          )}, rgba(255,255,255,0.22) 32%, transparent 64%)`,
        }}
        className="absolute inset-0"
      />
    </div>
  );
}

function GlassCausticSweep({
  triggerKey,
  delay = 0,
  skewDeg = -18,
}: {
  triggerKey: string;
  delay?: number;
  skewDeg?: number;
}) {
  return (
    <motion.div
      key={triggerKey}
      aria-hidden="true"
      initial={{ x: '-135%', opacity: 0 }}
      animate={{ x: '235%', opacity: [0, 0.85, 0] }}
      transition={{ duration: 0.78, delay, ease: STUDIO_EASE }}
      style={{
        transform: `skewX(${skewDeg}deg)`,
        background:
          'linear-gradient(108deg, transparent 22%, rgba(255, 255, 255, 0.74) 48%, rgba(255, 255, 255, 0.2) 56%, transparent 78%)',
      }}
      className="pointer-events-none absolute inset-y-0 w-[55%] z-20"
    />
  );
}

function LiquidGlassCard({
  system,
  elevated = false,
  recessed = false,
  lightPos,
  sweepKey,
  sweepDelay = 0,
  skewDeg = -18,
  className = '',
  style = {},
  children,
  ...rest
}: {
  system: LightSystem;
  elevated?: boolean;
  recessed?: boolean;
  lightPos?: { x: number; y: number };
  sweepKey?: string;
  sweepDelay?: number;
  skewDeg?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
} & Omit<
  React.ComponentPropsWithoutRef<typeof motion.div>,
  'children' | 'className' | 'style'
>) {
  const glassStyle = getLiquidGlassStyle(system, {
    elevated,
    recessed,
    lightPos,
  });

  return (
    <motion.div
      style={{ ...glassStyle, ...style }}
      className={`relative overflow-hidden ${className}`}
      {...rest}
    >
      {!recessed && (
        <OpticalSpecularRim accent={system.accent} lightPos={lightPos} />
      )}
      {sweepKey !== undefined && (
        <GlassCausticSweep
          triggerKey={sweepKey}
          delay={sweepDelay}
          skewDeg={skewDeg}
        />
      )}
      {children}
    </motion.div>
  );
}

// Tactile Spring Micro-Interaction Button with Specular Hover Sheen
function TactileButton({
  children,
  className = '',
  style = {},
  onClick,
  title,
  type = 'button',
  ...rest
}: Omit<React.ComponentPropsWithoutRef<typeof motion.button>, 'children'> & {
  children?: React.ReactNode;
}) {
  return (
    <motion.button
      type={type}
      title={title}
      onClick={onClick}
      whileHover={{ y: -1, scale: 1.02 }}
      whileTap={{ y: 1, scale: 0.96 }}
      transition={BUTTON_SPRING}
      style={style}
      className={`relative overflow-hidden group ${className}`}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-out bg-gradient-to-r from-transparent via-white/35 to-transparent"
      />
      {children}
    </motion.button>
  );
}

function BackdropRefractionArchitecture({ system }: { system: LightSystem }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div
        style={{
          backgroundImage: `linear-gradient(to right, ${hexToRgba(
            system.ink,
            0.055
          )} 1px, transparent 1px), linear-gradient(to bottom, ${hexToRgba(
            system.ink,
            0.055
          )} 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
        }}
        className="absolute inset-0"
      />
      <svg
        viewBox="0 0 468 585"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <circle
          cx="116"
          cy="192"
          r="94"
          fill="none"
          stroke={hexToRgba(system.accent, 0.24)}
          strokeWidth="1.5"
        />
        <circle
          cx="352"
          cy="386"
          r="122"
          fill={hexToRgba(system.accent, 0.08)}
          stroke={hexToRgba(system.ink, 0.12)}
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <line
          x1="36"
          y1="84"
          x2="432"
          y2="496"
          stroke={hexToRgba(system.ink, 0.09)}
          strokeWidth="1"
        />
        <text
          x="32"
          y="336"
          fill={hexToRgba(system.ink, 0.065)}
          fontSize="126"
          fontWeight="900"
          letterSpacing="-6"
          fontFamily="Inter, sans-serif"
        >
          {system.num}
        </text>
      </svg>
    </div>
  );
}

// ============================================================================
// 5. SPATIAL STEREO WEB AUDIO FOLEY ENGINE
// ============================================================================


// ============================================================================
// 6. KINETIC TYPOGRAPHY: PER-DIGIT ODOMETER & SLOT-ROLL MONO CODES
// ============================================================================

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function RollingIndex({ value }: { value: string }) {
  const digits = String(value)
    .padStart(2, '0')
    .split('')
    .map((d) => parseInt(d, 10));

  return (
    <span className="inline-flex items-center font-mono text-[13px] font-bold tracking-tight tabular-nums">
      {digits.map((d, idx) => (
        <span
          key={idx}
          className="relative h-[16px] w-[8.5px] overflow-hidden inline-block"
        >
          <motion.span
            animate={{ y: -d * 16 }}
            transition={SNAP_SPRING}
            className="flex flex-col"
          >
            {DIGITS.map((n) => (
              <span
                key={n}
                className="h-[16px] flex items-center justify-center leading-none"
              >
                {n}
              </span>
            ))}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

function SlotRollText({
  text,
  triggerKey,
}: {
  text: string;
  triggerKey: string;
}) {
  return (
    <span className="inline-block overflow-hidden align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={`${triggerKey}-${text}`}
          initial={{ y: 11, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -11, opacity: 0 }}
          transition={{ duration: 0.18, ease: STUDIO_EASE }}
          className="inline-block tabular-nums"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// ============================================================================
// 7. PHASE A: ARCHIVAL SWATCH FAN & OPTICAL SHUTTER INTRO
// ============================================================================

function ArchivalSwatchFanIntro({
  systems,
  progress,
  compact,
  lightPos,
}: {
  systems: LightSystem[];
  progress: number;
  compact: boolean;
  lightPos: { x: number; y: number };
}) {
  const waveActive = progress >= 0.28;
  const shutterExpand = progress >= 0.76;
  const totalCount = systems.length;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      className="relative z-10 w-full h-full bg-[#F4F3EE] overflow-hidden select-none"
    >
      <div className="w-full h-full flex">
        {systems.map((sys, i) => {
          const isFirst = i === 0;
          return (
            <motion.div
              key={sys.id}
              initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
              animate={{
                clipPath: 'inset(0% 0% 0% 0%)',
                y: waveActive && !shutterExpand ? [0, -14, 0] : 0,
                flexGrow: shutterExpand ? (isFirst ? 18 : 0.001) : 1,
              }}
              transition={{
                clipPath: { duration: 0.42, delay: i * 0.045, ease: STUDIO_EASE },
                y: { duration: 0.44, delay: i * 0.045, ease: STUDIO_EASE },
                flexGrow: { duration: 0.46, ease: STUDIO_EASE },
              }}
              style={{
                backgroundColor: sys.canvas,
                borderRightColor: i < totalCount - 1 ? sys.border : 'transparent',
                flexBasis: 0,
              }}
              className="relative h-full border-r flex flex-col justify-between items-center pt-4 overflow-hidden"
            >
              <motion.div
                animate={{ opacity: shutterExpand ? 0 : 1 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col items-center gap-1.5"
              >
                <span
                  style={{ color: sys.muted }}
                  className="font-mono text-[10px] font-bold tracking-widest tabular-nums"
                >
                  {sys.num}
                </span>
                <span
                  style={{
                    color: sys.muted,
                    writingMode: 'vertical-rl',
                  }}
                  className="font-mono text-[7.5px] tracking-[0.16em] uppercase opacity-75 whitespace-nowrap"
                >
                  {sys.name}
                </span>
              </motion.div>

              <motion.div
                animate={{
                  height: waveActive && !shutterExpand ? [32, 42, 32] : 32,
                }}
                transition={{ duration: 0.44, delay: i * 0.045, ease: STUDIO_EASE }}
                style={{ backgroundColor: sys.accent }}
                className="absolute bottom-0 inset-x-0"
              />
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ top: '0%', opacity: 0 }}
        animate={{
          top: waveActive ? '100%' : '0%',
          opacity: waveActive && !shutterExpand ? [0, 0.5, 0] : 0,
        }}
        transition={{ duration: 0.85, ease: STUDIO_EASE }}
        className="absolute left-0 right-0 h-[1px] bg-[#141413] pointer-events-none z-20"
      />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4 z-30">
        <LiquidGlassCard
          system={systems[0]}
          elevated
          lightPos={lightPos}
          sweepKey={waveActive ? 'intro-sheen' : undefined}
          animate={{
            opacity: shutterExpand ? 0 : 1,
            y: shutterExpand ? -10 : 0,
            scale: shutterExpand ? 0.97 : 1,
          }}
          transition={{ duration: 0.26, ease: STUDIO_EASE }}
          className={`text-[#141413] rounded-[14px] ${
            compact ? 'px-6 py-3.5' : 'px-8 py-5'
          } text-center`}
        >
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.42, delay: 0.14, ease: STUDIO_EASE }}
              className={`${
                compact ? 'text-[20px]' : 'text-[24px]'
              } font-bold tracking-[-0.04em] leading-none`}
            >
              LIGHT SYSTEMS
            </motion.h1>
          </div>
          <div className="overflow-hidden mt-2">
            <motion.div
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.42, delay: 0.22, ease: STUDIO_EASE }}
              className="font-mono text-[8.5px] tracking-[0.16em] text-[#5F5F5B] uppercase"
            >
              0{totalCount} LIQUID GLASS TEMPLATES · APCA Lc · 60 / 35 / 5
            </motion.div>
          </div>
        </LiquidGlassCard>
      </div>
    </motion.div>
  );
}

// ============================================================================
// 8. 2-LAYER PROPORTIONAL ARCHITECTURAL CURTAIN WIPE
// ============================================================================

function ProportionalAccentCurtain({
  curtain,
}: {
  curtain: { key: number; canvas: string; accent: string } | null;
}) {
  if (!curtain) return null;

  return (
    <motion.div
      key={curtain.key}
      initial={{ x: '-102%' }}
      animate={{ x: '102%' }}
      transition={{ duration: 0.42, ease: STUDIO_EASE }}
      className="absolute inset-0 z-40 pointer-events-none flex"
    >
      <div
        style={{ backgroundColor: curtain.canvas, width: '95%' }}
        className="h-full"
      />
      <div
        style={{ backgroundColor: curtain.accent, width: '5%' }}
        className="h-full"
      />
    </motion.div>
  );
}

// ============================================================================
// 9. PHASE B: PERSISTENT 2026 LIQUID GLASS SPECIMEN STAGE
// ============================================================================

function XRayBadge({
  visible,
  label,
  bg,
  color,
}: {
  visible: boolean;
  label: string;
  bg: string;
  color: string;
}) {
  if (!visible) return null;
  return (
    <span
      style={{ backgroundColor: bg, color }}
      className="absolute top-1.5 right-1.5 z-30 px-1.5 py-[1px] rounded-[4px] font-mono text-[7px] font-bold tracking-wider uppercase pointer-events-none shadow-xs"
    >
      {label}
    </span>
  );
}

function LiveArchitecturalSpecimen({
  system,
  totalCount,
  progress,
  activeTab,
  tabTraveling,
  onSelectTab,
  activeRow,
  onSelectRow,
  faderTick,
  onChangeFader,
  toggleOn,
  onToggleSwitch,
  ctaApplied,
  ctaPressed,
  onPressCta,
  elevateAccent,
  onCopyToken,
  copiedKey,
  colorFormat,
  focusRole,
  setHoveredRole,
  lightPos,
  aspect,
}: {
  system: LightSystem;
  totalCount: number;
  progress: number;
  activeTab: SpecimenTab;
  tabTraveling: boolean;
  onSelectTab: (tab: SpecimenTab) => void;
  activeRow: number;
  onSelectRow: (row: number) => void;
  faderTick: number;
  onChangeFader: (val: number) => void;
  toggleOn: boolean;
  onToggleSwitch: () => void;
  ctaApplied: boolean;
  ctaPressed: boolean;
  onPressCta: () => void;
  elevateAccent: boolean;
  onCopyToken: (role: TokenRole, code: string) => void;
  copiedKey: TokenRole | null;
  colorFormat: ColorFormat;
  focusRole: TokenRole | null;
  setHoveredRole: (role: TokenRole | null) => void;
  lightPos: { x: number; y: number };
  aspect: AspectRatio;
}) {
  const isWide = aspect === '16:9';
  const isTall = aspect === '9:16';

  const isRole = (role: TokenRole) => focusRole === role;
  const dim = (role: TokenRole): React.CSSProperties => ({
    opacity: focusRole && focusRole !== role ? 0.26 : 1,
    transition: 'opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)',
  });
  const xrayBox = (role: TokenRole): React.CSSProperties | undefined =>
    isRole(role)
      ? {
          outline: `1.5px dashed ${role === 'accent' ? system.accent : system.ink}`,
          outlineOffset: '1px',
        }
      : undefined;

  const valFor = (role: TokenRole, hex: string) =>
    colorFormat === 'OKLCH' ? system.oklch[role] : hex;

  const titleWords = system.name.split(' ');
  const faderPct = (faderTick / 10) * 100;
  const inkApcaLc = computeApcaLc(system.ink, system.canvas);
  const accentApcaLc = computeApcaLc(system.accentInk, system.accent);
  const causticSkew = Math.round(-18 + (lightPos.x - 0.5) * 18);

  return (
    <motion.div
      animate={{ backgroundColor: system.canvas, color: system.ink }}
      transition={{ duration: 0.36, ease: STUDIO_EASE }}
      className="relative z-10 w-full h-full flex flex-col justify-between select-none overflow-hidden"
    >
      <BackdropRefractionArchitecture system={system} />

      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at ${Math.round(
            lightPos.x * 100
          )}% ${Math.round(lightPos.y * 100)}%, ${hexToRgba(
            system.accent,
            0.14
          )}, transparent 54%), radial-gradient(circle at ${Math.round(
            (1 - lightPos.x) * 100
          )}% ${Math.round(
            (1 - lightPos.y) * 100
          )}%, rgba(255,255,255,0.9), transparent 60%)`,
        }}
        className="pointer-events-none absolute inset-0 z-0"
      />

      <div
        style={{ backgroundColor: system.border }}
        className="absolute top-0 left-0 right-0 h-[1.5px] z-30"
      >
        <div
          style={{
            width: `${Math.round(progress * 100)}%`,
            backgroundColor: system.accent,
          }}
          className="h-full transition-none"
        />
      </div>

      {/* 1. HEADER TELEMETRY STRIP */}
      <motion.div
        animate={{ borderBottomColor: hexToRgba(system.ink, 0.08) }}
        transition={{ duration: 0.36 }}
        className={`relative z-10 shrink-0 border-b ${
          isWide ? 'px-5 pt-2.5 pb-2' : 'px-5 pt-3.5 pb-2.5'
        } flex items-end justify-between gap-3`}
      >
        <div style={dim('ink')} className="min-w-0">
          <div className="flex items-baseline gap-2.5">
            <div className="flex items-center shrink-0">
              <RollingIndex value={system.num} />
              <span
                style={{ color: system.muted }}
                className="font-mono text-[11px] ml-1 tabular-nums"
              >
                / 0{totalCount}
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-hidden h-[22px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={system.id}
                  className="flex items-center gap-1.5"
                >
                  {titleWords.map((word, wIdx) => (
                    <span key={word} className="overflow-hidden inline-block">
                      <motion.span
                        initial={{ y: '105%' }}
                        animate={{ y: '0%' }}
                        exit={{ y: '-105%' }}
                        transition={{
                          duration: 0.34,
                          delay: wIdx * 0.045,
                          ease: STUDIO_EASE,
                        }}
                        className="inline-block text-[17px] font-bold tracking-[-0.035em] leading-none"
                      >
                        {word}
                      </motion.span>
                    </span>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div
            style={{ color: system.muted }}
            className="font-mono text-[8.5px] tracking-[0.12em] uppercase mt-1 truncate"
          >
            {system.provenance} · {system.specDomain}
          </div>
        </div>

        <LiquidGlassCard
          system={system}
          lightPos={lightPos}
          style={dim('ink')}
          className="shrink-0 px-2.5 py-1 rounded-full font-mono text-[8.5px] font-semibold tabular-nums flex items-center gap-1.5"
        >
          <span>{system.contrast}</span>
          <span style={{ color: system.border }}>·</span>
          <span style={{ color: system.accent }} className="font-bold">
            Lc {inkApcaLc}
          </span>
        </LiquidGlassCard>
      </motion.div>

      {/* 2. CENTER PERSISTENT 2026 LIQUID GLASS SPECIFICATION CARD */}
      <div
        className={`relative z-10 flex-1 flex flex-col justify-center ${
          isWide ? 'px-5 py-2' : isTall ? 'px-5 py-4' : 'px-5 py-3'
        } min-h-0`}
      >
        <LiquidGlassCard
          system={system}
          elevated
          lightPos={lightPos}
          skewDeg={causticSkew}
          sweepKey={`card-sheen-${system.id}`}
          key={`detent-${system.id}`}
          initial={{ scale: 0.992 }}
          animate={{ scale: 1 }}
          transition={GLASS_SPRING}
          style={xrayBox('canvas')}
          className="w-full rounded-[14px] flex flex-col"
        >
          <XRayBadge
            visible={isRole('canvas')}
            label="60% GLASS CANVAS"
            bg={system.ink}
            color={system.canvas}
          />

          {/* Top Bar */}
          <div
            style={{ borderBottomColor: hexToRgba(system.ink, 0.08) }}
            className="border-b px-3.5 h-[36px] flex items-center justify-between gap-2"
          >
            <LayoutGroup id="specimen-glass-tabs">
              <div
                style={getLiquidGlassStyle(system, {
                  recessed: true,
                  lightPos,
                })}
                className="flex items-center gap-0.5 p-[2px] rounded-full"
              >
                {TABS.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <motion.button
                      key={tab}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onSelectTab(tab)}
                      style={{
                        color: isActive ? system.ink : system.muted,
                        ...dim(isActive ? 'ink' : 'border'),
                      }}
                      className="relative px-2.5 py-[3px] rounded-full flex items-center font-mono text-[9px] font-bold tracking-[0.11em] cursor-pointer focus:outline-none z-10"
                    >
                      {isActive && (
                        <motion.div
                          layoutId="specimenGlassTabLens"
                          transition={GLASS_SPRING}
                          style={{
                            ...getLiquidGlassStyle(system, {
                              elevated: true,
                              lightPos,
                            }),
                            ...dim('surface'),
                          }}
                          className="absolute inset-0 rounded-full -z-10 overflow-hidden"
                        >
                          <motion.div
                            animate={{ opacity: tabTraveling ? 1 : 0 }}
                            transition={{ duration: 0.14 }}
                            style={{
                              boxShadow:
                                'inset 1.25px 0 0 rgba(6, 182, 212, 0.85), inset -1.25px 0 0 rgba(245, 158, 11, 0.85)',
                            }}
                            className="absolute inset-0 rounded-full pointer-events-none"
                          />
                        </motion.div>
                      )}
                      {tab}
                    </motion.button>
                  );
                })}
              </div>
            </LayoutGroup>

            <div className="flex items-center gap-2 shrink-0">
              <span
                style={{ color: system.muted, ...dim('ink') }}
                className="font-mono text-[8.5px] tracking-tight"
              >
                <SlotRollText
                  text={valFor('accent', system.accent)}
                  triggerKey={`${system.id}-${colorFormat}`}
                />
              </span>
              <motion.span
                animate={{
                  backgroundColor: system.accent,
                  boxShadow: `0 0 0 2.5px ${hexToRgba(system.accent, 0.18)}`,
                }}
                transition={{ duration: 0.36 }}
                style={dim('accent')}
                className="w-[6px] h-[6px] rounded-full"
              />
            </div>
          </div>

          {/* BEAT 1 ROW */}
          <div
            style={{ borderBottomColor: hexToRgba(system.ink, 0.08) }}
            className="border-b grid grid-cols-12"
          >
            <div
              style={{ borderRightColor: hexToRgba(system.ink, 0.08) }}
              className={`col-span-7 border-r ${
                isWide ? 'p-2.5' : 'p-3'
              } flex flex-col justify-between gap-1.5`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  style={{ color: system.muted, ...dim('ink') }}
                  className="font-mono text-[7.5px] tracking-[0.12em] uppercase truncate"
                >
                  {system.curveLabel}
                </span>
                <span
                  style={{
                    color: system.accent,
                    backgroundColor: hexToRgba(system.accent, 0.09),
                    ...dim('accent'),
                  }}
                  className="px-1.5 py-[1px] rounded-[4px] font-mono text-[8px] font-bold tabular-nums shrink-0"
                >
                  {system.curveEnd.coord}
                </span>
              </div>

              <div
                style={getLiquidGlassStyle(system, { recessed: true })}
                className={`relative w-full rounded-[8px] px-2 py-1 ${
                  isWide ? 'h-[48px]' : 'h-[64px]'
                }`}
              >
                <svg
                  viewBox="0 0 220 70"
                  preserveAspectRatio="none"
                  className="w-full h-full overflow-visible"
                >
                  {[18, 35, 52].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="220"
                      y2={y}
                      stroke={system.border}
                      strokeWidth="0.75"
                      strokeDasharray="2 3"
                    />
                  ))}
                  {[55, 110, 165].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="0"
                      x2={x}
                      y2="70"
                      stroke={system.border}
                      strokeWidth="0.75"
                      strokeDasharray="2 3"
                    />
                  ))}

                  <motion.path
                    key={`curve-${system.id}`}
                    d={system.curvePath}
                    fill="none"
                    stroke={system.accent}
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.72, ease: STUDIO_EASE }}
                    style={dim('accent')}
                  />

                  <motion.g
                    key={`dot-${system.id}`}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.45, ...SNAP_SPRING }}
                    style={dim('accent')}
                  >
                    <circle
                      cx={system.curveEnd.x}
                      cy={system.curveEnd.y}
                      r="3"
                      fill={system.accent}
                    />
                    <circle
                      cx={system.curveEnd.x}
                      cy={system.curveEnd.y}
                      r="6.5"
                      fill="none"
                      stroke={system.accent}
                      strokeWidth="0.85"
                      opacity="0.55"
                    />
                  </motion.g>
                </svg>
              </div>
            </div>

            <div
              style={{
                backgroundColor: hexToRgba(system.surface, 0.35),
                ...dim('surface'),
                ...xrayBox('surface'),
              }}
              className={`col-span-5 relative ${
                isWide ? 'p-2.5' : 'p-3'
              } flex flex-col justify-between gap-2`}
            >
              <XRayBadge
                visible={isRole('surface')}
                label="22% FROSTED"
                bg={system.ink}
                color={system.canvas}
              />

              <div>
                <div className="flex items-center justify-between font-mono text-[7.5px] mb-1.5">
                  <span style={{ color: system.muted }}>CAL FADER</span>
                  <span className="font-bold tabular-nums">
                    {String(faderTick * 10).padStart(2, '0')}%
                  </span>
                </div>

                <div className="relative h-[20px] flex items-center">
                  <div
                    style={getLiquidGlassStyle(system, { recessed: true })}
                    className="w-full h-[4px] rounded-full"
                  />
                  <div className="absolute inset-x-0 flex justify-between pointer-events-none px-0.5">
                    {Array.from({ length: 11 }).map((_, tIdx) => (
                      <div
                        key={tIdx}
                        style={{
                          backgroundColor:
                            tIdx <= faderTick ? system.ink : system.border,
                        }}
                        className={`w-[1px] ${
                          tIdx % 5 === 0 ? 'h-[8px]' : 'h-[5px]'
                        }`}
                      />
                    ))}
                  </div>
                  <motion.div
                    animate={{ left: `calc(${faderPct}% - 6px)` }}
                    transition={GLASS_SPRING}
                    style={getLiquidGlassStyle(system, { elevated: true })}
                    className="absolute w-[12px] h-[16px] rounded-[4px] flex items-center justify-center pointer-events-none"
                  >
                    <div
                      style={{ backgroundColor: system.accent }}
                      className="w-[2px] h-[7px] rounded-full"
                    />
                  </motion.div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={faderTick}
                    onChange={(e) => onChangeFader(parseInt(e.target.value, 10))}
                    aria-label="Calibration fader"
                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              <div
                style={{ borderTopColor: hexToRgba(system.ink, 0.08) }}
                className="pt-1.5 border-t flex items-baseline justify-between gap-1"
              >
                <span
                  style={{ ...dim('ink'), ...xrayBox('ink') }}
                  className="text-[20px] font-bold tracking-[-0.04em] leading-none"
                >
                  Aa
                </span>
                <span
                  style={{ color: system.muted }}
                  className="font-mono text-[7.5px] tabular-nums truncate"
                >
                  Lc {inkApcaLc} / {accentApcaLc}
                </span>
              </div>
            </div>
          </div>

          {/* BEAT 2: 4-ROW TECHNICAL SPEC LEDGER */}
          <LayoutGroup id="spec-glass-ledger">
            <div className="w-full">
              {system.rows.map(([k, desc, val], rIdx) => {
                const isRowActive = activeRow === rIdx;
                return (
                  <div
                    key={k}
                    onClick={() => onSelectRow(rIdx)}
                    style={{
                      borderBottomColor: hexToRgba(system.ink, 0.07),
                    }}
                    className={`relative border-b px-3.5 ${
                      isWide ? 'py-1' : 'py-1.5'
                    } grid grid-cols-12 items-center gap-2 cursor-pointer`}
                  >
                    {isRowActive && (
                      <motion.div
                        layoutId="ledgerGlassBar"
                        transition={GLASS_SPRING}
                        style={{
                          background: `linear-gradient(90deg, ${hexToRgba(
                            system.accent,
                            0.11
                          )} 0%, rgba(255,255,255,0.55) 100%)`,
                          borderLeft: `2.5px solid ${system.accent}`,
                          ...dim('accent'),
                        }}
                        className="absolute inset-0 pointer-events-none"
                      />
                    )}
                    <span
                      style={{ color: system.muted, ...dim('ink') }}
                      className="relative z-10 col-span-3 font-mono text-[8px] font-semibold tracking-[0.1em] truncate"
                    >
                      {k}
                    </span>
                    <span
                      style={dim('ink')}
                      className="relative z-10 col-span-6 text-[10.5px] font-medium tracking-[-0.01em] truncate"
                    >
                      {desc}
                    </span>
                    <span
                      style={dim('ink')}
                      className="relative z-10 col-span-3 text-right font-mono text-[9.5px] font-semibold tabular-nums truncate"
                    >
                      {val}
                    </span>
                  </div>
                );
              })}
            </div>
          </LayoutGroup>

          {/* BEAT 3: TACTILE GLASS SWITCH + GLASS CTA */}
          <div
            style={{ borderBottomColor: hexToRgba(system.ink, 0.08) }}
            className={`border-b px-3.5 ${
              isWide ? 'py-1.5' : 'py-2'
            } flex items-center justify-between gap-2`}
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={onToggleSwitch}
              className="flex items-center gap-2 cursor-pointer focus:outline-none"
            >
              <div
                style={getLiquidGlassStyle(system, { recessed: true })}
                className="w-[36px] h-[19px] rounded-full p-[2px] flex items-center relative"
              >
                <motion.div
                  animate={{ x: toggleOn ? 16 : 0 }}
                  transition={TACTILE_SPRING}
                  style={getLiquidGlassStyle(system, { elevated: true })}
                  className="w-[14px] h-[13px] rounded-full flex items-center justify-center"
                >
                  <motion.div
                    animate={{
                      backgroundColor: toggleOn ? system.accent : system.border,
                    }}
                    className="w-[4.5px] h-[4.5px] rounded-full"
                  />
                </motion.div>
              </div>
              <span
                style={{ color: system.muted, ...dim('ink') }}
                className="font-mono text-[8.5px] font-semibold tracking-[0.1em] uppercase"
              >
                {toggleOn ? 'GLASS · LOCKED' : 'STANDBY'}
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={onPressCta}
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ y: 1.5, scale: 0.96 }}
              animate={{
                y: ctaPressed ? 1.5 : 0,
                scale: ctaPressed ? 0.985 : 1,
                backgroundColor: ctaApplied ? system.ink : system.accent,
                color: system.accentInk,
              }}
              transition={BUTTON_SPRING}
              style={{
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.42), 0 4px 12px ${hexToRgba(
                  ctaApplied ? system.ink : system.accent,
                  0.24
                )}`,
                ...dim('accent'),
                ...xrayBox('accent'),
              }}
              className="relative px-3.5 py-1.5 rounded-[7px] font-mono text-[9.5px] font-bold tracking-[0.12em] uppercase overflow-hidden cursor-pointer focus:outline-none min-w-[96px] h-[27px] flex items-center justify-center group"
            >
              <XRayBadge
                visible={isRole('accent')}
                label="5% ACCENT"
                bg={system.accent}
                color={system.accentInk}
              />
              {ctaApplied && <GlassCausticSweep triggerKey="cta-flash" />}
              <AnimatePresence mode="wait">
                <motion.span
                  key={ctaApplied ? 'applied' : 'specify'}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.16, ease: STUDIO_EASE }}
                  className="inline-flex items-center gap-1 leading-none"
                >
                  {ctaApplied ? 'APPLIED ✓' : 'SPECIFY'}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>

          {/* BEAT 4: LIVE PROPORTIONAL RATIO BAR */}
          <div className="px-3.5 py-2 flex flex-col gap-1">
            <div className="flex items-center justify-between font-mono text-[7.5px] tracking-[0.08em]">
              <span style={{ color: system.muted }}>60% CANVAS</span>
              <span style={{ color: system.muted }}>22% FROSTED</span>
              <span style={{ color: system.muted }}>10% RIM</span>
              <span style={{ color: system.accent, fontWeight: 700 }}>
                5% ACCENT
              </span>
            </div>
            <div
              style={getLiquidGlassStyle(system, { recessed: true })}
              className="w-full h-[6px] rounded-full flex overflow-hidden"
            >
              <motion.div
                animate={{
                  width: `${system.ratios[0]}%`,
                  backgroundColor: system.canvas,
                  borderRightColor: system.border,
                }}
                transition={{ duration: 0.4, ease: STUDIO_EASE }}
                className="h-full border-r"
              />
              <motion.div
                animate={{
                  width: `${system.ratios[1]}%`,
                  backgroundColor: system.surface,
                  borderRightColor: system.border,
                }}
                transition={{ duration: 0.4, ease: STUDIO_EASE }}
                className="h-full border-r"
              />
              <motion.div
                animate={{
                  width: `${system.ratios[2]}%`,
                  backgroundColor: system.border,
                }}
                transition={{ duration: 0.4, ease: STUDIO_EASE }}
                className="h-full"
              />
              <motion.div
                animate={{
                  width: `${system.ratios[3]}%`,
                  backgroundColor: system.accent,
                }}
                transition={{ duration: 0.4, ease: STUDIO_EASE }}
                className="h-full"
              />
              <motion.div
                animate={{
                  width: `${system.ratios[4]}%`,
                  backgroundColor: system.ink,
                }}
                transition={{ duration: 0.4, ease: STUDIO_EASE }}
                className="h-full"
              />
            </div>
          </div>
        </LiquidGlassCard>
      </div>

      {/* 3. INTERACTIVE 5-CELL LIQUID GLASS SWATCH DECK */}
      <div
        className={`relative z-10 shrink-0 ${
          isWide ? 'px-5 pb-2.5' : 'px-5 pb-3.5'
        } grid grid-cols-5 gap-1.5`}
      >
        {(
          [
            { role: 'canvas', label: 'CANVAS', pct: '60%', hex: system.canvas },
            { role: 'surface', label: 'FROSTED', pct: '22%', hex: system.surface },
            { role: 'border', label: 'RIM', pct: '10%', hex: system.border },
            { role: 'ink', label: 'INK', pct: '30% TYPE', hex: system.ink },
            { role: 'accent', label: 'ACCENT', pct: '5%', hex: system.accent },
          ] as { role: TokenRole; label: string; pct: string; hex: string }[]
        ).map((cell) => {
          const code = valFor(cell.role, cell.hex);
          const isCopied = copiedKey === cell.role;
          const isFocused = focusRole === cell.role;
          const isElevated = cell.role === 'accent' && elevateAccent;

          return (
            <LiquidGlassCard
              key={cell.role}
              system={system}
              elevated={isFocused || isElevated}
              lightPos={lightPos}
              skewDeg={causticSkew}
              sweepKey={isElevated ? 'accent-elevate-sheen' : undefined}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onCopyToken(cell.role, code)}
              onMouseEnter={() => setHoveredRole(cell.role)}
              onMouseLeave={() => setHoveredRole(null)}
              animate={{
                y: isElevated ? -4 : 0,
              }}
              transition={GLASS_SPRING}
              className={`rounded-[9px] ${
                isWide ? 'px-2 py-1.5' : 'px-2 py-2'
              } text-left cursor-pointer min-w-0`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <div
                  style={{
                    backgroundColor: cell.hex,
                    borderColor: hexToRgba(system.ink, 0.14),
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.65)',
                  }}
                  className="w-3.5 h-3.5 rounded-[4px] border shrink-0"
                />
                <span
                  style={{ color: system.muted }}
                  className="font-mono text-[6.5px] tabular-nums truncate"
                >
                  {cell.pct}
                </span>
              </div>
              <div
                style={{ color: system.muted }}
                className="font-mono text-[6.5px] tracking-[0.08em] leading-none truncate"
              >
                {cell.label}
              </div>
              <div className="overflow-hidden h-[13px] mt-0.5 font-mono text-[8px] font-semibold tracking-tight tabular-nums">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isCopied ? 'copied' : code}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="truncate"
                  >
                    {isCopied ? 'COPIED' : code}
                  </motion.div>
                </AnimatePresence>
              </div>
            </LiquidGlassCard>
          );
        })}
      </div>
    </motion.div>
  );
}

// ============================================================================
// 10. PHASE C: DIAGONAL-STAGGERED CONTACT SHEET FINALE
// ============================================================================

function DiagonalContactSheetFinale({
  systems,
  onSelectSystem,
  onReplay,
  aspect,
  cleanMode,
  focusIndex,
  lightPos,
}: {
  systems: LightSystem[];
  onSelectSystem: (idx: number) => void;
  onReplay: () => void;
  aspect: AspectRatio;
  cleanMode: boolean;
  focusIndex: number;
  lightPos: { x: number; y: number };
}) {
  const isWide = aspect === '16:9';
  const cols = isWide ? 4 : systems.length > 8 ? 3 : 2;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="relative z-10 w-full h-full bg-[#F5F4F0] text-[#141413] flex flex-col justify-between p-4 select-none overflow-hidden"
    >
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 18% 12%, rgba(217,78,31,0.08), transparent 48%), radial-gradient(circle at 84% 88%, rgba(27,82,153,0.08), transparent 52%)',
        }}
        className="pointer-events-none absolute inset-0 z-0"
      />

      <div className="relative z-10 flex items-end justify-between gap-2 pb-2 border-b border-[#D5D3CA] shrink-0">
        <div>
          <div className="font-mono text-[8px] tracking-[0.18em] text-[#5F5F5B] uppercase">
            2026 LIQUID GLASS ARCHIVE · 01–0{systems.length}
          </div>
          <h2
            className={`${
              isWide ? 'text-[16px]' : 'text-[19px]'
            } font-bold tracking-[-0.035em] leading-none mt-1`}
          >
            LIGHT SYSTEMS
          </h2>
        </div>

        {!cleanMode && (
          <LiquidGlassCard
            system={systems[1] || systems[0]}
            lightPos={lightPos}
            whileHover={{ y: -1, scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onReplay}
            className="px-2.5 py-1 rounded-full text-[#141413] font-mono text-[9.5px] font-medium flex items-center gap-1 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Replay</span>
          </LiquidGlassCard>
        )}
      </div>

      <LayoutGroup id="finale-glass-focus-group">
        <div
          className={`relative z-10 grid ${
            isWide
              ? 'grid-cols-4 gap-2 my-2'
              : systems.length > 8
                ? 'grid-cols-3 gap-1.5 my-2'
                : 'grid-cols-2 gap-2 my-2.5'
          } flex-1 min-h-0`}
        >
          {systems.map((sys, idx) => {
            const row = Math.floor(idx / cols);
            const col = idx % cols;
            const diagDelay = (row + col) * 0.065;
            const isFocused = focusIndex === idx;

            return (
              <LiquidGlassCard
                key={sys.id}
                system={sys}
                elevated={isFocused}
                lightPos={lightPos}
                sweepKey={`finale-sheen-${sys.id}`}
                sweepDelay={diagDelay + 0.14}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onSelectSystem(idx)}
                initial={{ clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 }}
                animate={{
                  clipPath: 'inset(0% 0% 0% 0%)',
                  opacity: 1,
                  scale: isFocused ? 1.015 : 1,
                }}
                transition={{
                  clipPath: { duration: 0.42, delay: diagDelay, ease: STUDIO_EASE },
                  opacity: { duration: 0.42, delay: diagDelay, ease: STUDIO_EASE },
                  scale: GLASS_SPRING,
                }}
                className="rounded-[11px] p-2 flex flex-col justify-between text-left cursor-pointer"
              >
                {isFocused && (
                  <motion.div
                    layoutId="finaleFocus"
                    transition={GLASS_SPRING}
                    style={{
                      borderColor: sys.accent,
                      boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.9), 0 0 0 1px ${hexToRgba(
                        sys.accent,
                        0.35
                      )}`,
                    }}
                    className="absolute inset-0 rounded-[11px] border-[1.5px] pointer-events-none z-20"
                  />
                )}

                <div className="flex items-center justify-between font-mono text-[7.5px] text-[#5F5F5B] mb-1">
                  <span className="font-bold text-[#141413]">{sys.num}</span>
                  <span>{sys.contrast}</span>
                </div>

                <div
                  style={getLiquidGlassStyle(sys, { recessed: true })}
                  className="w-full flex-1 min-h-[30px] rounded-[6px] px-1.5 py-1 flex items-center"
                >
                  <svg
                    viewBox="0 0 220 70"
                    preserveAspectRatio="none"
                    className="w-full h-full"
                  >
                    <path
                      d={sys.curvePath}
                      fill="none"
                      stroke={sys.accent}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div
                  style={{ borderColor: sys.border }}
                  className="w-full h-[4.5px] rounded-full border flex my-1.5 overflow-hidden"
                >
                  <div style={{ width: '50%', backgroundColor: sys.canvas }} />
                  <div style={{ width: '20%', backgroundColor: sys.surface }} />
                  <div style={{ width: '12%', backgroundColor: sys.border }} />
                  <div style={{ width: '10%', backgroundColor: sys.ink }} />
                  <div style={{ width: '8%', backgroundColor: sys.accent }} />
                </div>

                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-[9px] font-bold tracking-[-0.02em] text-[#141413] truncate">
                    {sys.name}
                  </span>
                  <span className="font-mono text-[7.5px] text-[#5F5F5B] shrink-0 tabular-nums">
                    {sys.accent}
                  </span>
                </div>
              </LiquidGlassCard>
            );
          })}
        </div>
      </LayoutGroup>

      <div className="relative z-10 pt-1.5 border-t border-[#D5D3CA] flex items-center justify-between font-mono text-[8.5px] tracking-[0.14em] uppercase shrink-0">
        <span className="font-bold text-[#141413]">
          WHICH GLASS SYSTEM WOULD YOU SHIP?
        </span>
        <span className="text-[#5F5F5B]">CLICK ANY CARD</span>
      </div>
    </motion.div>
  );
}

// ============================================================================
// 11. REAL-TIME 4-BAR ANALYSER AUDIO METER
// ============================================================================

function AudioActivityMeter({
  engineRef,
  active,
}: {
  engineRef: React.MutableRefObject<LiquidGlassSoundEngine | null>;
  active: boolean;
}) {
  const [bars, setBars] = useState([0.08, 0.08, 0.08, 0.08]);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      if (engineRef.current) {
        setBars(engineRef.current.getMeterBars());
      }
    }, 55);
    return () => clearInterval(id);
  }, [active, engineRef]);

  const visibleBars = active ? bars : [0.08, 0.08, 0.08, 0.08];

  return (
    <div className="flex items-end gap-[2px] h-[11px] px-1" aria-hidden="true">
      {visibleBars.map((v, idx) => (
        <div
          key={idx}
          style={{ height: `${Math.max(2, Math.round(v * 11))}px` }}
          className={`w-[2px] transition-all duration-75 ${
            active ? 'bg-[#141413]' : 'bg-[#D2CFC5]'
          }`}
        />
      ))}
    </div>
  );
}

// ============================================================================
// 12. SKELETON UI SHIMMER FALLBACK FOR LAZY-LOADED SECTIONS
// ============================================================================

function GlassGallerySkeleton({ system }: { system: LightSystem }) {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-6">
      <div className="flex items-end justify-between pb-4 border-b border-[#D2CFC5]">
        <div className="space-y-2">
          <div className="h-3 w-48 rounded bg-[#DCD9D0] animate-pulse" />
          <div className="h-7 w-72 rounded bg-[#D5D2C8] animate-pulse" />
        </div>
        <div className="h-7 w-28 rounded bg-[#DCD9D0] animate-pulse" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: hexToRgba(system.surface, 0.55),
              borderColor: system.border,
            }}
            className="relative overflow-hidden rounded-[14px] border p-4 h-[230px] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded bg-black/10" />
              <div className="h-4 w-12 rounded-full bg-black/10" />
            </div>
            <div className="space-y-2">
              <div className="h-6 w-32 rounded bg-black/10" />
              <div className="h-3 w-44 rounded bg-black/10" />
            </div>
            <div className="h-14 w-full rounded-[8px] bg-black/10" />
            <motion.div
              animate={{ x: ['-120%', '220%'] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-transparent"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 13. LAZY-LOADED BEST 6 UI EXAMPLES + COMPONENT SOURCE + SENIOR DEV GUIDE
// ============================================================================

interface UiExampleSpec {
  id: string;
  index: string;
  title: string;
  category: string;
  getCode: (s: LightSystem, stack: CodeStack) => string;
}

const SIX_UI_EXAMPLES: UiExampleSpec[] = [
  {
    id: 'signal-telemetry',
    index: 'EX · 01',
    title: 'Signal Telemetry & Harmonic Curve Card',
    category: 'Analytics · Data Viz',
    getCode: (s, stack) =>
      stack === 'HTML_TW'
        ? `<div class="rounded-2xl border border-[${s.border}] bg-white/80 backdrop-blur-xl p-4 text-[${s.ink}]">
  <div class="flex justify-between font-mono text-[10px]">
    <span class="text-[${s.muted}]">SIGNAL TELEMETRY</span>
    <span class="rounded bg-[${s.accent}]/15 px-1.5 py-0.5 font-bold text-[${s.accent}]">+18.4%</span>
  </div>
  <div class="mt-2 text-2xl font-black tracking-tight">${s.curveEnd.coord}</div>
  <svg viewBox="0 0 220 70" class="mt-3 h-12 w-full rounded-lg bg-[${s.surface}]/60 p-1">
    <path d="${s.curvePath}" fill="none" stroke="${s.accent}" stroke-width="2.6" stroke-linecap="round" />
  </svg>
</div>`
        : `export function SignalTelemetryCard() {
  return (
    <LiquidGlassCard accent="${s.accent}" canvas="${s.canvas}" surface="${s.surface}">
      <header className="flex items-center justify-between font-mono text-[10px]">
        <span style={{ color: '${s.muted}' }}>SIGNAL TELEMETRY</span>
        <span style={{ color: '${s.accent}' }} className="font-bold">+18.4%</span>
      </header>
      <div className="mt-2 text-2xl font-black tracking-tight tabular-nums">${s.curveEnd.coord}</div>
      <svg viewBox="0 0 220 70" className="mt-3 h-12 w-full">
        <path d="${s.curvePath}" fill="none" stroke="${s.accent}" strokeWidth={2.6} strokeLinecap="round" />
      </svg>
    </LiquidGlassCard>
  );
}`,
  },
  {
    id: 'optical-lens-control',
    index: 'EX · 02',
    title: 'Optical Lens Hardware Control Card',
    category: 'Controls · Calibration',
    getCode: (s, stack) =>
      stack === 'HTML_TW'
        ? `<div class="rounded-2xl border border-[${s.border}] bg-white/80 backdrop-blur-xl p-4 text-[${s.ink}]">
  <div class="flex items-center justify-between">
    <span class="text-xs font-bold">Optical Lens</span>
    <span class="rounded-full bg-[${s.accent}] px-2 py-0.5 font-mono text-[9px] font-bold text-[${s.accentInk}]">ACTIVE</span>
  </div>
  <div class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[${s.surface}]">
    <div class="h-full w-3/4 rounded-full bg-[${s.accent}]"></div>
  </div>
</div>`
        : `export function OpticalLensCard() {
  return (
    <LiquidGlassCard accent="${s.accent}" canvas="${s.canvas}" surface="${s.surface}">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold">Optical Lens</span>
        <span style={{ backgroundColor: '${s.accent}', color: '${s.accentInk}' }} className="px-2 py-0.5 rounded-full font-mono text-[9px] font-bold">
          ACTIVE
        </span>
      </div>
      <div style={{ backgroundColor: '${s.surface}' }} className="mt-3 h-1.5 w-full rounded-full overflow-hidden">
        <div style={{ width: '76%', backgroundColor: '${s.accent}' }} className="h-full rounded-full" />
      </div>
    </LiquidGlassCard>
  );
}`,
  },
  {
    id: 'editorial-release-pill',
    index: 'EX · 03',
    title: 'Editorial Token Release Notification Card',
    category: 'Feedback · Status',
    getCode: (s, stack) =>
      stack === 'HTML_TW'
        ? `<div class="rounded-2xl border border-[${s.border}] bg-white/80 backdrop-blur-xl p-4 text-[${s.ink}]">
  <div class="flex items-center justify-between">
    <strong class="text-xs">Tokens Published</strong>
    <span class="h-2 w-2 rounded-full bg-[${s.accent}]"></span>
  </div>
  <p class="mt-2 text-xs text-[${s.muted}]">Calibrated daylight surface with zero glare.</p>
</div>`
        : `export function TokensPublishedCard() {
  return (
    <LiquidGlassCard accent="${s.accent}" canvas="${s.canvas}" surface="${s.surface}">
      <div className="flex items-center justify-between">
        <strong className="text-xs">Tokens Published</strong>
        <span style={{ backgroundColor: '${s.accent}' }} className="w-2 h-2 rounded-full" />
      </div>
      <p style={{ color: '${s.muted}' }} className="mt-2 text-xs">
        Frosted daylight surface calibrated at ${s.contrast} contrast.
      </p>
    </LiquidGlassCard>
  );
}`,
  },
  {
    id: 'command-palette-bar',
    index: 'EX · 04',
    title: 'Frosted Command Palette & Quick-Action Bar',
    category: 'Navigation · ⌘K',
    getCode: (s, stack) =>
      stack === 'HTML_TW'
        ? `<div class="rounded-2xl border border-[${s.border}] bg-white/85 backdrop-blur-xl p-3 text-[${s.ink}]">
  <div class="flex items-center justify-between rounded-lg border border-[${s.border}] bg-[${s.canvas}] px-2.5 py-1.5 font-mono text-xs">
    <span>Search tokens...</span>
    <kbd class="rounded bg-white px-1.5 py-0.5 text-[10px]">⌘K</kbd>
  </div>
</div>`
        : `export function FrostedCommandCard() {
  return (
    <LiquidGlassCard accent="${s.accent}" canvas="${s.canvas}" surface="${s.surface}">
      <div style={{ backgroundColor: '${s.canvas}', borderColor: '${s.border}' }} className="flex items-center justify-between rounded-lg border px-2.5 py-1.5 font-mono text-xs">
        <span>Search tokens...</span>
        <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold">⌘K</kbd>
      </div>
    </LiquidGlassCard>
  );
}`,
  },
  {
    id: 'apca-contrast-audit',
    index: 'EX · 05',
    title: 'APCA Lc & WCAG Perceptual Audit Card',
    category: 'Accessibility · QA',
    getCode: (s, stack) =>
      stack === 'HTML_TW'
        ? `<div class="rounded-2xl border border-[${s.border}] bg-white/80 backdrop-blur-xl p-4 text-[${s.ink}]">
  <div class="font-mono text-[10px] text-[${s.muted}]">ACCESSIBILITY GATE</div>
  <div class="mt-2 flex items-baseline gap-2">
    <span class="text-2xl font-black">Aa</span>
    <span class="font-mono text-xs font-bold text-[${s.accent}]">${s.contrast}</span>
  </div>
</div>`
        : `export function ContrastAuditCard() {
  return (
    <LiquidGlassCard accent="${s.accent}" canvas="${s.canvas}" surface="${s.surface}">
      <div style={{ color: '${s.muted}' }} className="font-mono text-[10px]">ACCESSIBILITY GATE</div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-black">Aa</span>
        <span style={{ color: '${s.accent}' }} className="font-mono text-xs font-bold">${s.contrast}</span>
      </div>
    </LiquidGlassCard>
  );
}`,
  },
  {
    id: 'proportion-ratio-meter',
    index: 'EX · 06',
    title: '60 / 22 / 10 / 5 / 3 Chromatic Balance Meter',
    category: 'Design Systems · Spec',
    getCode: (s, stack) =>
      stack === 'HTML_TW'
        ? `<div class="rounded-2xl border border-[${s.border}] bg-white/80 backdrop-blur-xl p-4 text-[${s.ink}]">
  <div class="font-mono text-[10px] text-[${s.muted}]">CHROMATIC RATIO</div>
  <div class="mt-3 flex h-2.5 w-full overflow-hidden rounded-full border border-[${s.border}]">
    <div style="width:60%;background:${s.canvas}"></div>
    <div style="width:22%;background:${s.surface}"></div>
    <div style="width:10%;background:${s.border}"></div>
    <div style="width:5%;background:${s.accent}"></div>
    <div style="width:3%;background:${s.ink}"></div>
  </div>
</div>`
        : `export function ChromaticRatioCard() {
  return (
    <LiquidGlassCard accent="${s.accent}" canvas="${s.canvas}" surface="${s.surface}">
      <div style={{ color: '${s.muted}' }} className="font-mono text-[10px]">CHROMATIC RATIO · 60/22/10/5/3</div>
      <div style={{ borderColor: '${s.border}' }} className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full border">
        <div style={{ width: '60%', backgroundColor: '${s.canvas}' }} />
        <div style={{ width: '22%', backgroundColor: '${s.surface}' }} />
        <div style={{ width: '10%', backgroundColor: '${s.border}' }} />
        <div style={{ width: '5%', backgroundColor: '${s.accent}' }} />
        <div style={{ width: '3%', backgroundColor: '${s.ink}' }} />
      </div>
    </LiquidGlassCard>
  );
}`,
  },
];

const LazySixExamplesAndDevGuide = lazy(async () => {
  const Component = function SixExamplesAndDevGuide({
    selected,
    lightPos,
    onPlayClink,
  }: {
    selected: LightSystem;
    lightPos: { x: number; y: number };
    onPlayClink: () => void;
  }) {
    const [activeExampleCode, setActiveExampleCode] = useState<string | null>(
      null
    );
    const [exampleStack, setExampleStack] = useState<CodeStack>('NEXT_TSX');
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [copyFailedKey, setCopyFailedKey] = useState<string | null>(null);

    const inkApcaLc = computeApcaLc(selected.ink, selected.canvas);

    const handleCopy = async (key: string, text: string) => {
      onPlayClink();
      try {
        await copyToClipboard(text);
      } catch {
        setCopiedKey(null);
        setCopyFailedKey(key);
        return;
      }
      setCopyFailedKey(null);
      setCopiedKey(key);
      setTimeout(
        () => setCopiedKey((current) => (current === key ? null : current)),
        1300
      );
    };

    const reusableGlassPrimitiveCode = `'use client';

import React from 'react';
import { motion } from 'framer-motion';

export interface LiquidGlassCardProps {
  surface?: string;
  border?: string;
  ink?: string;
  children: React.ReactNode;
  className?: string;
}

export function LiquidGlassCard({
  surface = 'var(--glass-surface, ${selected.surface})',
  border = 'var(--glass-border, ${selected.border})',
  ink = 'var(--glass-ink, ${selected.ink})',
  children,
  className = '',
}: LiquidGlassCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      style={{
        backgroundColor: surface,
        background: \`linear-gradient(135deg, rgba(255,255,255,0.86) 0%, color-mix(in srgb, \${surface} 54%, transparent) 100%)\`,
        backdropFilter: 'blur(22px) saturate(165%)',
        WebkitBackdropFilter: 'blur(22px) saturate(165%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.96)',
        borderLeft: '1px solid rgba(255, 255, 255, 0.92)',
        borderBottom: \`1px solid color-mix(in srgb, \${border} 80%, \${ink} 20%)\`,
        borderRight: \`1px solid color-mix(in srgb, \${border} 90%, \${ink} 10%)\`,
        color: ink,
      }}
      className={\`relative overflow-hidden rounded-[14px] shadow-[0_14px_34px_-8px_rgba(20,20,19,0.11)] \${className}\`}
    >
      {children}
    </motion.div>
  );
}`;

    return (
      <div className="space-y-12">
        {/* SECTION A: BEST 6 LIQUID GLASS UI EXAMPLES WITH TOGGLEABLE SOURCE CODE */}
        <section
          id="ui-examples-gallery"
          aria-label="Best 6 Liquid Glass UI Examples"
          className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#C7C4BA]">
            <div>
              <div className="font-mono text-[10px] tracking-[0.2em] text-[#5F5F5B] uppercase">
                PRODUCTION COMPONENT PATTERNS · LIVE IN {selected.name}
              </div>
              <h2 className="text-[24px] sm:text-[28px] font-black tracking-[-0.04em] text-[#141413] leading-none mt-1.5">
                BEST 6 LIQUID GLASS UI EXAMPLES
              </h2>
            </div>

            <div className="flex items-center gap-1 bg-white p-1 rounded-[6px] border border-[#D2CFC5] self-start sm:self-auto">
              {(
                [
                  { id: 'NEXT_TSX', label: 'Next.js TSX' },
                  { id: 'REACT_JSX', label: 'React JSX' },
                  { id: 'HTML_TW', label: 'HTML + TW' },
                ] as { id: CodeStack; label: string }[]
              ).map((st) => (
                <TactileButton
                  key={st.id}
                  onClick={() => setExampleStack(st.id)}
                  className={`px-2.5 py-1 rounded-[4px] font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                    exampleStack === st.id
                      ? 'bg-[#141413] text-white'
                      : 'text-[#5F5F5B] hover:text-[#141413]'
                  }`}
                >
                  {st.label}
                </TactileButton>
              ))}
            </div>
          </div>

          <div
            style={{
              backgroundColor: selected.canvas,
              borderColor: selected.border,
              color: selected.ink,
            }}
            className="mt-6 rounded-[18px] border p-5 sm:p-6 shadow-[0_20px_50px_-16px_rgba(20,20,19,0.08)]"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SIX_UI_EXAMPLES.map((ex, idx) => {
                const isCodeOpen = activeExampleCode === ex.id;
                const codeStr = ex.getCode(selected, exampleStack);

                return (
                  <div key={ex.id} className="flex flex-col gap-2.5">
                    <LiquidGlassCard
                      system={selected}
                      elevated
                      lightPos={lightPos}
                      sweepKey={`${ex.id}-${selected.id}`}
                      sweepDelay={idx * 0.05}
                      whileHover={{ y: -3 }}
                      transition={GLASS_SPRING}
                      className="rounded-[14px] p-4 flex-1 flex flex-col justify-between gap-3.5"
                    >
                      {/* Top Meta + Code Drawer Toggle */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{ color: selected.muted }}
                          className="font-mono text-[8.5px] font-bold tracking-[0.12em] uppercase"
                        >
                          {ex.index} · {ex.category}
                        </span>
                        <TactileButton
                          onClick={() =>
                            setActiveExampleCode(isCodeOpen ? null : ex.id)
                          }
                          style={{
                            backgroundColor: isCodeOpen
                              ? selected.accent
                              : 'rgba(255,255,255,0.85)',
                            color: isCodeOpen
                              ? selected.accentInk
                              : selected.ink,
                            borderColor: selected.border,
                          }}
                          className="px-2 py-0.5 rounded-[5px] border font-mono text-[8.5px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Code2 className="w-2.5 h-2.5" />
                          <span>{isCodeOpen ? 'Hide' : 'Code'}</span>
                        </TactileButton>
                      </div>

                      {/* Live Interactive Preview Body per Example */}
                      {ex.id === 'signal-telemetry' && (
                        <>
                          <div>
                            <div className="flex items-baseline justify-between">
                              <span className="text-[24px] font-black tracking-[-0.04em] leading-none tabular-nums">
                                {selected.curveEnd.coord}
                              </span>
                              <span
                                style={{
                                  backgroundColor: hexToRgba(
                                    selected.accent,
                                    0.12
                                  ),
                                  color: selected.accent,
                                }}
                                className="px-1.5 py-0.5 rounded font-mono text-[8.5px] font-bold"
                              >
                                +18.4%
                              </span>
                            </div>
                            <div
                              style={{ color: selected.muted }}
                              className="text-[11px] mt-1"
                            >
                              {ex.title}
                            </div>
                          </div>
                          <div
                            style={getLiquidGlassStyle(selected, {
                              recessed: true,
                              lightPos,
                            })}
                            className="h-[48px] rounded-[8px] px-2 py-1"
                          >
                            <svg
                              viewBox="0 0 220 70"
                              preserveAspectRatio="none"
                              className="w-full h-full"
                            >
                              <path
                                d={selected.curvePath}
                                fill="none"
                                stroke={selected.accent}
                                strokeWidth="2.6"
                                strokeLinecap="round"
                              />
                            </svg>
                          </div>
                        </>
                      )}

                      {ex.id === 'optical-lens-control' && (
                        <>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div
                                style={{
                                  backgroundColor: hexToRgba(
                                    selected.accent,
                                    0.12
                                  ),
                                  color: selected.accent,
                                }}
                                className="w-6 h-6 rounded-[6px] flex items-center justify-center"
                              >
                                <Sliders className="w-3.5 h-3.5" />
                              </div>
                              <span className="text-[12px] font-bold tracking-tight">
                                Optical Lens
                              </span>
                            </div>
                            <span
                              style={{
                                backgroundColor: selected.accent,
                                color: selected.accentInk,
                              }}
                              className="px-2 py-0.5 rounded-full font-mono text-[8px] font-bold"
                            >
                              ACTIVE
                            </span>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-[11px]">
                              <span style={{ color: selected.muted }}>
                                Refraction
                              </span>
                              <span className="font-mono font-bold tabular-nums">
                                22px · 165%
                              </span>
                            </div>
                            <div
                              style={getLiquidGlassStyle(selected, {
                                recessed: true,
                                lightPos,
                              })}
                              className="w-full h-[6px] rounded-full overflow-hidden"
                            >
                              <div
                                style={{
                                  width: '76%',
                                  backgroundColor: selected.accent,
                                }}
                                className="h-full rounded-full"
                              />
                            </div>
                          </div>
                        </>
                      )}

                      {ex.id === 'editorial-release-pill' && (
                        <>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div
                                style={{
                                  backgroundColor: selected.surface,
                                  borderColor: selected.border,
                                }}
                                className="w-6 h-6 rounded-full border flex items-center justify-center"
                              >
                                <Bell
                                  style={{ color: selected.accent }}
                                  className="w-3 h-3"
                                />
                              </div>
                              <div>
                                <div className="text-[11.5px] font-bold leading-tight">
                                  Tokens Published
                                </div>
                                <div
                                  style={{ color: selected.muted }}
                                  className="font-mono text-[8.5px]"
                                >
                                  {selected.num} · {selected.provenance}
                                </div>
                              </div>
                            </div>
                            <span
                              style={{ backgroundColor: selected.accent }}
                              className="w-2 h-2 rounded-full mt-1 shrink-0"
                            />
                          </div>
                          <p
                            style={{ color: selected.muted }}
                            className="text-[11px] leading-relaxed"
                          >
                            Frosted daylight surface calibrated at{' '}
                            <strong style={{ color: selected.ink }}>
                              Lc {inkApcaLc}
                            </strong>{' '}
                            with specular rim highlights.
                          </p>
                        </>
                      )}

                      {ex.id === 'command-palette-bar' && (
                        <>
                          <div
                            style={getLiquidGlassStyle(selected, {
                              recessed: true,
                              lightPos,
                            })}
                            className="rounded-[8px] px-2.5 py-2 flex items-center justify-between font-mono text-[10px]"
                          >
                            <span className="flex items-center gap-1.5">
                              <Command
                                style={{ color: selected.accent }}
                                className="w-3 h-3"
                              />
                              <span>Jump to {selected.name}</span>
                            </span>
                            <kbd className="px-1.5 py-0.5 rounded bg-white/90 text-[8.5px] font-bold border border-black/10">
                              ⌘K
                            </kbd>
                          </div>
                          <div className="flex items-center justify-between font-mono text-[9px]">
                            <span style={{ color: selected.muted }}>
                              3 actions ready
                            </span>
                            <span
                              style={{ color: selected.accent }}
                              className="font-bold"
                            >
                              0ms latency
                            </span>
                          </div>
                        </>
                      )}

                      {ex.id === 'apca-contrast-audit' && (
                        <>
                          <div className="flex items-center justify-between">
                            <div className="flex items-baseline gap-2.5">
                              <span className="text-[28px] font-black tracking-[-0.04em] leading-none">
                                Aa
                              </span>
                              <div>
                                <div className="font-mono text-[10px] font-bold">
                                  {selected.contrast}
                                </div>
                                <div
                                  style={{ color: selected.muted }}
                                  className="font-mono text-[8.5px]"
                                >
                                  APCA Lc {inkApcaLc}
                                </div>
                              </div>
                            </div>
                            <ShieldCheck
                              style={{ color: selected.accent }}
                              className="w-5 h-5"
                            />
                          </div>
                          <div
                            style={{ color: selected.muted }}
                            className="font-mono text-[9px] truncate"
                          >
                            INK {selected.ink} ON {selected.canvas}
                          </div>
                        </>
                      )}

                      {ex.id === 'proportion-ratio-meter' && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-[12px] font-bold tracking-tight">
                              60 / 22 / 10 / 5 / 3 Balance
                            </span>
                            <Activity
                              style={{ color: selected.accent }}
                              className="w-3.5 h-3.5"
                            />
                          </div>
                          <div
                            style={getLiquidGlassStyle(selected, {
                              recessed: true,
                              lightPos,
                            })}
                            className="w-full h-[10px] rounded-full overflow-hidden flex"
                          >
                            <div
                              style={{
                                width: `${selected.ratios[0]}%`,
                                backgroundColor: selected.canvas,
                              }}
                            />
                            <div
                              style={{
                                width: `${selected.ratios[1]}%`,
                                backgroundColor: selected.surface,
                              }}
                            />
                            <div
                              style={{
                                width: `${selected.ratios[2]}%`,
                                backgroundColor: selected.border,
                              }}
                            />
                            <div
                              style={{
                                width: `${selected.ratios[3]}%`,
                                backgroundColor: selected.accent,
                              }}
                            />
                            <div
                              style={{
                                width: `${selected.ratios[4]}%`,
                                backgroundColor: selected.ink,
                              }}
                            />
                          </div>
                          <div
                            style={{ color: selected.muted }}
                            className="font-mono text-[8.5px] flex justify-between"
                          >
                            <span>Canvas {selected.ratios[0]}%</span>
                            <span style={{ color: selected.accent }}>
                              Accent {selected.ratios[3]}%
                            </span>
                          </div>
                        </>
                      )}

                      {/* Card Footer Copy Action */}
                      <div
                        style={{
                          borderTopColor: hexToRgba(selected.ink, 0.08),
                        }}
                        className="pt-2 border-t flex items-center justify-between font-mono text-[9px]"
                      >
                        <span style={{ color: selected.muted }}>
                          {exampleStack === 'NEXT_TSX'
                            ? 'Next.js TSX'
                            : exampleStack === 'REACT_JSX'
                              ? 'React JSX'
                              : 'HTML + TW'}
                        </span>
                        <TactileButton
                          onClick={() => handleCopy(ex.id, codeStr)}
                          style={{
                            backgroundColor: selected.ink,
                            color: selected.canvas,
                          }}
                          className="px-2.5 py-1 rounded-[5px] font-mono text-[8.5px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          {copiedKey === ex.id ? (
                            <>
                              <Check className="w-2.5 h-2.5 text-emerald-400" />
                              <span aria-live="polite">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-2.5 h-2.5" />
                              <span aria-live="polite">
                                {copyFailedKey === ex.id ? 'Copy failed' : 'Copy Snippet'}
                              </span>
                            </>
                          )}
                        </TactileButton>
                      </div>
                    </LiquidGlassCard>

                    {/* Expandable Source Code Drawer */}
                    <AnimatePresence>
                      {isCodeOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: STUDIO_EASE }}
                          className="overflow-hidden"
                        >
                          <pre
                            style={getLiquidGlassStyle(selected, {
                              recessed: true,
                              lightPos,
                            })}
                            className="rounded-[10px] p-3 font-mono text-[10px] leading-relaxed overflow-x-auto"
                          >
                            <code>{codeStr}</code>
                          </pre>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION B: SENIOR DEV INTEGRATION GUIDE (HOW TO ADD TO CODEBASE) */}
        <section
          id="senior-dev-integration"
          aria-label="Senior Developer Integration Guide"
          className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-24"
        >
          <div className="pb-5 border-b border-[#C7C4BA]">
            <div className="font-mono text-[10px] tracking-[0.2em] text-[#5F5F5B] uppercase">
              PRODUCTION ARCHITECTURE · ZERO-FLICKER TOKEN PIPELINE
            </div>
            <h2 className="text-[24px] sm:text-[28px] font-black tracking-[-0.04em] text-[#141413] leading-none mt-1.5">
              HOW TO INTEGRATE INTO YOUR CODEBASE
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 3 Architectural Steps */}
            <div className="lg:col-span-5 space-y-3">
              {[
                {
                  step: '01',
                  title: 'Install Required Dependencies',
                  desc: 'Framer Motion is required by this component. Lucide is optional for icons in your own UI; skip packages already installed.',
                  cmd: 'npm install framer-motion lucide-react',
                },
                {
                  step: '02',
                  title: 'Bind Semantic CSS Custom Properties',
                  desc: 'Add these tokens to your global stylesheet. The glass component below reads the surface, border, and ink tokens, with per-system fallbacks.',
                  cmd: `:root {
  --glass-canvas: ${selected.canvas};
  --glass-surface: ${selected.surface};
  --glass-border: ${selected.border};
  --glass-ink: ${selected.ink};
  --glass-muted: ${selected.muted};
  --glass-accent: ${selected.accent};
  --glass-accent-ink: ${selected.accentInk};
}`,
                },
                {
                  step: '03',
                  title: 'Compose Optical Glass Primitives',
                  desc: 'Save the component shown here as components/ui/LiquidGlassCard.tsx, then import it into your page.',
                  cmd: `import { LiquidGlassCard } from '@/components/ui/LiquidGlassCard';`,
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-[12px] bg-white/85 border border-[#D2CFC5] p-4 space-y-2 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-[#141413] text-white font-mono text-[9.5px] font-bold">
                      STEP {item.step}
                    </span>
                    <TactileButton
                      onClick={() => handleCopy(`step-${item.step}`, item.cmd)}
                      className="px-2 py-0.5 rounded bg-[#F4F3EE] border border-[#D2CFC5] font-mono text-[9px] font-semibold text-[#141413] flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === `step-${item.step}` ? (
                        <Check className="w-2.5 h-2.5 text-emerald-600" />
                      ) : (
                        <Terminal className="w-2.5 h-2.5" />
                      )}
                      <span aria-live="polite">
                        {copiedKey === `step-${item.step}`
                          ? 'Copied'
                          : copyFailedKey === `step-${item.step}`
                            ? 'Copy failed'
                            : 'Copy'}
                      </span>
                    </TactileButton>
                  </div>
                  <h3 className="text-[14px] font-extrabold tracking-tight text-[#141413]">
                    {item.title}
                  </h3>
                  <p className="text-[11.5px] text-[#5F5F5B] leading-relaxed">
                    {item.desc}
                  </p>
                  <pre className="rounded bg-[#F4F3EE] border border-[#E2E0D8] px-2.5 py-1.5 font-mono text-[10px] text-[#141413] whitespace-pre-wrap break-words">
                    <code>{item.cmd}</code>
                  </pre>
                </div>
              ))}
            </div>

            {/* Reusable Production LiquidGlassCard.tsx Code Block */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="rounded-[14px] bg-white border border-[#D2CFC5] overflow-hidden flex-1 flex flex-col shadow-xs">
                <div className="px-4 py-2.5 bg-[#F4F3EE] border-b border-[#D2CFC5] flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#141413]">
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>components/ui/LiquidGlassCard.tsx</span>
                  </div>
                  <TactileButton
                    onClick={() =>
                      handleCopy('primitive-tsx', reusableGlassPrimitiveCode)
                    }
                    className="px-3 py-1 rounded-[5px] bg-[#141413] text-white font-mono text-[9.5px] font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === 'primitive-tsx' ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span aria-live="polite">
                      {copiedKey === 'primitive-tsx'
                        ? 'Copied Component'
                        : copyFailedKey === 'primitive-tsx'
                          ? 'Copy failed'
                          : 'Copy Component'}
                    </span>
                  </TactileButton>
                </div>

                <pre className="p-4 font-mono text-[10.5px] leading-relaxed text-[#141413] overflow-x-auto flex-1 bg-[#FAF9F6]">
                  <code>{reusableGlassPrimitiveCode}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  };

  return { default: Component };
});

// ============================================================================
// 14. BELOW-HUD SPLIT SPECIFICATION EXPLORER (MULTI-STACK ACETERNITY STYLE)
// ============================================================================

function ColorTemplatesExplorer({
  systems,
  selectedIndex,
  onSelectSystem,
  colorFormat,
  onToggleColorFormat,
  onPlayClink,
  lightPos,
}: {
  systems: LightSystem[];
  selectedIndex: number;
  onSelectSystem: (idx: number) => void;
  colorFormat: ColorFormat;
  onToggleColorFormat: () => void;
  onPlayClink: () => void;
  lightPos: { x: number; y: number };
}) {
  const [codeStack, setCodeStack] = useState<CodeStack>('NEXT_TSX');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<string | null>(null);

  const selected = systems[selectedIndex] || systems[0];
  const inkApcaLc = computeApcaLc(selected.ink, selected.canvas);
  const accentApcaLc = computeApcaLc(selected.accentInk, selected.accent);

  const copyText = async (id: string, text: string) => {
    onPlayClink();
    try {
      await copyToClipboard(text);
    } catch {
      setCopiedId(null);
      setCopyFailedId(id);
      return;
    }
    setCopyFailedId(null);
    setCopiedId(id);
    setTimeout(
      () => setCopiedId((current) => (current === id ? null : current)),
      1300
    );
  };

  const swatchPlates: {
    role: TokenRole | 'muted' | 'accentInk';
    label: string;
    usage: string;
    ratio: string;
    hex: string;
    oklch: string;
  }[] = [
    {
      role: 'canvas',
      label: 'Primary Canvas',
      usage: 'App background & base paper plane',
      ratio: '60%',
      hex: selected.canvas,
      oklch: selected.oklch.canvas,
    },
    {
      role: 'surface',
      label: 'Frosted Surface',
      usage: 'Liquid Glass elevated cards & wells',
      ratio: '22%',
      hex: selected.surface,
      oklch: selected.oklch.surface,
    },
    {
      role: 'border',
      label: 'Structural Rim',
      usage: 'Hairline dividers & glass bevel edge',
      ratio: '10%',
      hex: selected.border,
      oklch: selected.oklch.border,
    },
    {
      role: 'ink',
      label: 'Primary Ink',
      usage: `Headlines & body (${selected.contrast})`,
      ratio: '30% Type',
      hex: selected.ink,
      oklch: selected.oklch.ink,
    },
    {
      role: 'muted',
      label: 'Secondary Ink',
      usage: 'Telemetry captions & metadata',
      ratio: 'Subtle',
      hex: selected.muted,
      oklch: hexToOklchString(selected.muted),
    },
    {
      role: 'accent',
      label: 'Signal Accent',
      usage: `Primary CTA, active focus & curves (Lc ${accentApcaLc})`,
      ratio: '5%',
      hex: selected.accent,
      oklch: selected.oklch.accent,
    },
  ];

  const codeSnippet = buildMultiStackCode(selected, codeStack, colorFormat);
  const promptSnippet = buildSystemPrompt(selected);

  return (
    <section
      id="color-templates-library"
      aria-label="Color Templates Specification Explorer"
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#C7C4BA]">
        <div>
          <div className="font-mono text-[10px] tracking-[0.2em] text-[#5F5F5B] uppercase">
            ARCHITECTURAL TOKEN LIBRARY · MULTI-STACK CODE &amp; PROMPTS
          </div>
          <h2 className="text-[24px] sm:text-[28px] font-black tracking-[-0.04em] text-[#141413] leading-none mt-1.5">
            COLOR PLATES, STACK CODE &amp; DESIGN PROMPTS
          </h2>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <TactileButton
            onClick={onToggleColorFormat}
            className="px-3 py-1.5 rounded-[4px] bg-white border border-[#D2CFC5] font-mono text-[10.5px] font-bold text-[#141413] hover:bg-[#EAE8E1] transition-colors cursor-pointer"
          >
            Format: {colorFormat}
          </TactileButton>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT RAIL: All 8 (+ Custom 09) Systems */}
        <div className="lg:col-span-4 space-y-2 lg:sticky lg:top-6">
          <div className="flex items-center justify-between px-1 pb-1 font-mono text-[9.5px] tracking-[0.14em] text-[#5F5F5B] uppercase">
            <span>Select System (01–0{systems.length})</span>
            <span>WCAG</span>
          </div>

          {systems.map((sys, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <motion.button
                key={sys.id}
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.985 }}
                transition={BUTTON_SPRING}
                onClick={() => onSelectSystem(idx)}
                style={
                  isSelected
                    ? {
                        ...getLiquidGlassStyle(sys, {
                          elevated: true,
                          lightPos,
                        }),
                        borderLeft: `3.5px solid ${sys.accent}`,
                      }
                    : undefined
                }
                className={`w-full rounded-[10px] p-3 text-left transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'text-[#141413]'
                    : 'bg-white/75 hover:bg-white border border-[#D8D5CC] text-[#141413]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      style={{ color: isSelected ? sys.accent : '#5F5F5B' }}
                      className="font-mono text-[10.5px] font-bold tabular-nums"
                    >
                      {sys.num}
                    </span>
                    <span className="text-[13px] font-extrabold tracking-[-0.025em] truncate">
                      {sys.name}
                    </span>
                  </div>
                  <div className="font-mono text-[9.5px] text-[#5F5F5B] truncate mt-0.5">
                    {sys.provenance}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="flex items-center -space-x-1">
                    {[sys.canvas, sys.surface, sys.ink, sys.accent].map(
                      (hex, sIdx) => (
                        <span
                          key={sIdx}
                          style={{
                            backgroundColor: hex,
                            borderColor: 'rgba(20,20,19,0.16)',
                          }}
                          className="w-4 h-4 rounded-full border shadow-2xs"
                        />
                      )
                    )}
                  </div>
                  <span className="font-mono text-[8.5px] text-[#5F5F5B] tabular-nums">
                    {sys.contrast.split(' ')[0]}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* RIGHT PANEL */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: STUDIO_EASE }}
              style={{
                backgroundColor: selected.canvas,
                borderColor: selected.border,
                color: selected.ink,
              }}
              className="rounded-[16px] border p-5 sm:p-6 shadow-[0_20px_50px_-16px_rgba(20,20,19,0.1)] space-y-6"
            >
              {/* 1. System Header */}
              <div
                style={{ borderBottomColor: hexToRgba(selected.ink, 0.1) }}
                className="pb-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] uppercase">
                    <span
                      style={{
                        backgroundColor: selected.accent,
                        color: selected.accentInk,
                      }}
                      className="px-2 py-0.5 rounded-[4px] font-bold"
                    >
                      SYSTEM {selected.num}
                    </span>
                    <span style={{ color: selected.muted }}>
                      {selected.provenance}
                    </span>
                  </div>
                  <h3 className="text-[24px] sm:text-[28px] font-black tracking-[-0.04em] leading-none mt-2">
                    {selected.name}
                  </h3>
                  <p
                    style={{ color: selected.muted }}
                    className="font-mono text-[10px] tracking-[0.08em] mt-1.5"
                  >
                    {selected.specDomain}
                  </p>
                </div>

                <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1.5 shrink-0">
                  <LiquidGlassCard
                    system={selected}
                    lightPos={lightPos}
                    className="px-3 py-1 rounded-full font-mono text-[10px] font-bold tabular-nums"
                  >
                    WCAG {selected.contrast} · APCA Lc {inkApcaLc}
                  </LiquidGlassCard>
                  <TactileButton
                    onClick={() =>
                      copyText(
                        'all-hex',
                        swatchPlates
                          .map((p) => `${p.label}: ${p.hex} (${p.oklch})`)
                          .join('\n')
                      )
                    }
                    className="px-3 py-1 rounded-full bg-white/85 hover:bg-white border border-[#D2CFC5] font-mono text-[9.5px] font-semibold text-[#141413] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedId === 'all-hex' ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>
                      {copiedId === 'all-hex'
                        ? 'All Swatches Copied'
                        : copyFailedId === 'all-hex'
                          ? 'Copy failed'
                        : 'Copy All Swatch Values'}
                    </span>
                  </TactileButton>
                </div>
              </div>

              {/* 2. 6-Plate Color Swatch Grid */}
              <div>
                <div className="flex items-center justify-between mb-2.5 font-mono text-[9.5px] tracking-[0.14em] uppercase">
                  <span style={{ color: selected.muted }}>
                    COLOR PLATES &amp; TOKEN PROPERTIES
                  </span>
                  <span style={{ color: selected.muted }}>
                    CLICK PLATE TO COPY {colorFormat}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {swatchPlates.map((plate) => {
                    const displayCode =
                      colorFormat === 'OKLCH' ? plate.oklch : plate.hex;
                    const isCopied = copiedId === `plate-${plate.role}`;
                    const copyFailed = copyFailedId === `plate-${plate.role}`;

                    return (
                      <LiquidGlassCard
                        key={plate.role}
                        system={selected}
                        elevated
                        lightPos={lightPos}
                        whileHover={{ y: -2, scale: 1.015 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          copyText(`plate-${plate.role}`, displayCode)
                        }
                        className="rounded-[12px] p-3 text-left cursor-pointer flex flex-col justify-between gap-2.5"
                      >
                        <div
                          style={{
                            backgroundColor: plate.hex,
                            borderColor: hexToRgba(selected.ink, 0.14),
                          }}
                          className="w-full h-[54px] rounded-[8px] border relative flex items-end justify-between p-2"
                        >
                          <span
                            style={{
                              backgroundColor: 'rgba(255,255,255,0.88)',
                              color: '#141413',
                            }}
                            className="px-1.5 py-[1px] rounded font-mono text-[8px] font-bold"
                          >
                            {plate.ratio}
                          </span>
                          <span
                            style={{
                              backgroundColor: 'rgba(255,255,255,0.88)',
                              color: '#141413',
                            }}
                            className="px-1.5 py-[1px] rounded font-mono text-[8px] font-semibold flex items-center gap-1"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-2.5 h-2.5 text-emerald-600" />
                                Copied
                              </>
                            ) : copyFailed ? (
                              <>
                                <Copy className="w-2.5 h-2.5" />
                                Copy failed
                              </>
                            ) : (
                              <>
                                <Copy className="w-2.5 h-2.5" />
                                Copy
                              </>
                            )}
                          </span>
                        </div>

                        <div>
                          <div className="text-[12px] font-bold tracking-tight">
                            {plate.label}
                          </div>
                          <div
                            style={{ color: selected.muted }}
                            className="text-[10.5px] leading-snug mt-0.5"
                          >
                            {plate.usage}
                          </div>

                          <div
                            style={{
                              borderTopColor: hexToRgba(selected.ink, 0.08),
                            }}
                            className="mt-2 pt-2 border-t space-y-0.5 font-mono text-[9.5px]"
                          >
                            <div className="flex items-center justify-between">
                              <span style={{ color: selected.muted }}>HEX</span>
                              <span className="font-bold tabular-nums">
                                {plate.hex}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span style={{ color: selected.muted }}>
                                OKLCH
                              </span>
                              <span className="font-semibold tabular-nums">
                                {plate.oklch}
                              </span>
                            </div>
                          </div>
                        </div>
                      </LiquidGlassCard>
                    );
                  })}
                </div>
              </div>

              {/* 3. Multi-Stack Aceternity-Style Component Code Drawer */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-1 bg-white/85 p-1 rounded-[7px] border border-[#D2CFC5]">
                    {(
                      [
                        { id: 'NEXT_TSX', label: 'Next.js TSX' },
                        { id: 'REACT_JSX', label: 'React JSX' },
                        { id: 'HTML_TW', label: 'HTML + Tailwind' },
                        { id: 'CSS_VARS', label: 'CSS Variables' },
                      ] as { id: CodeStack; label: string }[]
                    ).map((st) => (
                      <TactileButton
                        key={st.id}
                        onClick={() => setCodeStack(st.id)}
                        className={`px-2.5 py-1 rounded-[5px] font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                          codeStack === st.id
                            ? 'bg-[#141413] text-white'
                            : 'text-[#5F5F5B] hover:text-[#141413]'
                        }`}
                      >
                        {st.label}
                      </TactileButton>
                    ))}
                  </div>

                  <TactileButton
                    onClick={() => copyText(`code-${codeStack}`, codeSnippet)}
                    className="px-3 py-1.5 rounded-[6px] bg-[#141413] hover:bg-[#2B2B29] text-white font-mono text-[10px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedId === `code-${codeStack}` ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>
                      {copiedId === `code-${codeStack}`
                        ? 'Copied Code'
                        : copyFailedId === `code-${codeStack}`
                          ? 'Copy failed'
                          : 'Copy Stack Code'}
                    </span>
                  </TactileButton>
                </div>

                <pre
                  style={getLiquidGlassStyle(selected, {
                    recessed: true,
                    lightPos,
                  })}
                  className="rounded-[12px] p-4 font-mono text-[11px] leading-relaxed overflow-x-auto select-all"
                >
                  <code>{codeSnippet}</code>
                </pre>
              </div>

              {/* 4. Ready-to-Use AI Design System Prompt */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 font-mono text-[9.5px] font-bold tracking-[0.14em] uppercase">
                    <Sparkles
                      style={{ color: selected.accent }}
                      className="w-3.5 h-3.5"
                    />
                    <span>AI UI GENERATION PROMPT · READY TO PASTE</span>
                  </div>

                  <TactileButton
                    onClick={() => copyText('ai-prompt', promptSnippet)}
                    style={{
                      backgroundColor: selected.accent,
                      color: selected.accentInk,
                    }}
                    className="px-3 py-1.5 rounded-[6px] font-mono text-[10px] font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === 'ai-prompt' ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>
                      {copiedId === 'ai-prompt'
                        ? 'Prompt Copied'
                        : copyFailedId === 'ai-prompt'
                          ? 'Copy failed'
                          : 'Copy UI Prompt'}
                    </span>
                  </TactileButton>
                </div>

                <div
                  style={getLiquidGlassStyle(selected, {
                    recessed: true,
                    lightPos,
                  })}
                  className="rounded-[12px] p-4 font-mono text-[11px] leading-relaxed whitespace-pre-wrap select-all"
                >
                  {promptSnippet}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 15. SUB-PAGE COMPONENT: <LightSystemsSubPage />
// ============================================================================

export function LightSystemsSubPage({
  onBackToArchive,
  initialAspect = '4:5',
  initialHideHud = false,
  routeSlug = 'light-systems',
}: LightSystemsSubPageProps) {
  const [phase, setPhase] = useState<ShowcasePhase>('INTRO');
  const [systemIndex, setSystemIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [aspect, setAspect] = useState<AspectRatio>(initialAspect);
  const [colorFormat, setColorFormat] = useState<ColorFormat>('HEX');
  const [cvdMode, setCvdMode] = useState<CvdMode>('normal');
  const [customHex, setCustomHex] = useState('#2563EB');
  const [customActive, setCustomActive] = useState(false);
  const [inspectLocked, setInspectLocked] = useState(false);
  const [hoveredRole, setHoveredRole] = useState<TokenRole | null>(null);
  const [copiedCodeType, setCopiedCodeType] = useState<'CSS_VARS' | 'NEXT_TSX' | null>(
    null
  );
  const [copyErrorMessage, setCopyErrorMessage] = useState<string | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const lightX = useMotionValue(`${INITIAL_LIGHT_POS.x * 100}%`);
  const lightY = useMotionValue(`${INITIAL_LIGHT_POS.y * 100}%`);
  const lightAngle = useMotionValue(`${getLightAngleDeg(INITIAL_LIGHT_POS)}deg`);
  const lightTopHighlight = useMotionValue(
    Math.max(0.76, Math.min(0.98, 0.96 - INITIAL_LIGHT_POS.y * 0.22)).toFixed(2)
  );
  const lightLeftHighlight = useMotionValue(
    Math.max(0.74, Math.min(0.96, 0.94 - INITIAL_LIGHT_POS.x * 0.22)).toFixed(2)
  );
  const lightPos = INITIAL_LIGHT_POS;
  const updateLightPosition = useCallback(
    (x: number, y: number) => {
      const nextX = Math.max(0, Math.min(1, x));
      const nextY = Math.max(0, Math.min(1, y));
      lightX.set(`${nextX * 100}%`);
      lightY.set(`${nextY * 100}%`);
      lightAngle.set(`${getLightAngleDeg({ x: nextX, y: nextY })}deg`);
      lightTopHighlight.set(
        Math.max(0.76, Math.min(0.98, 0.96 - nextY * 0.22)).toFixed(2)
      );
      lightLeftHighlight.set(
        Math.max(0.74, Math.min(0.96, 0.94 - nextX * 0.22)).toFixed(2)
      );
    },
    [lightAngle, lightLeftHighlight, lightTopHighlight, lightX, lightY]
  );
  const pointerActiveRef = useRef(false);

  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [pulseEnabled, setPulseEnabled] = useState(true);
  const [volume, setVolume] = useState(0.74);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [audioReady, setAudioReady] = useState(false);
  const [audioErrorMessage, setAudioErrorMessage] = useState<string | null>(null);
  const [showWatermark, setShowWatermark] = useState(true);
  const [cleanMode, setCleanMode] = useState(false);
  const [hideHud, setHideHud] = useState(initialHideHud);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [activeTab, setActiveTab] = useState<SpecimenTab>('SPEC');
  const [tabTraveling, setTabTraveling] = useState(false);
  const [activeRow, setActiveRow] = useState(0);
  const [faderTick, setFaderTick] = useState(SYSTEMS[0].faderStart);
  const [toggleOn, setToggleOn] = useState(false);
  const [ctaPressed, setCtaPressed] = useState(false);
  const [ctaApplied, setCtaApplied] = useState(false);
  const [elevateAccent, setElevateAccent] = useState(false);
  const [copiedKey, setCopiedKey] = useState<TokenRole | null>(null);
  const [curtain, setCurtain] = useState<{
    key: number;
    canvas: string;
    accent: string;
  } | null>(null);
  const [finaleFocus, setFinaleFocus] = useState(0);

  const engineRef = useRef<LiquidGlassSoundEngine | null>(null);
  if (engineRef.current == null) {
    engineRef.current = new LiquidGlassSoundEngine();
  }
  const audioEnabledRef = useRef(audioEnabled);
  const audioResumePromiseRef = useRef<Promise<void> | null>(null);

  const unlockAudio = useCallback(async () => {
    if (!audioEnabledRef.current) return;
    const ctx = engineRef.current?.unlock();
    if (!ctx) {
      setAudioErrorMessage(
        'Audio is unavailable in this browser. Check browser support and permissions.'
      );
      return;
    }
    const isAudioRunning = () => ctx.state === 'running';
    if (isAudioRunning()) {
      setAudioReady(true);
      setAudioErrorMessage(null);
      return;
    }
    if (!audioResumePromiseRef.current) {
      audioResumePromiseRef.current = ctx.resume();
    }
    try {
      await audioResumePromiseRef.current;
      if (!audioEnabledRef.current) return;
      if (isAudioRunning()) {
        setAudioReady(true);
        setAudioErrorMessage(null);
      } else {
        setAudioErrorMessage('Audio could not be started. Try again.');
      }
    } catch {
      if (!audioEnabledRef.current) return;
      setAudioErrorMessage(
        'Audio could not be started. Check browser permissions and try again.'
      );
    } finally {
      audioResumePromiseRef.current = null;
    }
  }, []);

  const toggleAudio = useCallback(async () => {
    if (audioReady) {
      audioEnabledRef.current = false;
      setAudioEnabled(false);
      setAudioReady(false);
      setAudioErrorMessage(null);
      const engine = engineRef.current;
      if (engine) {
        try {
          await engine.suspend();
        } catch {
          audioEnabledRef.current = true;
          setAudioEnabled(true);
          setAudioReady(true);
          setAudioErrorMessage('Audio could not be disabled. Try again.');
        }
      }
      return;
    }

    audioEnabledRef.current = true;
    setAudioEnabled(true);
    setAudioErrorMessage(null);
    await unlockAudio();
  }, [audioReady, unlockAudio]);

  const allSystems = useMemo(() => {
    if (!customActive) return SYSTEMS;
    return [...SYSTEMS, buildCustomSystem(customHex)];
  }, [customActive, customHex]);

  const safeIndex = Math.min(systemIndex, allSystems.length - 1);
  const firedBeatsRef = useRef<Set<string>>(new Set());
  const activeSystem = allSystems[safeIndex];
  const { width: stageWidth, height: stageHeight } = ASPECT_MAP[aspect];
  const isCompact = aspect === '16:9';
  const focusRole = hoveredRole || (inspectLocked ? 'accent' : null);

  const resetLiveSpecimen = useCallback((system: LightSystem) => {
    setActiveTab('SPEC');
    setTabTraveling(false);
    setActiveRow(0);
    setFaderTick(system.faderStart);
    setToggleOn(false);
    setCtaApplied(false);
    setCtaPressed(false);
    setElevateAccent(false);
  }, []);

  // Smooth scroll listener for Floating Scroll-to-Top button
  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, [prefersReducedMotion]);

  const scrollToTop = useCallback(() => {
    unlockAudio();
    engineRef.current?.playFrostedSlide(-1);
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [prefersReducedMotion, unlockAudio]);

  const triggerTabJump = useCallback(
    (nextTab: SpecimenTab, prevTab: SpecimenTab) => {
      const dist = Math.max(
        1,
        Math.abs(TABS.indexOf(nextTab) - TABS.indexOf(prevTab))
      );
      setActiveTab(nextTab);
      setTabTraveling(true);
      const pitch = dist > 1 ? 1.06 : 1.24;
      engineRef.current?.playGlassClink(pitch);
      setTimeout(() => setTabTraveling(false), 260);
    },
    []
  );

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    let rafId: number;
    const orbit = (now: number) => {
      if (!pointerActiveRef.current) {
        const t = now * 0.00055 * speed;
        updateLightPosition(
          0.5 + Math.cos(t) * 0.34,
          0.36 + Math.sin(t * 0.85) * 0.24
        );
      }
      rafId = requestAnimationFrame(orbit);
    };
    rafId = requestAnimationFrame(orbit);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, prefersReducedMotion, speed, updateLightPosition]);

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerActiveRef.current = true;
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      updateLightPosition(x, y);
    },
    [updateLightPosition]
  );

  const handleStagePointerLeave = useCallback(() => {
    pointerActiveRef.current = false;
  }, []);

  const fireCurtain = useCallback((sys: LightSystem) => {
    setCurtain({
      key: Date.now() + Math.random(),
      canvas: sys.canvas,
      accent: sys.accent,
    });
  }, []);

  useEffect(() => {
    engineRef.current?.setConfig({
      sfxEnabled,
      pulseEnabled,
      audioEnabled,
      masterVolume: volume,
      isPlaying,
      speed,
      rootHz: activeSystem.rootHz,
    });
  }, [
    sfxEnabled,
    pulseEnabled,
    audioEnabled,
    volume,
    isPlaying,
    speed,
    activeSystem.rootHz,
    audioReady,
  ]);

  useEffect(() => {
    const engine = engineRef.current ?? new LiquidGlassSoundEngine();
    engineRef.current = engine;
    const onFirstGesture = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-audio-toggle]')) {
        return;
      }
      void unlockAudio();
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true });
    window.addEventListener('keydown', onFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      engine.destroy();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, [unlockAudio]);

  useEffect(() => {
    firedBeatsRef.current.clear();
    const audio = engineRef.current;
    if (!audio) return;

    if (phase === 'LIVE') {
      audio.setPulseDuck(1.0, 0.1);
      audio.playFrostedSlide(1);
      audio.playGlassClink(1.0 + safeIndex * 0.03);
      audio.playHarmonicChime(activeSystem.rootHz);
    } else if (phase === 'FINALE') {
      audio.setPulseDuck(0.25, 0.35);
      const timers = allSystems.map((_, idx) =>
        setTimeout(
          () => audio.playFinaleCascade(idx, allSystems.length),
          50 + idx * 65
        )
      );
      return () => timers.forEach(clearTimeout);
    } else {
      audio.setPulseDuck(0.7, 0.12);
    }
  }, [phase, safeIndex, activeSystem.rootHz, allSystems]);

  useEffect(() => {
    if (phase !== 'FINALE' || !isPlaying) return;
    const id = setInterval(() => {
      setFinaleFocus((prev) => {
        const next = (prev + 1) % allSystems.length;
        engineRef.current?.playGlassClink(0.95 + next * 0.04);
        return next;
      });
    }, Math.round(1400 / speed));
    return () => clearInterval(id);
  }, [phase, isPlaying, speed, allSystems.length]);

  useEffect(() => {
    if (!isPlaying) return;

    let rafId: number;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime) * speed;
      lastTime = now;
      elapsed += dt;

      if (phase === 'INTRO') {
        const p = Math.min(1, elapsed / BASE_INTRO_MS);
        setProgress(p);

        if (p >= 0.28 && p < 0.72) {
          const count = allSystems.length;
          const noteIdx = Math.min(
            count - 1,
            Math.floor(((p - 0.28) / 0.36) * count)
          );
          const key = `riffle-${noteIdx}`;
          if (!firedBeatsRef.current.has(key)) {
            firedBeatsRef.current.add(key);
            engineRef.current?.playPaperRiffle(noteIdx, count);
          }
        }

        if (p >= 0.76 && !firedBeatsRef.current.has('intro-shutter')) {
          firedBeatsRef.current.add('intro-shutter');
          engineRef.current?.playOpticalShutter();
        }

        if (p >= 0.84 && !firedBeatsRef.current.has('intro-curtain')) {
          firedBeatsRef.current.add('intro-curtain');
          fireCurtain(allSystems[0]);
        }

        if (p >= 1) {
          setSystemIndex(0);
          resetLiveSpecimen(allSystems[0]);
          setPhase('LIVE');
          setProgress(0);
          return;
        }
      } else if (phase === 'LIVE') {
        const p = Math.min(1, elapsed / BASE_SYSTEM_MS);
        setProgress(p);

        if (p >= 0.12 && !firedBeatsRef.current.has('fader')) {
          firedBeatsRef.current.add('fader');
          setFaderTick(activeSystem.faderEnd);
          engineRef.current?.playRotaryRatchet(activeSystem.faderStart);
        }

        if (p >= 0.29 && !firedBeatsRef.current.has('ledger-1')) {
          firedBeatsRef.current.add('ledger-1');
          triggerTabJump('TOKENS', 'SPEC');
          setActiveRow(1);
        }
        if (p >= 0.4 && !firedBeatsRef.current.has('ledger-2')) {
          firedBeatsRef.current.add('ledger-2');
          setActiveRow(2);
        }

        if (p >= 0.5 && !firedBeatsRef.current.has('toggle-on')) {
          firedBeatsRef.current.add('toggle-on');
          setToggleOn(true);
          engineRef.current?.playMicroSwitch(true);
        }
        if (p >= 0.58 && !firedBeatsRef.current.has('cta-press')) {
          firedBeatsRef.current.add('cta-press');
          setCtaPressed(true);
          setCtaApplied(true);
          engineRef.current?.playMicroSwitch(true);
          engineRef.current?.playGlassClink(1.32);
          setTimeout(() => setCtaPressed(false), 95);
        }

        if (p >= 0.73 && !firedBeatsRef.current.has('accent-lift')) {
          firedBeatsRef.current.add('accent-lift');
          setActiveRow(3);
          setElevateAccent(true);
          engineRef.current?.playFrostedSlide(1);
          engineRef.current?.playGlassClink(1.42);
        }
        if (p >= 0.91 && !firedBeatsRef.current.has('accent-drop')) {
          firedBeatsRef.current.add('accent-drop');
          setElevateAccent(false);
        }

        if (p >= 1) {
          if (safeIndex >= allSystems.length - 1) {
            setFinaleFocus(0);
            setPhase('FINALE');
            setProgress(0);
          } else {
            const nextIdx = safeIndex + 1;
            fireCurtain(allSystems[nextIdx]);
            resetLiveSpecimen(allSystems[nextIdx]);
            setSystemIndex(nextIdx);
            setProgress(0);
          }
          return;
        }
      } else if (phase === 'FINALE') {
        const p = Math.min(1, elapsed / FINALE_MS);
        setProgress(p);
        if (p >= 1) {
          setSystemIndex(0);
          setFinaleFocus(0);
          setPhase('INTRO');
          setProgress(0);
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    phase,
    safeIndex,
    allSystems,
    isPlaying,
    speed,
    fireCurtain,
    triggerTabJump,
    resetLiveSpecimen,
    activeSystem.faderEnd,
    activeSystem.faderStart,
  ]);

  const handleCopyToken = useCallback(
    async (role: TokenRole, value: string) => {
      unlockAudio();
      engineRef.current?.playGlassClink(1.26);
      try {
        await copyToClipboard(value);
      } catch {
        setCopiedKey(null);
        setCopyErrorMessage(
          'Could not copy to the clipboard. Check browser permissions and try again.'
        );
        return;
      }
      setCopyErrorMessage(null);
      setCopiedKey(role);
      setTimeout(
        () => setCopiedKey((current) => (current === role ? null : current)),
        1000
      );
    },
    [unlockAudio]
  );

  const handleCopyCode = useCallback(
    async (type: 'CSS_VARS' | 'NEXT_TSX') => {
      unlockAudio();
      engineRef.current?.playGlassClink(1.36);
      const payload = buildMultiStackCode(activeSystem, type, colorFormat);
      try {
        await copyToClipboard(payload);
      } catch {
        setCopiedCodeType(null);
        setCopyErrorMessage(
          'Could not copy to the clipboard. Check browser permissions and try again.'
        );
        return;
      }
      setCopyErrorMessage(null);
      setCopiedCodeType(type);
      setTimeout(
        () =>
          setCopiedCodeType((current) => (current === type ? null : current)),
        1100
      );
    },
    [activeSystem, colorFormat, unlockAudio]
  );

  const jumpToSystem = useCallback(
    (idx: number) => {
      unlockAudio();
      const clamped = Math.max(0, Math.min(allSystems.length - 1, idx));
      fireCurtain(allSystems[clamped]);
      resetLiveSpecimen(allSystems[clamped]);
      setSystemIndex(clamped);
      setPhase('LIVE');
      setProgress(0);
    },
    [allSystems, fireCurtain, resetLiveSpecimen, unlockAudio]
  );

  const goIntro = useCallback(() => {
    unlockAudio();
    engineRef.current?.playOpticalShutter();
    setSystemIndex(0);
    setPhase('INTRO');
    setProgress(0);
    setIsPlaying(true);
  }, [unlockAudio]);

  const goFinale = useCallback(() => {
    unlockAudio();
    setFinaleFocus(0);
    setPhase('FINALE');
    setProgress(0);
  }, [unlockAudio]);

  const goNext = useCallback(() => {
    unlockAudio();
    setProgress(0);
    if (phase === 'FINALE') {
      goIntro();
    } else if (phase === 'INTRO') {
      jumpToSystem(0);
    } else if (safeIndex >= allSystems.length - 1) {
      setFinaleFocus(0);
      setPhase('FINALE');
    } else {
      jumpToSystem(safeIndex + 1);
    }
  }, [phase, safeIndex, allSystems.length, goIntro, jumpToSystem, unlockAudio]);

  const goPrev = useCallback(() => {
    unlockAudio();
    setProgress(0);
    if (phase === 'FINALE') {
      jumpToSystem(allSystems.length - 1);
    } else if (phase === 'INTRO' || safeIndex <= 0) {
      setFinaleFocus(0);
      setPhase('FINALE');
    } else {
      jumpToSystem(safeIndex - 1);
    }
  }, [phase, safeIndex, allSystems.length, jumpToSystem, unlockAudio]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'))
        return;
      if (e.code === 'Space') {
        e.preventDefault();
        unlockAudio();
        setIsPlaying((p) => !p);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'r' || e.key === 'R') {
        goIntro();
      } else if (e.key === 'h' || e.key === 'H') {
        setHideHud((h) => !h);
      } else if (e.key === 'c' || e.key === 'C') {
        setCleanMode((c) => !c);
      } else if (e.key === 'Escape') {
        setCleanMode(false);
        setHideHud(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, goIntro, unlockAudio]);

  const rootStyle: MotionStyle & Record<`--${string}`, MotionValue<string>> = {
    '--light-x': lightX,
    '--light-y': lightY,
    '--light-angle': lightAngle,
    '--light-top-highlight': lightTopHighlight,
    '--light-left-highlight': lightLeftHighlight,
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        style={rootStyle}
        className="light-systems-showcase min-h-screen w-full text-[#141413] overflow-x-hidden relative selection:bg-[#DCD9D0] scroll-smooth"
      >
      {/* Hidden SVG Color-Vision Deficiency (CVD) Accessibility Filter Matrices */}
      <svg className="sr-only" aria-hidden="true">
        <defs>
          <filter id="cvd-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cvd-tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cvd-achromatopsia">
            <feColorMatrix
              type="matrix"
              values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      {/* FIRST VIEWPORT: CENTERED MOTION STAGE + STUDIO HUD */}
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 relative">
        {!cleanMode && !hideHud && (
          <div className="absolute top-3.5 left-4 right-4 z-40 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2 pointer-events-auto">
              {onBackToArchive && (
                <TactileButton
                  onClick={onBackToArchive}
                  className="px-2.5 py-1 rounded-[2px] bg-white border border-[#D2CFC5] font-mono text-[10px] font-semibold text-[#141413] hover:bg-[#EAE8E1] flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3 h-3" />
                  <span>Archive</span>
                </TactileButton>
              )}
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-white/90 border border-[#D2CFC5] font-mono text-[9.5px] text-[#5F5F5B]">
                <span>/experiments/</span>
                <span className="font-bold text-[#141413]">{routeSlug}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pointer-events-auto">
              <TactileButton
                onClick={toggleAudio}
                data-audio-toggle
                aria-pressed={audioReady}
                title={audioReady ? 'Disable audio' : 'Enable audio'}
                className="px-2.5 py-1 rounded-[2px] bg-white border border-[#D2CFC5] font-mono text-[10px] text-[#5F5F5B] hover:text-[#141413] hover:border-[#141413] flex items-center gap-1.5 cursor-pointer"
              >
                {audioReady ? (
                  <VolumeX className="w-3 h-3" />
                ) : (
                  <Volume2 className="w-3 h-3" />
                )}
                <span>{audioReady ? 'Disable Audio' : 'Enable Audio'}</span>
              </TactileButton>
              <TactileButton
                onClick={() => scrollToSection('color-templates-library')}
                className="px-2.5 py-1 rounded-[2px] bg-white border border-[#D2CFC5] font-mono text-[9.5px] font-semibold text-[#141413] hover:bg-[#EAE8E1] flex items-center gap-1 cursor-pointer"
              >
                <span>Tokens &amp; Stack Code</span>
                <ArrowDown className="w-3 h-3" />
              </TactileButton>
              <TactileButton
                onClick={() => scrollToSection('ui-examples-gallery')}
                className="hidden sm:flex px-2.5 py-1 rounded-[2px] bg-white border border-[#D2CFC5] font-mono text-[9.5px] font-semibold text-[#141413] hover:bg-[#EAE8E1] items-center gap-1 cursor-pointer"
              >
                <Layers className="w-3 h-3" />
                <span>6 UI Examples</span>
              </TactileButton>
              <span className="hidden md:inline-block px-2 py-1 rounded-[2px] bg-white/80 border border-[#D2CFC5] font-mono text-[9px] text-[#5F5F5B]">
                H · Hide HUD
              </span>
            </div>
          </div>
        )}

        {cleanMode && (
          <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
            <TactileButton
              onClick={() => setCleanMode(false)}
              className="px-3 py-1 rounded-[2px] bg-white border border-[#D2CFC5] text-[10px] font-mono text-[#5F5F5B] opacity-25 hover:opacity-100 transition-opacity cursor-pointer"
            >
              Press C or Esc to exit
            </TactileButton>
          </div>
        )}

        {!cleanMode && hideHud && (
          <button
            type="button"
            onClick={() => setHideHud(false)}
            className="fixed top-4 right-4 z-50 px-3 py-1 rounded-[2px] bg-white border border-[#D2CFC5] text-[10px] font-mono text-[#5F5F5B] opacity-0 hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
          >
            Press H or Esc to show HUD
          </button>
        )}

        {/* Centered Architectural Stage Frame */}
        <motion.div
          layout
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          animate={{ width: stageWidth, height: stageHeight }}
          transition={{ layout: SNAP_SPRING }}
          style={{
            maxHeight: cleanMode ? '92vh' : 'calc(100vh - 116px)',
            maxWidth: '94vw',
            filter: cvdMode === 'normal' ? 'none' : `url(#cvd-${cvdMode})`,
          }}
          className={`relative overflow-hidden shrink-0 ${
            cleanMode
              ? 'rounded-none border-0'
              : 'rounded-[14px] border border-[#C7C4BA] shadow-[0_20px_50px_-14px_rgba(20,20,19,0.12)]'
          }`}
        >
          <ProportionalAccentCurtain curtain={curtain} />

          <AnimatePresence mode="wait">
            {phase === 'INTRO' ? (
              <ArchivalSwatchFanIntro
                key="intro"
                systems={allSystems}
                progress={progress}
                compact={isCompact}
                lightPos={lightPos}
              />
            ) : phase === 'FINALE' ? (
              <DiagonalContactSheetFinale
                key="finale"
                systems={allSystems}
                onSelectSystem={jumpToSystem}
                onReplay={goIntro}
                aspect={aspect}
                cleanMode={cleanMode}
                focusIndex={finaleFocus}
                lightPos={lightPos}
              />
            ) : (
              <LiveArchitecturalSpecimen
                key="live"
                system={activeSystem}
                totalCount={allSystems.length}
                progress={progress}
                activeTab={activeTab}
                tabTraveling={tabTraveling}
                onSelectTab={(t) => {
                  unlockAudio();
                  engineRef.current?.playFrostedSlide(1);
                  triggerTabJump(t, activeTab);
                }}
                activeRow={activeRow}
                onSelectRow={(r) => {
                  unlockAudio();
                  engineRef.current?.playGlassClink(1.08 + r * 0.05);
                  setActiveRow(r);
                }}
                faderTick={faderTick}
                onChangeFader={(val) => {
                  unlockAudio();
                  engineRef.current?.playRotaryDetent(val);
                  setFaderTick(val);
                }}
                toggleOn={toggleOn}
                onToggleSwitch={() => {
                  unlockAudio();
                  const next = !toggleOn;
                  engineRef.current?.playMicroSwitch(next);
                  setToggleOn(next);
                }}
                ctaApplied={ctaApplied}
                ctaPressed={ctaPressed}
                onPressCta={() => {
                  unlockAudio();
                  engineRef.current?.playMicroSwitch(true);
                  engineRef.current?.playGlassClink(1.34);
                  setCtaPressed(true);
                  setCtaApplied((v) => !v);
                  setTimeout(() => setCtaPressed(false), 95);
                }}
                elevateAccent={elevateAccent}
                onCopyToken={handleCopyToken}
                copiedKey={copiedKey}
                colorFormat={colorFormat}
                focusRole={focusRole}
                setHoveredRole={setHoveredRole}
                lightPos={lightPos}
                aspect={aspect}
              />
            )}
          </AnimatePresence>

          {showWatermark && (
            <div className="absolute bottom-1 right-3 z-30 font-mono text-[8px] text-[#141413] opacity-30 pointer-events-none select-none">
              @Avishekk_
            </div>
          )}
        </motion.div>

        {/* Matte White Physical Hardware Studio Dock */}
        {!cleanMode && !hideHud && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-[4px] bg-white border border-[#D2CFC5] px-2.5 py-1.5 flex flex-wrap items-center justify-center gap-1.5 max-w-[96vw]"
          >
            <TactileButton
              onClick={goPrev}
              title="Previous (←)"
              className="p-1.5 rounded-[2px] text-[#5F5F5B] hover:text-[#141413] hover:bg-[#EFEFED] cursor-pointer"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </TactileButton>

            <TactileButton
              onClick={() => {
                unlockAudio();
                setIsPlaying((p) => !p);
              }}
              title="Play / Pause (Space)"
              className="p-1.5 rounded-[2px] bg-[#141413] text-white hover:bg-[#2B2B29] cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
            </TactileButton>

            <TactileButton
              onClick={goNext}
              title="Next (→)"
              className="p-1.5 rounded-[2px] text-[#5F5F5B] hover:text-[#141413] hover:bg-[#EFEFED] cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </TactileButton>

            <TactileButton
              onClick={goIntro}
              title="Intro (R)"
              className={`px-2 py-1 rounded-[2px] font-mono text-[10px] flex items-center gap-1 cursor-pointer ${
                phase === 'INTRO'
                  ? 'bg-[#EAE8E1] text-[#141413] font-semibold'
                  : 'text-[#5F5F5B] hover:text-[#141413] hover:bg-[#EFEFED]'
              }`}
            >
              <Columns className="w-3 h-3" />
              <span>Intro</span>
            </TactileButton>

            <TactileButton
              onClick={goFinale}
              title="Finale"
              className={`px-2 py-1 rounded-[2px] font-mono text-[10px] flex items-center gap-1 cursor-pointer ${
                phase === 'FINALE'
                  ? 'bg-[#EAE8E1] text-[#141413] font-semibold'
                  : 'text-[#5F5F5B] hover:text-[#141413] hover:bg-[#EFEFED]'
              }`}
            >
              <LayoutGrid className="w-3 h-3" />
              <span>Finale</span>
            </TactileButton>

            <div className="w-[1px] h-4 bg-[#E2E0D8] mx-0.5" />

            <div className="flex items-center bg-[#F4F3EE] rounded-[2px] p-0.5 border border-[#E2E0D8]">
              {(['4:5', '9:16', '1:1', '16:9'] as AspectRatio[]).map((ratio) => (
                <TactileButton
                  key={ratio}
                  onClick={() => setAspect(ratio)}
                  className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono cursor-pointer ${
                    aspect === ratio
                      ? 'bg-white text-[#141413] font-bold border border-[#D2CFC5]'
                      : 'text-[#5F5F5B] hover:text-[#141413]'
                  }`}
                >
                  {ratio}
                </TactileButton>
              ))}
            </div>

            <div className="flex items-center bg-[#F4F3EE] rounded-[2px] p-0.5 border border-[#E2E0D8]">
              {[0.75, 1, 1.25].map((s) => (
                <TactileButton
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono cursor-pointer ${
                    speed === s
                      ? 'bg-white text-[#141413] font-bold border border-[#D2CFC5]'
                      : 'text-[#5F5F5B] hover:text-[#141413]'
                  }`}
                >
                  {s}x
                </TactileButton>
              ))}
            </div>

            <div className="w-[1px] h-4 bg-[#E2E0D8] mx-0.5" />

            <TactileButton
              onClick={() => setColorFormat((f) => (f === 'HEX' ? 'OKLCH' : 'HEX'))}
              title="Toggle HEX / OKLCH"
              className="px-2 py-1 rounded-[2px] bg-[#F4F3EE] border border-[#E2E0D8] font-mono text-[10px] font-semibold text-[#141413] hover:bg-[#EAE8E1] cursor-pointer"
            >
              {colorFormat}
            </TactileButton>

            <TactileButton
              onClick={() => setInspectLocked((v) => !v)}
              title="Toggle Role Inspection"
              className={`px-2 py-1 rounded-[2px] border font-mono text-[10px] font-medium flex items-center gap-1 cursor-pointer ${
                inspectLocked
                  ? 'bg-[#141413] border-[#141413] text-white'
                  : 'bg-[#F4F3EE] border-[#E2E0D8] text-[#5F5F5B] hover:text-[#141413]'
              }`}
            >
              <Scan className="w-3 h-3" />
              <span>Inspect</span>
            </TactileButton>

            <TactileButton
              onClick={() => handleCopyCode('CSS_VARS')}
              title="Copy :root CSS"
              className="px-2 py-1 rounded-[2px] bg-[#F4F3EE] border border-[#E2E0D8] font-mono text-[10px] font-medium text-[#141413] hover:bg-[#EAE8E1] flex items-center gap-1 cursor-pointer"
            >
              {copiedCodeType === 'CSS_VARS' ? (
                <Check className="w-3 h-3" />
              ) : (
                <Code2 className="w-3 h-3" />
              )}
              <span>{copiedCodeType === 'CSS_VARS' ? 'Copied' : 'Copy CSS'}</span>
            </TactileButton>

            <TactileButton
              onClick={() => handleCopyCode('NEXT_TSX')}
              title="Copy Next.js TSX Component"
              className="px-2 py-1 rounded-[2px] bg-[#F4F3EE] border border-[#E2E0D8] font-mono text-[10px] font-medium text-[#141413] hover:bg-[#EAE8E1] flex items-center gap-1 cursor-pointer"
            >
              {copiedCodeType === 'NEXT_TSX' ? (
                <Check className="w-3 h-3" />
              ) : (
                <Code2 className="w-3 h-3" />
              )}
              <span>{copiedCodeType === 'NEXT_TSX' ? 'Copied' : 'Copy TSX'}</span>
            </TactileButton>

            <div
              title="Simulate Color-Vision Deficiency"
              className="flex items-center bg-[#F4F3EE] rounded-[2px] p-0.5 border border-[#E2E0D8]"
            >
              <Eye className="w-3 h-3 text-[#5F5F5B] mx-1" />
              {CVD_MODES.map((m) => (
                <TactileButton
                  key={m.id}
                  onClick={() => setCvdMode(m.id)}
                  className={`px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-mono cursor-pointer ${
                    cvdMode === m.id
                      ? 'bg-white text-[#141413] font-bold border border-[#D2CFC5]'
                      : 'text-[#5F5F5B] hover:text-[#141413]'
                  }`}
                >
                  {m.short}
                </TactileButton>
              ))}
            </div>

            <div className="flex items-center bg-[#F4F3EE] rounded-[2px] px-1.5 py-0.5 border border-[#E2E0D8] gap-1">
              <TactileButton
                onClick={() => {
                  unlockAudio();
                  setCustomActive(true);
                  const customSystem = buildCustomSystem(customHex);
                  fireCurtain(customSystem);
                  resetLiveSpecimen(customSystem);
                  setSystemIndex(SYSTEMS.length);
                  setPhase('LIVE');
                  setProgress(0);
                }}
                title="Activate 09 — Custom HEX System"
                className={`px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-mono flex items-center gap-0.5 cursor-pointer ${
                  customActive && safeIndex === SYSTEMS.length
                    ? 'bg-[#141413] text-white font-bold'
                    : 'text-[#141413] hover:bg-white'
                }`}
              >
                <Plus className="w-2.5 h-2.5" />
                <span>09</span>
              </TactileButton>
              <input
                type="text"
                value={customHex}
                maxLength={7}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomHex(val);
                  const normalizedHex = normalizeHexColor(val);
                  if (normalizedHex) {
                    setCustomActive(true);
                    const customSystem = buildCustomSystem(normalizedHex);
                    resetLiveSpecimen(customSystem);
                    setSystemIndex(SYSTEMS.length);
                    setPhase('LIVE');
                  }
                }}
                aria-label="Custom Accent HEX"
                placeholder="#2563EB"
                className="w-[58px] bg-white border border-[#D2CFC5] rounded-[2px] px-1 py-0.5 font-mono text-[9.5px] text-[#141413] uppercase focus:outline-none"
              />
            </div>

            <div className="w-[1px] h-4 bg-[#E2E0D8] mx-0.5" />

            <div className="flex items-center gap-1 bg-[#F4F3EE] rounded-[2px] px-1.5 py-0.5 border border-[#E2E0D8]">
              <TactileButton
                onClick={() => {
                  unlockAudio();
                  setSfxEnabled((s) => !s);
                }}
                title="Toggle Foley SFX"
                className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono flex items-center gap-1 cursor-pointer ${
                  sfxEnabled
                    ? 'bg-white text-[#141413] font-bold border border-[#D2CFC5]'
                    : 'text-[#5F5F5B] hover:text-[#141413]'
                }`}
              >
                {sfxEnabled ? (
                  <Volume2 className="w-3 h-3" />
                ) : (
                  <VolumeX className="w-3 h-3" />
                )}
                <span>SFX</span>
              </TactileButton>

              <TactileButton
                onClick={() => {
                  unlockAudio();
                  setPulseEnabled((p) => !p);
                }}
                title="Toggle 114 BPM Felt Pulse"
                className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono flex items-center gap-1 cursor-pointer ${
                  pulseEnabled
                    ? 'bg-white text-[#141413] font-bold border border-[#D2CFC5]'
                    : 'text-[#5F5F5B] hover:text-[#141413]'
                }`}
              >
                <Music className="w-3 h-3" />
                <span>Pulse</span>
              </TactileButton>

              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => {
                  unlockAudio();
                  setVolume(parseFloat(e.target.value));
                }}
                aria-label="Master Volume"
                className="w-11 h-1 accent-[#141413] cursor-pointer mx-0.5"
              />

              <AudioActivityMeter
                engineRef={engineRef}
                active={
                  audioEnabled &&
                  audioReady &&
                  isPlaying &&
                  (sfxEnabled || pulseEnabled) &&
                  volume > 0
                }
              />
            </div>

            <TactileButton
              onClick={() => setShowWatermark((w) => !w)}
              title="Toggle @Avishekk_ Watermark"
              className={`p-1.5 rounded-[2px] border cursor-pointer ${
                showWatermark
                  ? 'bg-[#EAE8E1] border-[#C7C4BA] text-[#141413]'
                  : 'bg-[#F4F3EE] border-[#E2E0D8] text-[#5F5F5B] hover:text-[#141413]'
              }`}
            >
              <AtSign className="w-3.5 h-3.5" />
            </TactileButton>

            <TactileButton
              onClick={() => setCleanMode(true)}
              title="Clean Mode (C / Esc)"
              className="p-1.5 rounded-[2px] bg-[#F4F3EE] border border-[#E2E0D8] text-[#5F5F5B] hover:text-[#141413] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </TactileButton>

            <TactileButton
              onClick={() => setHideHud(true)}
              title="Hide Controls HUD (H)"
              className="p-1.5 rounded-[2px] bg-[#F4F3EE] border border-[#E2E0D8] text-[#5F5F5B] hover:text-[#141413] cursor-pointer"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </TactileButton>
          </motion.div>
        )}
      </div>

      {/* SECOND SCROLL SECTION: SPLIT 8-SYSTEM SELECTOR + MULTI-STACK CODE & PROMPT */}
      {!cleanMode && (
        <>
          <ColorTemplatesExplorer
            systems={allSystems}
            selectedIndex={safeIndex}
            onSelectSystem={(idx) => {
              setIsPlaying(false);
              jumpToSystem(idx);
            }}
            colorFormat={colorFormat}
            onToggleColorFormat={() =>
              setColorFormat((f) => (f === 'HEX' ? 'OKLCH' : 'HEX'))
            }
            onPlayClink={() => {
              unlockAudio();
              engineRef.current?.playGlassClink(1.28);
            }}
            lightPos={lightPos}
          />

          {/* THIRD & FOURTH SCROLL SECTIONS: LAZY-LOADED WITH SHIMMER SKELETON UI */}
          <Suspense fallback={<GlassGallerySkeleton system={activeSystem} />}>
            <LazySixExamplesAndDevGuide
              selected={activeSystem}
              lightPos={lightPos}
              onPlayClink={() => {
                unlockAudio();
                engineRef.current?.playGlassClink(1.3);
              }}
            />
          </Suspense>
        </>
      )}

      {(copyErrorMessage || audioErrorMessage) && (
        <div
          role="alert"
          className="fixed bottom-6 left-6 z-[60] flex max-w-[min(90vw,28rem)] items-center gap-3 rounded-lg border border-[#C8281E] bg-white px-4 py-3 font-mono text-xs text-[#141413] shadow-lg"
        >
          <span>{audioErrorMessage || copyErrorMessage}</span>
          <button
            type="button"
            onClick={() => {
              setCopyErrorMessage(null);
              setAudioErrorMessage(null);
            }}
            className="shrink-0 font-bold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* FLOATING BOTTOM-RIGHT SMOOTH SCROLL-TO-TOP BUTTON */}
      <AnimatePresence>
        {showScrollTop && !cleanMode && (
          <motion.button
            type="button"
            aria-label="Scroll to top"
            onClick={scrollToTop}
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            whileHover={{ y: -3, scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            transition={BUTTON_SPRING}
            style={{
              ...getLiquidGlassStyle(activeSystem, {
                elevated: true,
                lightPos,
              }),
              color: activeSystem.ink,
            }}
            className="fixed bottom-6 right-6 z-50 px-3.5 py-2.5 rounded-full font-mono text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5 cursor-pointer shadow-lg"
          >
            <ArrowUp
              style={{ color: activeSystem.accent }}
              className="w-3.5 h-3.5"
            />
            <span>Top</span>
          </motion.button>
        )}
      </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
}

export default LightSystemsSubPage;