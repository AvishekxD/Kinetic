"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ==========================================
// 1. TYPES & INTERFACES
// ==========================================
export type SequenceMode = "single" | "storyboard" | "wordReveal" | "charReveal";
export type MorphSpeed = "everyCut" | "subBeat" | "hyper";
export type FontPoolCount = 12 | 24 | 36 | 48;
export type BgZoomMode =
  | "alternating"
  | "vertigoIn"
  | "pulse"
  | "randomJump"
  | "kenBurnsIn"
  | "kenBurnsOut"
  | "crashSnap"
  | "handheldDrift"
  | "pendulumSwing"
  | "off";
export type AspectRatio = "16:9" | "9:16" | "1:1";
export type ExportResolution = "1080p" | "1440p";
export type PaperStockKey =
  | "classicNewsprint"
  | "ninetiesTabloid"
  | "warmCream"
  | "sunBleached"
  | "coldPressRag"
  | "darkNoir"
  | "blueprint"
  | "crimsonNoir";
export type ThemeOverlayKey =
  | "none"
  | "bloodStains"
  | "ninetiesRetro"
  | "crimeEvidence"
  | "coffeeWater"
  | "burntEdges"
  | "filmDust"
  | "vhsGlitch"
  | "halftoneDots"
  | "midnightNoir";
export type LayoutKey =
  | "cycleAll"
  | "threeTier"
  | "multiColumn"
  | "ninetiesFront"
  | "courtBrief"
  | "bookManifesto"
  | "clippingsCollage"
  | "wireService"
  | "stockLedger"
  | "policeBlotter"
  | "academicJournal"
  | "classifiedAds"
  | "dictionaryEntry"
  | "screenplay"
  | "punkZine";
export type FoldStyleKey =
  | "cycleAll"
  | "horizontal"
  | "crossQuarter"
  | "accordion"
  | "triFold"
  | "diagonal"
  | "crumpled"
  | "none";
export type UnderlineStyleKey = "boxHighlight" | "thickMarker" | "doubleEditorial" | "handPen" | "none";
export type StrikeStyleKey = "bgCrossOut" | "singleSlash" | "doubleCross" | "none";
export type StudioTabKey = "story" | "print" | "props" | "audio";
export type CanvasToolMode = "none" | "pen" | "highlighter" | "pinPhoto" | "pinStamp";
export type TextCaseStyle = "uppercase" | "lowercase" | "preserve" | "mixedItalic";
export type FoleyStyle = "classic" | "shutter" | "stamp" | "paper" | "random";

interface CustomPhotoCutout {
  id: string;
  name: string;
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

type FoleyVariant = Exclude<FoleyStyle, "random">;

const FOLEY_VARIANTS: FoleyVariant[] = ["classic", "shutter", "stamp", "paper"];

const resolveFoleyVariant = (style: FoleyStyle): FoleyVariant =>
  style === "random" ? FOLEY_VARIANTS[Math.floor(Math.random() * FOLEY_VARIANTS.length)] : style;

const createFoleyBurst = (
  sampleRate: number,
  style: FoleyVariant,
  isHeavy: boolean,
  volume: number,
): Float32Array => {
  const duration =
    style === "stamp"
      ? isHeavy
        ? 0.12
        : 0.085
      : style === "paper"
        ? isHeavy
          ? 0.11
          : 0.08
        : isHeavy
          ? 0.07
          : 0.04;
  const sampleCount = Math.max(1, Math.round(sampleRate * duration));
  const samples = new Float32Array(sampleCount);
  const cutoffHz = style === "stamp" ? 900 : style === "paper" ? 1500 : style === "shutter" ? 3600 : 2200;
  const filterAlpha = 1 - Math.exp((-2 * Math.PI * cutoffHz) / sampleRate);
  const startFrequency = style === "stamp" ? 92 : style === "paper" ? 360 : style === "shutter" ? 210 : 148;
  const endFrequency = style === "stamp" ? 28 : style === "paper" ? 120 : style === "shutter" ? 70 : 32;
  const noiseLevel = style === "stamp" ? 0.16 : style === "paper" ? 0.42 : style === "shutter" ? 0.48 : 0.3;
  const toneLevel = style === "stamp" ? 0.4 : style === "paper" ? 0.08 : style === "shutter" ? 0.12 : 0.24;
  const heavyScale = isHeavy ? 1.35 : 1;
  let lowPass = 0;

  for (let index = 0; index < sampleCount; index++) {
    const time = index / sampleRate;
    const noise = Math.random() * 2 - 1;
    lowPass += filterAlpha * (noise - lowPass);
    const noiseSignal = style === "stamp" ? lowPass : noise - lowPass;
    const noiseEnvelope = Math.exp(-time / (duration * (style === "paper" ? 0.55 : 0.28)));
    const tonePhase =
      2 * Math.PI * (startFrequency * time + ((endFrequency - startFrequency) * time * time) / (2 * duration));
    const toneEnvelope = Math.exp(-time / (style === "stamp" ? 0.045 : 0.025));
    const value =
      (noiseSignal * noiseLevel * noiseEnvelope + Math.sin(tonePhase) * toneLevel * toneEnvelope) *
      volume *
      heavyScale;
    samples[index] = Math.max(-1, Math.min(1, value));
  }

  return samples;
};

export interface ViralMoodPreset {
  id: string;
  label: string;
  paperStock: PaperStockKey;
  themeOverlay: ThemeOverlayKey;
  layoutMode: LayoutKey;
  hlColor: string;
  inkColor: string;
  annoColor: string;
  bgZoomMode: BgZoomMode;
  fxRackFocus: boolean;
  fxChromatic: boolean;
  fxScanlines: boolean;
}

const VIRAL_MOOD_PRESETS: ViralMoodPreset[] = [
  {
    id: "vox",
    label: "Vox Doc",
    paperStock: "classicNewsprint",
    themeOverlay: "none",
    layoutMode: "threeTier",
    hlColor: "#fff038",
    inkColor: "#121214",
    annoColor: "#dc2626",
    bgZoomMode: "alternating",
    fxRackFocus: true,
    fxChromatic: false,
    fxScanlines: false,
  },
  {
    id: "trueCrime",
    label: "90s Crime",
    paperStock: "ninetiesTabloid",
    themeOverlay: "bloodStains",
    layoutMode: "policeBlotter",
    hlColor: "#ef4444",
    inkColor: "#ffffff",
    annoColor: "#b91c1c",
    bgZoomMode: "vertigoIn",
    fxRackFocus: true,
    fxChromatic: true,
    fxScanlines: false,
  },
  {
    id: "terminal",
    label: "Cyber Terminal",
    paperStock: "blueprint",
    themeOverlay: "vhsGlitch",
    layoutMode: "wireService",
    hlColor: "#38bdf8",
    inkColor: "#090d16",
    annoColor: "#22d3ee",
    bgZoomMode: "pulse",
    fxRackFocus: false,
    fxChromatic: true,
    fxScanlines: true,
  },
  {
    id: "stoic",
    label: "Midnight Stoic",
    paperStock: "darkNoir",
    themeOverlay: "midnightNoir",
    layoutMode: "bookManifesto",
    hlColor: "#facc15",
    inkColor: "#09090b",
    annoColor: "#f97316",
    bgZoomMode: "alternating",
    fxRackFocus: true,
    fxChromatic: false,
    fxScanlines: false,
  },
  {
    id: "crash",
    label: "Market Crash",
    paperStock: "warmCream",
    themeOverlay: "burntEdges",
    layoutMode: "stockLedger",
    hlColor: "#fb7185",
    inkColor: "#121214",
    annoColor: "#dc2626",
    bgZoomMode: "randomJump",
    fxRackFocus: true,
    fxChromatic: true,
    fxScanlines: false,
  },
];

export interface MatchCutStudioProps {
  initialPhrase?: string;
  initialAspect?: AspectRatio;
  className?: string;
}

interface CutSeed {
  createdAt: number;
  zoomDirection: number;
  randomCutZoom: number;
  layout: Exclude<LayoutKey, "cycleAll">;
  fold: Exclude<FoldStyleKey, "cycleAll">;
  paperDeltaR: number;
  paperDeltaG: number;
  paperDeltaB: number;
  template: { top: string; left: string; right: string; bottom: string };
  customLine: string | null;
  masthead: string;
  day: string;
  month: string;
  dateNum: number;
  year: number;
  vol: number;
  issue: number;
  byline: string;
  negWord: string;
  heroFont: { family: string; weight: string; style: string; scale: number };
  topLineFont: { family: string; weight: string; style: string; scale: number };
  bottomLineFont: { family: string; weight: string; style: string; scale: number };
  tiltAngle: number;
  bgShiftX: number;
  bgShiftY: number;
  hlPadLeft: number;
  hlPadRight: number;
  hlTopJitter: number;
  hlBotJitter: number;
  grainOffsetX: number;
  grainOffsetY: number;
  stampText: string;
  stampXRatio: number;
  stampYRatio: number;
  stampAngle: number;
  showStamp: boolean;
  photoVariant: number;
  photoXRatio: number;
  photoYRatio: number;
  photoAngle: number;
  showPhoto: boolean;
  penNote: string;
  penSide: number;
  penYOffset: number;
  bloodBlobs: Array<{
    xRatio: number;
    yRatio: number;
    radius: number;
    phase: number;
    droplets: Array<{ ang: number; dist: number; r: number }>;
  }>;
  crumpleLines: Array<{ x1: number; y1: number; x2: number; y2: number }>;
  depositionStartLine: number;
  bookChapter: number;
  bookPage: number;
  wireCode: string;
  caseNumber: string;
  zineIssue: string;
  collageCards: Array<{ x: number; y: number; w: number; h: number; rot: number }>;
  fillerRows: Array<{ text: string; sizeScale: number; bold: boolean; italic: boolean; align: "left" | "center" | "right" }>;
}

// ==========================================
// 2. STATIC EDITORIAL DATA & EXPANDED POOLS
// ==========================================
const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Alegreya:ital,wght@0,700;1,700&family=Alfa+Slab+One&family=Anton&family=Archivo+Black&family=Arvo:ital,wght@0,700;1,700&family=Bebas+Neue&family=Bitter:ital,wght@0,700;0,900;1,700&family=Bodoni+Moda:ital,wght@0,700;0,900;1,700&family=Caveat:wght@600;700&family=Cinzel:wght@700;900&family=Cormorant+Garamond:ital,wght@0,700;1,700&family=Courier+Prime:ital,wght@0,700;1,700&family=Crimson+Pro:ital,wght@0,700;1,700&family=DM+Serif+Display:ital@0;1&family=EB+Garamond:ital,wght@0,700;1,700&family=Fjalla+One&family=Fraunces:ital,wght@0,700;0,900;1,700&family=IBM+Plex+Mono:ital,wght@0,700;1,700&family=IBM+Plex+Serif:ital,wght@0,700;1,700&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@700;800&family=Josefin+Slab:ital,wght@0,700;1,700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,700;1,700&family=Merriweather:ital,wght@0,700;0,900;1,700&family=Montserrat:wght@800;900&family=Newsreader:ital,wght@0,700;1,700&family=Old+Standard+TT:ital,wght@0,700;1,400&family=Oswald:wght@600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,900;1,700;1,900&family=Prata&family=Roboto+Slab:wght@700;900&family=Rubik+Mono+One&family=Rye&family=Special+Elite&family=Space+Grotesk:wght@700&family=Space+Mono:ital,wght@0,700;1,700&family=Spectral:ital,wght@0,700;1,700&family=Syne:wght@700;800&family=Ultra&family=UnifrakturMaguntia&family=Vollkorn:ital,wght@0,700;1,700&family=Work+Sans:wght@800;900&family=Zilla+Slab:ital,wght@0,700;1,700&display=swap";

const LAYOUT_LIST: Exclude<LayoutKey, "cycleAll">[] = [
  "threeTier",
  "multiColumn",
  "ninetiesFront",
  "courtBrief",
  "bookManifesto",
  "clippingsCollage",
  "wireService",
  "stockLedger",
  "policeBlotter",
  "academicJournal",
  "classifiedAds",
  "dictionaryEntry",
  "screenplay",
  "punkZine",
];

const LAYOUT_LABELS: Record<Exclude<LayoutKey, "cycleAll">, string> = {
  threeTier: "1. Broadsheet 3-Tier",
  multiColumn: "2. Multi-Column Editorial",
  ninetiesFront: "3. 90s Tabloid Front Page",
  courtBrief: "4. Court Transcript",
  bookManifesto: "5. Book / Manifesto",
  clippingsCollage: "6. Clippings Collage",
  wireService: "7. Wire Service / Telex",
  stockLedger: "8. Stock Market Ledger",
  policeBlotter: "9. Police Blotter",
  academicJournal: "10. Academic Journal",
  classifiedAds: "11. Classified Ads Grid",
  dictionaryEntry: "12. Dictionary Entry",
  screenplay: "13. Shooting Script",
  punkZine: "14. Underground Zine",
};

const FOLD_LIST: Exclude<FoldStyleKey, "cycleAll">[] = [
  "horizontal",
  "crossQuarter",
  "accordion",
  "triFold",
  "diagonal",
  "crumpled",
];

const STAMPS_LIST = [
  "CONFIDENTIAL",
  "EVIDENCE #04",
  "TOP SECRET",
  "VERIFIED",
  "APPROVED",
  "NO EXCUSES",
  "CLASSIFIED",
  "DO NOT DUPLICATE",
  "FINAL NOTICE",
  "EXHIBIT A",
  "RESTRICTED",
  "BREAKING NEWS",
  "EYES ONLY",
  "CERTIFIED COPY",
];

const MARGIN_NOTES = ["LOOK HERE →", "WHY?", "03:45 AM", "VERIFY THIS", "NO EXCUSES", "KEY POINT", "READ TWICE", "CONFIRMED"];

const EXTRA_FILLER_LINES = [
  "THE COMMITTEE ADJOURNED WITHOUT DISSENT FOLLOWING THE MIDNIGHT BRIEFING.",
  "Witnesses corroborated the timeline across three independent dispatch logs.",
  "Archival microfiche records indicate no prior precedent in the eastern district.",
  "“Every single page was audited before the morning press run began at 04:00.”",
  "MARKET BULLETIN: Volatility index surged 14.2 points ahead of the opening bell.",
  "Sources inside the bureau confirmed the directive was signed in permanent ink.",
  "SUPPLEMENTARY REPORT — Pages 14 through 29 remain sealed under court order.",
  "Analysts noted an unprecedented surge in late-night volume across all desks.",
  "“Nobody walked out of that room believing the odds were in our favor.”",
  "TELETYPE INTERCEPT: Priority transmission verified by senior duty officer.",
  "Editorial board met in emergency session to clear the front-page banner.",
  "Forensic examiners authenticated the stamp impression and paper watermark.",
  "DECLASSIFIED MEMORANDUM // EYES ONLY — SECTION 4B CLEARANCE REQUIRED.",
  "FOIA RELEASE #8841: Redacted paragraphs restored per federal appellate ruling.",
  "SPECIAL EDITION: Late-night wire confirms unanimous verdict after six hours.",
  "INTERNAL AUDIT: Zero anomalies detected across 412 consecutive ledger entries.",
  "“History rarely announces itself in bold type until the ink has already dried.”",
  "INTELLIGENCE BRIEFING: Satellite telemetry logged at 02:18 Zulu time.",
  "WALL STREET CLOSING BELL: Institutional volume hits five-year quarterly peak.",
  "GRAND JURY EXHIBIT C: Photocopy of the original handwritten margin note.",
];

const STOCK_TICKERS = [
  { sym: "NVDA", val: "142.85", chg: "+6.42%" },
  { sym: "SPX", val: "5,984.10", chg: "+1.18%" },
  { sym: "BTC", val: "98,420.0", chg: "+4.95%" },
  { sym: "GOLD", val: "2,741.30", chg: "+0.84%" },
  { sym: "NDX", val: "21,110.5", chg: "+1.67%" },
  { sym: "OIL", val: "69.42", chg: "-1.12%" },
];

const CLASSIFIED_SNIPPETS = [
  "FOR SALE: Vintage Leica M3 body, brassing on edges, shutter crisp. Call 555-0194.",
  "WANTED: Night-shift typesetter for downtown broadsheet. Must know Linotype.",
  "LOST: Leather briefcase near 5th Ave station. Substantial reward, no questions.",
  "LEGAL NOTICE: Public hearing scheduled Tuesday 0900 hrs Room 4B.",
  "INVESTMENT: Syndicate seeking silent partners for shipping venture. Box 882.",
  "STORAGE AUCTION: Unclaimed archive crates, Lot #19. Cash only at gate.",
];

const BG_HEADLINE_FONTS = [
  { family: "'Playfair Display', Georgia, serif", weight: "700", style: "normal", scale: 1.0 },
  { family: "'Playfair Display', Georgia, serif", weight: "900", style: "normal", scale: 0.98 },
  { family: "'Playfair Display', Georgia, serif", weight: "700", style: "italic", scale: 1.0 },
  { family: "'Libre Baskerville', Georgia, serif", weight: "400", style: "normal", scale: 0.92 },
  { family: "'Merriweather', Georgia, serif", weight: "700", style: "italic", scale: 0.91 },
  { family: "'Courier Prime', monospace", weight: "700", style: "normal", scale: 0.88 },
];

// 48 Distinct Preloaded Typefaces (grouped cleanly into 12, 24, 36, 48 pools)
const CENTER_MORPH_FONTS = [
  // 1 - 12 (Core Editorial & Display)
  { label: "01. Playfair 900", family: "'Playfair Display', Georgia, serif", weight: "900", style: "normal", scale: 1.0, yAdj: 0.0 },
  { label: "02. Oswald Bold", family: "'Oswald', sans-serif", weight: "700", style: "normal", scale: 1.04, yAdj: 0.02 },
  { label: "03. Cinzel Black", family: "'Cinzel', Georgia, serif", weight: "900", style: "normal", scale: 0.95, yAdj: 0.01 },
  { label: "04. Space Mono", family: "'Space Mono', monospace", weight: "700", style: "normal", scale: 0.88, yAdj: 0.0 },
  { label: "05. Bebas Neue", family: "'Bebas Neue', sans-serif", weight: "400", style: "normal", scale: 1.14, yAdj: 0.03 },
  { label: "06. Baskerville", family: "'Libre Baskerville', Georgia, serif", weight: "700", style: "normal", scale: 0.92, yAdj: 0.0 },
  { label: "07. Instrument It.", family: "'Instrument Serif', Georgia, serif", weight: "400", style: "italic", scale: 1.12, yAdj: 0.01 },
  { label: "08. Merriweather", family: "'Merriweather', Georgia, serif", weight: "900", style: "normal", scale: 0.9, yAdj: 0.0 },
  { label: "09. Anton Display", family: "'Anton', sans-serif", weight: "400", style: "normal", scale: 1.05, yAdj: 0.02 },
  { label: "10. Abril Fatface", family: "'Abril Fatface', Georgia, serif", weight: "400", style: "normal", scale: 0.98, yAdj: 0.01 },
  { label: "11. Bitter Black", family: "'Bitter', Georgia, serif", weight: "900", style: "normal", scale: 0.94, yAdj: 0.0 },
  { label: "12. Courier Prime", family: "'Courier Prime', monospace", weight: "700", style: "italic", scale: 0.92, yAdj: 0.0 },
  // 13 - 24 (High-Contrast Broadsheet & Slab)
  { label: "13. Bodoni Moda", family: "'Bodoni Moda', Georgia, serif", weight: "900", style: "normal", scale: 0.96, yAdj: 0.01 },
  { label: "14. Alfa Slab One", family: "'Alfa Slab One', Georgia, serif", weight: "400", style: "normal", scale: 0.92, yAdj: 0.01 },
  { label: "15. Special Elite", family: "'Special Elite', monospace", weight: "400", style: "normal", scale: 0.96, yAdj: 0.01 },
  { label: "16. Archivo Black", family: "'Archivo Black', sans-serif", weight: "400", style: "normal", scale: 0.92, yAdj: 0.01 },
  { label: "17. DM Serif", family: "'DM Serif Display', Georgia, serif", weight: "400", style: "normal", scale: 1.02, yAdj: 0.01 },
  { label: "18. Fraunces 900", family: "'Fraunces', Georgia, serif", weight: "900", style: "normal", scale: 0.96, yAdj: 0.0 },
  { label: "19. Fjalla One", family: "'Fjalla One', sans-serif", weight: "400", style: "normal", scale: 1.04, yAdj: 0.02 },
  { label: "20. IBM Plex Mono", family: "'IBM Plex Mono', monospace", weight: "700", style: "normal", scale: 0.88, yAdj: 0.0 },
  { label: "21. Newsreader It.", family: "'Newsreader', Georgia, serif", weight: "700", style: "italic", scale: 1.02, yAdj: 0.01 },
  { label: "22. Roboto Slab", family: "'Roboto Slab', Georgia, serif", weight: "900", style: "normal", scale: 0.94, yAdj: 0.01 },
  { label: "23. Syne ExtraBold", family: "'Syne', sans-serif", weight: "800", style: "normal", scale: 0.92, yAdj: 0.01 },
  { label: "24. Old Standard", family: "'Old Standard TT', Georgia, serif", weight: "700", style: "normal", scale: 0.98, yAdj: 0.01 },
  // 25 - 36 (Gothic, Literary & Technical)
  { label: "25. Blackletter", family: "'UnifrakturMaguntia', Georgia, serif", weight: "400", style: "normal", scale: 1.08, yAdj: 0.02 },
  { label: "26. Ultra Serif", family: "'Ultra', Georgia, serif", weight: "400", style: "normal", scale: 0.88, yAdj: 0.01 },
  { label: "27. Cormorant It.", family: "'Cormorant Garamond', Georgia, serif", weight: "700", style: "italic", scale: 1.12, yAdj: 0.01 },
  { label: "28. JetBrains Mono", family: "'JetBrains Mono', monospace", weight: "800", style: "normal", scale: 0.86, yAdj: 0.0 },
  { label: "29. Prata Editorial", family: "'Prata', Georgia, serif", weight: "400", style: "normal", scale: 0.98, yAdj: 0.01 },
  { label: "30. Montserrat 900", family: "'Montserrat', sans-serif", weight: "900", style: "normal", scale: 0.9, yAdj: 0.01 },
  { label: "31. Zilla Slab", family: "'Zilla Slab', Georgia, serif", weight: "700", style: "italic", scale: 1.0, yAdj: 0.01 },
  { label: "32. Arvo Bold", family: "'Arvo', Georgia, serif", weight: "700", style: "normal", scale: 0.94, yAdj: 0.01 },
  { label: "33. EB Garamond", family: "'EB Garamond', Georgia, serif", weight: "700", style: "normal", scale: 1.05, yAdj: 0.01 },
  { label: "34. Space Grotesk", family: "'Space Grotesk', sans-serif", weight: "700", style: "normal", scale: 0.96, yAdj: 0.01 },
  { label: "35. Lora Bold It.", family: "'Lora', Georgia, serif", weight: "700", style: "italic", scale: 0.98, yAdj: 0.01 },
  { label: "36. Rye Western", family: "'Rye', Georgia, serif", weight: "400", style: "normal", scale: 0.88, yAdj: 0.01 },
  // 37 - 48 (Extended Editorial Variants)
  { label: "37. Playfair Italic", family: "'Playfair Display', Georgia, serif", weight: "900", style: "italic", scale: 0.98, yAdj: 0.0 },
  { label: "38. IBM Plex Serif", family: "'IBM Plex Serif', Georgia, serif", weight: "700", style: "normal", scale: 0.94, yAdj: 0.0 },
  { label: "39. Spectral Bold", family: "'Spectral', Georgia, serif", weight: "700", style: "normal", scale: 0.98, yAdj: 0.0 },
  { label: "40. Vollkorn Black", family: "'Vollkorn', Georgia, serif", weight: "700", style: "italic", scale: 1.0, yAdj: 0.01 },
  { label: "41. Alegreya Bold", family: "'Alegreya', Georgia, serif", weight: "700", style: "normal", scale: 1.02, yAdj: 0.01 },
  { label: "42. Crimson Pro", family: "'Crimson Pro', Georgia, serif", weight: "700", style: "italic", scale: 1.06, yAdj: 0.01 },
  { label: "43. Josefin Slab", family: "'Josefin Slab', Georgia, serif", weight: "700", style: "normal", scale: 1.04, yAdj: 0.01 },
  { label: "44. Work Sans 900", family: "'Work Sans', sans-serif", weight: "900", style: "normal", scale: 0.92, yAdj: 0.01 },
  { label: "45. Bodoni Italic", family: "'Bodoni Moda', Georgia, serif", weight: "900", style: "italic", scale: 0.96, yAdj: 0.01 },
  { label: "46. DM Serif It.", family: "'DM Serif Display', Georgia, serif", weight: "400", style: "italic", scale: 1.02, yAdj: 0.01 },
  { label: "47. Fraunces It.", family: "'Fraunces', Georgia, serif", weight: "900", style: "italic", scale: 0.96, yAdj: 0.0 },
  { label: "48. Space Mono It.", family: "'Space Mono', monospace", weight: "700", style: "italic", scale: 0.88, yAdj: 0.0 },
];

const PAPER_STOCKS: Record<
  PaperStockKey,
  {
    r: [number, number];
    g: [number, number];
    b: [number, number];
    ink: string;
    faded: string;
    rule: string;
    creaseDark: string;
    creaseLight: string;
    vignette: number;
    isDark: boolean;
    cmyk?: boolean;
  }
> = {
  classicNewsprint: { r: [234, 243], g: [229, 238], b: [216, 226], ink: "#191817", faded: "#59554f", rule: "#827d73", creaseDark: "rgba(28,24,16,0.26)", creaseLight: "rgba(255,253,245,0.52)", vignette: 0.35, isDark: false },
  ninetiesTabloid: { r: [228, 237], g: [223, 231], b: [204, 214], ink: "#141416", faded: "#525049", rule: "#757268", creaseDark: "rgba(25,22,15,0.28)", creaseLight: "rgba(255,250,235,0.45)", vignette: 0.4, isDark: false, cmyk: true },
  warmCream: { r: [245, 251], g: [240, 246], b: [228, 235], ink: "#161514", faded: "#625e57", rule: "#9e988c", creaseDark: "rgba(38,32,22,0.18)", creaseLight: "rgba(255,255,255,0.58)", vignette: 0.26, isDark: false },
  sunBleached: { r: [249, 254], g: [249, 253], b: [246, 251], ink: "#0e0e10", faded: "#54545c", rule: "#a1a1aa", creaseDark: "rgba(0,0,0,0.14)", creaseLight: "rgba(255,255,255,0.7)", vignette: 0.2, isDark: false },
  coldPressRag: { r: [238, 245], g: [237, 244], b: [234, 241], ink: "#1c1d21", faded: "#5b5e66", rule: "#8b909c", creaseDark: "rgba(20,25,35,0.20)", creaseLight: "rgba(255,255,255,0.55)", vignette: 0.3, isDark: false },
  darkNoir: { r: [18, 24], g: [18, 24], b: [22, 29], ink: "#ededf0", faded: "#8e8e98", rule: "#454552", creaseDark: "rgba(0,0,0,0.55)", creaseLight: "rgba(255,255,255,0.08)", vignette: 0.48, isDark: true },
  blueprint: { r: [14, 24], g: [38, 54], b: [74, 96], ink: "#e0f2fe", faded: "#7dd3fc", rule: "#38bdf8", creaseDark: "rgba(4,12,28,0.52)", creaseLight: "rgba(186,230,253,0.18)", vignette: 0.42, isDark: true },
  crimsonNoir: { r: [32, 42], g: [12, 17], b: [15, 21], ink: "#fef2f2", faded: "#fca5a5", rule: "#991b1b", creaseDark: "rgba(10,0,0,0.60)", creaseLight: "rgba(254,202,202,0.10)", vignette: 0.52, isDark: true },
};

const MASTHEADS = [
  "THE EVENING RUBBISH",
  "THE SHRIEKING HERALD",
  "THE LIBERTY CITY LEDGER",
  "VICE CITY VOICE",
  "THE UNNECESSARY TIMES",
  "THE BLUFFINGTON POST",
  "NATIONAL CONFUSER",
  "THE REGIONAL MURMUR",
  "THE DAILY DRIVEL",
  "THE VILLAGE YELL",
];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const BYLINES = [
  "— Unconfirmed Sources Unit",
  "— From Our Embedded Correspondent",
  "— By A Man With A Recorder",
  "— By The Deputy Investigations Editor",
  "— Bureau of Public & Private Records",
];

const EDITORIAL_TEMPLATES = [
  { top: "“Her publicist declined to comment,", left: "Officials confirm", right: "Declaration signed.", bottom: "later confirmed by three senior aides.”" },
  { top: "The leaked memo contained three words", left: "smell but not the", right: "in the final draft.", bottom: "Nobody in the room disputed the order." },
  { top: "“Three people heard the exact same", left: "declaration —", right: "— shouted from the balcony.”", bottom: "Several others checked the audio log." },
  { top: "Pressed for an immediate response,", left: "the official replied:", right: "and walked past reporters.", bottom: "No follow-up questions were permitted." },
  { top: "“He was asked to return the", left: "trophy. He kept saying", right: "until security arrived.”", bottom: "The footage was later sealed by counsel." },
  { top: "In the final paragraph of the dossier,", left: "the directive read", right: "underlined twice in black.", bottom: "Analysts called the phrasing deliberate." },
  { top: "Despite mounting pressure from the board,", left: "the statement was", right: "without a single caveat.", bottom: "Markets reacted within minutes of release." },
  { top: "Witnesses outside the courthouse", left: "recalled hearing", right: "as the doors swung shut.", bottom: "Police declined to verify the transcript." },
  { top: "The evening edition carried only one", left: "banner headline:", right: "across all six columns.", bottom: "Distribution sold out before midnight." },
  { top: "“Nobody expected the underdog to last,", left: "yet the motto", right: "echoed through the tunnel.”", bottom: "By Sunday night the record had fallen." },
  { top: "According to transcripts obtained today,", left: "the closing line was", right: "followed by total silence.", bottom: "Even critics acknowledged the resolve." },
  { top: "“They told us the margin was too wide,", left: "so we wrote", right: "above the locker door.”", bottom: "The comeback began in the third quarter." },
  { top: "TOP SECRET // NOFORN — EYES ONLY", left: "Subject status:", right: "effective 0400 hours.", bottom: "Destroy all duplicate copies after reading." },
  { top: "DECLASSIFIED PER EXECUTIVE ORDER 13526", left: "intercepted cable:", right: "originating from Station 9.", bottom: "Cryptographic verification completed." },
  { top: "“Under cross-examination by special counsel,", left: "the witness stated", right: "three times for the record.”", bottom: "Defense moved immediately for a recess." },
  { top: "FINANCIAL TIMES SPECIAL INVESTIGATION:", left: "whistleblower files", right: "exposing offshore accounts.", bottom: "Trading halted across European exchanges." },
  { top: "FROM THE DESK OF THE MANAGING EDITOR:", left: "hold the front page —", right: "is our lead story tonight.", bottom: "Clear columns one through four immediately." },
  { top: "CONFIDENTIAL INFORMANT DOSSIER #409-B", left: "primary directive:", right: "verified by two field agents.", bottom: "File sealed under judicial protective order." },
  { top: "“When the stadium lights went out at 21:40,", left: "only one phrase —", right: "— remained on the scoreboard.”", bottom: "Fans refused to leave for forty minutes." },
  { top: "ARCHIVAL MICROFICHE // REEL 1994-08", left: "editorial consensus:", right: "against unanimous opposition.", bottom: "Reprinted in full by twenty-four syndicates." },
  { top: "INTELLIGENCE ASSESSMENT (UNREDACTED):", left: "probability rated", right: "by senior strategic analysts.", bottom: "Briefing delivered to the cabinet at dawn." },
  { top: "“You can confiscate the printing press,", left: "but the headline", right: "is already on every street.”", bottom: "Ten thousand copies circulated before noon." },
  { top: "SUPREME COURT DOCKET NO. 98-1142", left: "majority opinion:", right: "affirmed without dissent.", bottom: "Delivered by the Chief Justice on Friday." },
  { top: "EMERGENCY TELETYPE // BUREAU HEADQUARTERS", left: "codeword confirmed:", right: "all units on standby.", bottom: "End of transmission — acknowledge receipt." },
  { top: "“They audited every ledger for six months,", left: "only to discover", right: "stamped on the cover sheet.”", bottom: "Charges were dropped the following morning." },
  { top: "LATE CITY EDITION — FINAL PRESS RUN", left: "history records", right: "as the turning point.", bottom: "Full transcript continued on Page A12." },
];

const NEGATIVE_WORDS = ["DOUBT", "QUIT", "IMPOSSIBLE", "SURRENDER", "FAIL", "EXCUSE", "DELAY", "RETREAT"];
const PAD_CHORDS = [
  [110.0, 164.81, 220.0],
  [87.31, 130.81, 174.61],
  [130.81, 196.0, 261.63],
  [98.0, 146.83, 196.0],
];

const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function formatSec(sec: number): string {
  if (!isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function parseYouTubeId(input: string): string | null {
  const trimmed = (input || "").trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const rx of patterns) {
    const m = trimmed.match(rx);
    if (m && m[1]) return m[1];
  }
  return null;
}

// ==========================================
// 3. MAIN NEXT.JS / REACT COMPONENT
// ==========================================
export function MatchCutStudio({
  initialPhrase = "PROVE THEM WRONG",
  initialAspect = "16:9",
  className = "",
}: MatchCutStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTabKey>("story");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  // Tab 1: Story & Zoom
  const [seqMode, setSeqMode] = useState<SequenceMode>("single");
  const [phrase, setPhrase] = useState<string>(initialPhrase);
  const [storyboardText, setStoryboardText] = useState<string>(
    "THEY DOUBTED\nNOBODY WATCHED\nWORKED IN SILENCE\nPROVE THEM WRONG"
  );
  const [cutsPerPhrase, setCutsPerPhrase] = useState<number>(8);
  const [climaxFreeze, setClimaxFreeze] = useState<boolean>(true);
  const [quoteWrapped, setQuoteWrapped] = useState<boolean>(false);
  const [textCaseStyle, setTextCaseStyle] = useState<TextCaseStyle>("uppercase");
  const [customPoolText, setCustomPoolText] = useState<string>("");

  const [centerFontMorph, setCenterFontMorph] = useState<boolean>(true);
  const [fontPoolCount, setFontPoolCount] = useState<FontPoolCount>(24);
  const [morphSpeed, setMorphSpeed] = useState<MorphSpeed>("subBeat");
  const [bgZoomMode, setBgZoomMode] = useState<BgZoomMode>("alternating");
  const [zoomDepthPct, setZoomDepthPct] = useState<number>(30);
  const [aspect, setAspect] = useState<AspectRatio>(initialAspect);
  const [cutIntervalMs, setCutIntervalMs] = useState<number>(135);

  // Tab 2: Print & Colors
  const [paperStock, setPaperStock] = useState<PaperStockKey>("classicNewsprint");
  const [themeOverlay, setThemeOverlay] = useState<ThemeOverlayKey>("none");
  const [overlayIntensityPct, setOverlayIntensityPct] = useState<number>(75);
  const [layoutMode, setLayoutMode] = useState<LayoutKey>("cycleAll");
  const [fillFullPage, setFillFullPage] = useState<boolean>(true);
  const [bgDensityPct, setBgDensityPct] = useState<number>(100);
  const [foldStyle, setFoldStyle] = useState<FoldStyleKey>("cycleAll");
  const [hlColor, setHlColor] = useState<string>("#fff038");
  const [inkColor, setInkColor] = useState<string>("#121214");
  const [annoColor, setAnnoColor] = useState<string>("#dc2626");
  const [underlineStyle, setUnderlineStyle] = useState<UnderlineStyleKey>("boxHighlight");
  const [strikeStyle, setStrikeStyle] = useState<StrikeStyleKey>("bgCrossOut");

  // Tab 3: Props & Optical FX
  const [propStamps, setPropStamps] = useState<boolean>(true);
  const [stampChoice, setStampChoice] = useState<string>("cycle");
  const [propPhotos, setPropPhotos] = useState<boolean>(true);
  const [photoScalePct, setPhotoScalePct] = useState<number>(100);
  const [photoTiltDeg, setPhotoTiltDeg] = useState<number>(-4);
  const [customPhotos, setCustomPhotos] = useState<CustomPhotoCutout[]>([]);
  const [selectedCustomPhotoId, setSelectedCustomPhotoId] = useState<string | null>(null);
  const [canvasTool, setCanvasTool] = useState<CanvasToolMode>("none");
  const [propPenNotes, setPropPenNotes] = useState<boolean>(true);
  const [propScraps, setPropScraps] = useState<boolean>(true);
  const [fxRackFocus, setFxRackFocus] = useState<boolean>(true);
  const [rackFocusBlur, setRackFocusBlur] = useState<number>(2.2);
  const [fxShutterFlash, setFxShutterFlash] = useState<boolean>(true);
  const [fxChromatic, setFxChromatic] = useState<boolean>(true);
  const [fxScanlines, setFxScanlines] = useState<boolean>(false);

  // Tab 4: Audio, YouTube & Waveform
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [beatSyncEnabled, setBeatSyncEnabled] = useState<boolean>(true);
  const [ytUrl, setYtUrl] = useState<string>("");
  const [ytBadge, setYtBadge] = useState<{ text: string; tone: "idle" | "live" | "stream" | "err" }>({
    text: "READY",
    tone: "idle",
  });
  const [ytEmbedVisible, setYtEmbedVisible] = useState<boolean>(false);
  const [ytBpm, setYtBpm] = useState<number>(128);
  const [hasCustomAudio, setHasCustomAudio] = useState<boolean>(false);
  const [audioSourceType, setAudioSourceType] = useState<"synth" | "htmlAudio" | "youtube">("synth");
  const [uploadedTrackName, setUploadedTrackName] = useState<string>("Upload Local Audio (.mp3 / .wav)");
  const [musicPlaying, setMusicPlaying] = useState<boolean>(true);
  const [musicTimeText, setMusicTimeText] = useState<string>("00:00 / 00:00");
  const [musicLoop, setMusicLoop] = useState<boolean>(true);
  const [beatLedActive, setBeatLedActive] = useState<boolean>(false);
  const [beatSensitivityPct, setBeatSensitivityPct] = useState<number>(68);
  const [foleyVolumePct, setFoleyVolumePct] = useState<number>(70);
  const [foleyStyle, setFoleyStyle] = useState<FoleyStyle>("classic");
  const [droneVolumePct, setDroneVolumePct] = useState<number>(65);

  // Export (1080p / 1440p MP4 up to 60s) & Telemetry
  const [exportRes, setExportRes] = useState<ExportResolution>("1080p");
  const [exportDuration, setExportDuration] = useState<number>(15);
  const [exportFps, setExportFps] = useState<number>(60);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [recElapsedText, setRecElapsedText] = useState<string>("REC 00:00");
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const [activeFontLabel, setActiveFontLabel] = useState<string>("01. Playfair 900");
  const [activeLayoutLabel, setActiveLayoutLabel] = useState<string>("1. Broadsheet 3-Tier");
  const [telemetryText, setTelemetryText] = useState<string>("BG ZOOM: 1.00× | SINGLE LOCK");

  // ==========================================
  // 4. MUTABLE 60FPS ENGINE & DOM REFS
  // ==========================================
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgBufferRef = useRef<HTMLCanvasElement | null>(null);
  const grainPatternRef = useRef<CanvasPattern | null>(null);
  const halftonePhotosRef = useRef<HTMLCanvasElement[]>([]);
  const customPhotosRef = useRef<CustomPhotoCutout[]>([]);
  const selectedCustomPhotoIdRef = useRef<string | null>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileUploadRef = useRef<HTMLInputElement | null>(null);
  const presetLoadRef = useRef<HTMLInputElement | null>(null);
  const customPhotoInputRef = useRef<HTMLInputElement | null>(null);
  // Interactive freehand strokes (normalized 0..1 coordinates) & pinned photo/stamp positions
  const userStrokesRef = useRef<
    Array<{ tool: "pen" | "highlighter"; color: string; points: Array<{ x: number; y: number }> }>
  >([]);
  const activeStrokeRef = useRef<{
    tool: "pen" | "highlighter";
    color: string;
    points: Array<{ x: number; y: number }>;
  } | null>(null);
  const customPinPosRef = useRef<{ x: number; y: number; pinned: boolean }>({ x: 0.18, y: 0.24, pinned: false });
  const customStampPosRef = useRef<{ x: number; y: number; pinned: boolean }>({ x: 0.82, y: 0.22, pinned: false });
  const isDraggingPinRef = useRef<boolean>(false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const cancelExportRef = useRef<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const padOscsRef = useRef<OscillatorNode[]>([]);
  const padGainRef = useRef<GainNode | null>(null);
  const mediaStreamDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const uploadedAudioElRef = useRef<HTMLAudioElement | null>(null);
  const uploadedAudioBufferRef = useRef<AudioBuffer | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const waveformPeaksRef = useRef<number[]>([]);
  const ytPlayerRef = useRef<any>(null);
  const tapTimestampsRef = useRef<number[]>([]);

  const engineRef = useRef({
    seqMode,
    phrase,
    storyboardPhrases: ["THEY DOUBTED", "NOBODY WATCHED", "WORKED IN SILENCE", "PROVE THEM WRONG"],
    cutsPerPhrase,
    climaxFreeze,
    storyboardIndex: 0,
    cutsInCurrentPhrase: 0,
    wordRevealCount: 1,
    charRevealCount: 1,
    isClimaxFrozen: false,
    climaxFreezeUntil: 0,
    quoteWrapped,
    textCaseStyle,
    customPool: [] as string[],
    centerFontMorph,
    fontPoolCount,
    morphSpeed,
    bgZoomMode,
    zoomDepth: zoomDepthPct / 100,
    aspect,
    exportRes,
    cutIntervalMs,
    paperStock,
    themeOverlay,
    overlayIntensity: overlayIntensityPct / 100,
    layoutMode,
    fillFullPage,
    bgDensity: bgDensityPct / 100,
    foldStyle,
    hlColor,
    inkColor,
    annoColor,
    underlineStyle,
    strikeStyle,
    propStamps,
    stampChoice,
    propPhotos,
    photoScale: photoScalePct / 100,
    photoTiltRad: (photoTiltDeg * Math.PI) / 180,
    propPenNotes,
    propScraps,
    fxRackFocus,
    rackFocusBlur,
    fxShutterFlash,
    fxChromatic,
    fxScanlines,
    shutterFlashAlpha: 0,
    isPlaying,
    isExportingOffscreen: false,
    audioEnabled,
    beatSyncEnabled,
    foleyVolume: foleyVolumePct / 100,
    foleyStyle,
    droneVolume: droneVolumePct / 100,
    beatSensitivity: beatSensitivityPct / 100,
    hasCustomAudio,
    audioSourceType,
    ytBpm,
    lastBeatTriggerTime: 0,
    cutCounter: 0,
    centerFontIndex: 0,
    currentCutSeed: null as CutSeed | null,
    lastCutTimestamp: 0,
    lastFontMorphTimestamp: 0,
    lastHudSync: 0,
  });

  useEffect(() => {
    const e = engineRef.current;
    e.seqMode = seqMode;
    e.phrase = phrase;
    e.storyboardPhrases = storyboardText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    if (e.storyboardPhrases.length === 0) e.storyboardPhrases = ["PROVE THEM WRONG"];
    e.cutsPerPhrase = cutsPerPhrase;
    e.climaxFreeze = climaxFreeze;
    e.quoteWrapped = quoteWrapped;
    e.textCaseStyle = textCaseStyle;
    e.customPool = customPoolText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    e.centerFontMorph = centerFontMorph;
    e.fontPoolCount = fontPoolCount;
    e.morphSpeed = morphSpeed;
    e.bgZoomMode = bgZoomMode;
    e.zoomDepth = zoomDepthPct / 100;
    e.aspect = aspect;
    e.exportRes = exportRes;
    e.cutIntervalMs = cutIntervalMs;
    e.paperStock = paperStock;
    e.themeOverlay = themeOverlay;
    e.overlayIntensity = overlayIntensityPct / 100;
    e.layoutMode = layoutMode;
    e.fillFullPage = fillFullPage;
    e.bgDensity = bgDensityPct / 100;
    e.foldStyle = foldStyle;
    e.hlColor = hlColor;
    e.inkColor = inkColor;
    e.annoColor = annoColor;
    e.underlineStyle = underlineStyle;
    e.strikeStyle = strikeStyle;
    e.propStamps = propStamps;
    e.stampChoice = stampChoice;
    e.propPhotos = propPhotos;
    e.photoScale = photoScalePct / 100;
    e.photoTiltRad = (photoTiltDeg * Math.PI) / 180;
    e.propPenNotes = propPenNotes;
    e.propScraps = propScraps;
    e.fxRackFocus = fxRackFocus;
    e.rackFocusBlur = rackFocusBlur;
    e.fxShutterFlash = fxShutterFlash;
    e.fxChromatic = fxChromatic;
    e.fxScanlines = fxScanlines;
    e.isPlaying = isPlaying;
    e.audioEnabled = audioEnabled;
    e.beatSyncEnabled = beatSyncEnabled;
    e.foleyVolume = foleyVolumePct / 100;
    e.foleyStyle = foleyStyle;
    e.droneVolume = droneVolumePct / 100;
    e.beatSensitivity = beatSensitivityPct / 100;
    e.hasCustomAudio = hasCustomAudio;
    e.audioSourceType = audioSourceType;
    e.ytBpm = ytBpm;
  }, [
    seqMode,
    phrase,
    storyboardText,
    cutsPerPhrase,
    climaxFreeze,
    quoteWrapped,
    textCaseStyle,
    customPoolText,
    centerFontMorph,
    fontPoolCount,
    morphSpeed,
    bgZoomMode,
    zoomDepthPct,
    aspect,
    exportRes,
    cutIntervalMs,
    paperStock,
    themeOverlay,
    overlayIntensityPct,
    layoutMode,
    fillFullPage,
    bgDensityPct,
    foldStyle,
    hlColor,
    inkColor,
    annoColor,
    underlineStyle,
    strikeStyle,
    propStamps,
    stampChoice,
    propPhotos,
    photoScalePct,
    photoTiltDeg,
    propPenNotes,
    propScraps,
    fxRackFocus,
    rackFocusBlur,
    fxShutterFlash,
    fxChromatic,
    fxScanlines,
    isPlaying,
    audioEnabled,
    beatSyncEnabled,
    foleyVolumePct,
    foleyStyle,
    droneVolumePct,
    beatSensitivityPct,
    hasCustomAudio,
    audioSourceType,
    ytBpm,
  ]);

  // ==========================================
  // 5. INJECT GOOGLE FONTS & BUILD CACHES
  // ==========================================
  useEffect(() => {
    if (!document.querySelector(`link[href="${GOOGLE_FONTS_URL}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = GOOGLE_FONTS_URL;
      document.head.appendChild(link);
    }

    const grainCanvas = document.createElement("canvas");
    grainCanvas.width = 320;
    grainCanvas.height = 320;
    const gCtx = grainCanvas.getContext("2d");
    if (gCtx) {
      const imgData = gCtx.createImageData(320, 320);
      const d = imgData.data;
      for (let y = 0; y < 320; y++) {
        for (let x = 0; x < 320; x++) {
          const idx = (y * 320 + x) * 4;
          const noise = (Math.random() - 0.5) * 92;
          const halftone = Math.sin(x * 1.45) * Math.cos(y * 1.45) * 14;
          const v = Math.max(0, Math.min(255, 128 + noise + halftone));
          d[idx] = v;
          d[idx + 1] = v - 4;
          d[idx + 2] = v - 10;
          d[idx + 3] = 22;
        }
      }
      gCtx.putImageData(imgData, 0, 0);
    }

    halftonePhotosRef.current = [0, 1, 2].map((variant) => {
      const pc = document.createElement("canvas");
      pc.width = 220;
      pc.height = 170;
      const pctx = pc.getContext("2d");
      if (pctx) {
        pctx.fillStyle = "#d4d0c8";
        pctx.fillRect(0, 0, 220, 170);
        pctx.fillStyle = "#262523";
        if (variant === 0) {
          pctx.fillRect(18, 55, 36, 115);
          pctx.fillRect(62, 32, 48, 138);
          pctx.fillRect(120, 68, 42, 102);
          pctx.fillRect(168, 44, 34, 126);
        } else if (variant === 1) {
          pctx.beginPath();
          pctx.arc(110, 68, 34, 0, Math.PI * 2);
          pctx.fill();
          pctx.beginPath();
          pctx.ellipse(110, 155, 65, 48, 0, Math.PI, 0);
          pctx.fill();
        } else {
          pctx.strokeStyle = "#1c1b1a";
          pctx.lineWidth = 5;
          pctx.beginPath();
          pctx.moveTo(15, 140);
          pctx.lineTo(65, 118);
          pctx.lineTo(105, 126);
          pctx.lineTo(155, 62);
          pctx.lineTo(205, 24);
          pctx.stroke();
        }
        const idata = pctx.getImageData(0, 0, 220, 170);
        const data = idata.data;
        for (let y = 0; y < 170; y++) {
          for (let x = 0; x < 220; x++) {
            const i = (y * 220 + x) * 4;
            const lum = data[i];
            const dot = Math.sin(x * 1.15) * Math.sin(y * 1.15) * 55;
            const grain = (Math.random() - 0.5) * 40;
            const val = lum + dot + grain > 125 ? 218 : 26;
            data[i] = val;
            data[i + 1] = val - 3;
            data[i + 2] = val - 8;
          }
        }
        pctx.putImageData(idata, 0, 0);
      }
      return pc;
    });

    const bgBuf = document.createElement("canvas");
    bgBufferRef.current = bgBuf;
    const bgCtx = bgBuf.getContext("2d", { alpha: false });
    if (bgCtx) {
      grainPatternRef.current = bgCtx.createPattern(grainCanvas, "repeat");
    }

    return () => {
      if (uploadedAudioElRef.current) uploadedAudioElRef.current.pause();
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  // ==========================================
  // 6. WEB AUDIO & PERSISTENT YOUTUBE BEAT-SYNC
  // ==========================================
  const initAudio = useCallback(() => {
    if (audioCtxRef.current) return;
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.value = engineRef.current.audioEnabled ? 0.92 : 0.0;
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    const streamDest = ctx.createMediaStreamDestination();
    masterGain.connect(streamDest);
    mediaStreamDestRef.current = streamDest;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "triangle";
    osc3.type = "sine";
    osc1.frequency.value = PAD_CHORDS[0][0];
    osc2.frequency.value = PAD_CHORDS[0][1];
    osc3.frequency.value = PAD_CHORDS[0][2];
    padOscsRef.current = [osc1, osc2, osc3];

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;
    filter.Q.value = 1.8;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.0;
    padGainRef.current = padGain;

    osc1.connect(filter);
    osc2.connect(filter);
    osc3.connect(filter);
    filter.connect(padGain);
    padGain.connect(masterGain);

    osc1.start();
    osc2.start();
    osc3.start();

    let chordStep = 0;
    setInterval(() => {
      const e = engineRef.current;
      if (!audioCtxRef.current || !e.audioEnabled || !e.isPlaying || e.hasCustomAudio) return;
      chordStep = (chordStep + 1) % PAD_CHORDS.length;
      const chord = PAD_CHORDS[chordStep];
      const t = audioCtxRef.current.currentTime;
      osc1.frequency.setTargetAtTime(chord[0], t, 0.25);
      osc2.frequency.setTargetAtTime(chord[1], t, 0.25);
      osc3.frequency.setTargetAtTime(chord[2], t, 0.25);
    }, 2200);
  }, []);

  const syncAudioLevels = useCallback(() => {
    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    const padGain = padGainRef.current;
    const e = engineRef.current;
    if (!ctx || !masterGain || !padGain) return;

    if (ctx.state === "suspended" && e.audioEnabled) {
      ctx.resume();
    }
    const now = ctx.currentTime;
    masterGain.gain.setTargetAtTime(e.audioEnabled ? 0.92 : 0.0, now, 0.025);

    if (e.audioSourceType === "youtube" && ytPlayerRef.current?.setVolume) {
      padGain.gain.setTargetAtTime(0.0, now, 0.05);
      if (e.audioEnabled) {
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(Math.round(e.droneVolume * 100));
      } else {
        ytPlayerRef.current.mute();
      }
    } else if (e.hasCustomAudio && uploadedAudioElRef.current) {
      padGain.gain.setTargetAtTime(0.0, now, 0.05);
      if (musicGainRef.current) {
        musicGainRef.current.gain.setTargetAtTime(e.droneVolume, now, 0.05);
      }
    } else {
      const activePad = e.audioEnabled && e.isPlaying ? e.droneVolume * 0.22 : 0.0;
      padGain.gain.setTargetAtTime(activePad, now, 0.08);
    }
  }, []);

  useEffect(() => {
    syncAudioLevels();
  }, [audioEnabled, droneVolumePct, isPlaying, hasCustomAudio, audioSourceType, syncAudioLevels]);

  const playCutFoley = useCallback((isHeavyPhraseHit = false) => {
    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    const e = engineRef.current;
    if (!ctx || !masterGain || !e.audioEnabled || e.foleyVolume <= 0.01) return;

    const samples = createFoleyBurst(
      ctx.sampleRate,
      resolveFoleyVariant(e.foleyStyle),
      isHeavyPhraseHit,
      e.foleyVolume,
    );
    const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
    buffer.getChannelData(0).set(samples);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(masterGain);
    source.start();
  }, []);

  // ==========================================
  // 7. CUT GENERATOR & MULTI-LAYER RENDERER
  // ==========================================
  const createCutSeed = useCallback((): CutSeed => {
    const e = engineRef.current;
    e.cutCounter++;
    const activeLayout = e.layoutMode === "cycleAll" ? pick(LAYOUT_LIST) : e.layoutMode;
    const activeFold = e.foldStyle === "cycleAll" ? pick(FOLD_LIST) : e.foldStyle;
    setActiveLayoutLabel(LAYOUT_LABELS[activeLayout]);
    const customLine = e.customPool.length > 0 ? pick(e.customPool) : null;

    const bloodBlobs = [0, 1, 2].map(() => ({
      xRatio: Math.random() < 0.5 ? 0.06 + Math.random() * 0.22 : 0.72 + Math.random() * 0.22,
      yRatio: Math.random() < 0.5 ? 0.08 + Math.random() * 0.25 : 0.68 + Math.random() * 0.24,
      radius: randInt(45, 135),
      phase: Math.random() * Math.PI * 2,
      droplets: Array.from({ length: 7 }, () => ({
        ang: Math.random() * Math.PI * 2,
        dist: 0.8 + Math.random() * 1.1,
        r: 3 + Math.random() * 11,
      })),
    }));

    const crumpleLines = Array.from({ length: 12 }, () => ({
      x1: Math.random(),
      y1: Math.random(),
      x2: Math.random(),
      y2: Math.random(),
    }));

    const fillerRows = Array.from({ length: 24 }, (_, idx) => ({
      text: e.customPool.length > 0 && idx % 3 === 0 ? pick(e.customPool) : pick(EXTRA_FILLER_LINES),
      sizeScale: [0.58, 0.72, 0.86, 1.05][idx % 4],
      bold: idx % 2 === 0,
      italic: idx % 3 === 1,
      align: (["left", "center", "right"] as const)[idx % 3],
    }));

    return {
      createdAt: performance.now(),
      zoomDirection: e.cutCounter % 2 === 0 ? 1 : -1,
      randomCutZoom: 1.0 + (Math.random() * 2 - 1) * e.zoomDepth,
      layout: activeLayout,
      fold: activeFold,
      paperDeltaR: randInt(0, 9),
      paperDeltaG: randInt(0, 9),
      paperDeltaB: randInt(0, 9),
      template: pick(EDITORIAL_TEMPLATES),
      customLine,
      masthead: pick(MASTHEADS),
      day: pick(DAYS),
      month: pick(MONTHS),
      dateNum: randInt(1, 28),
      year: randInt(1988, 2004),
      vol: randInt(112, 989),
      issue: randInt(14, 364),
      byline: pick(BYLINES),
      negWord: pick(NEGATIVE_WORDS),
      heroFont: pick(BG_HEADLINE_FONTS),
      topLineFont: pick(BG_HEADLINE_FONTS),
      bottomLineFont: pick(BG_HEADLINE_FONTS),
      tiltAngle: (Math.random() - 0.5) * 0.025,
      bgShiftX: (Math.random() - 0.5) * 18,
      bgShiftY: (Math.random() - 0.5) * 10,
      hlPadLeft: randInt(18, 26),
      hlPadRight: randInt(18, 26),
      hlTopJitter: (Math.random() - 0.5) * 3.0,
      hlBotJitter: (Math.random() - 0.5) * 3.0,
      grainOffsetX: randInt(0, 200),
      grainOffsetY: randInt(0, 200),
      stampText: e.stampChoice === "cycle" ? pick(STAMPS_LIST) : e.stampChoice,
      stampXRatio: Math.random() < 0.5 ? 0.16 : 0.82,
      stampYRatio: Math.random() < 0.5 ? 0.22 : 0.78,
      stampAngle: (Math.random() - 0.5) * 0.48,
      showStamp: Math.random() > 0.2,
      photoVariant: randInt(0, 2),
      photoXRatio: Math.random() < 0.5 ? 0.14 : 0.82,
      photoYRatio: Math.random() < 0.5 ? 0.72 : 0.22,
      photoAngle: (Math.random() - 0.5) * 0.26,
      showPhoto: Math.random() > 0.35,
      penNote: pick(MARGIN_NOTES),
      penSide: Math.random() < 0.5 ? -1 : 1,
      penYOffset: (Math.random() - 0.5) * 180,
      bloodBlobs,
      crumpleLines,
      depositionStartLine: randInt(1, 14),
      bookChapter: randInt(1, 24),
      bookPage: randInt(14, 412),
      wireCode: pick(["FLASH // URGENT", "BULLETIN // AP-09", "TELEX DISPATCH // PRIORITY", "REUTERS WIRE // SEALED"]),
      caseNumber: `CR-${randInt(1989, 2026)}-${randInt(1040, 9899)}`,
      zineIssue: `ISSUE #0${randInt(1, 9)} // XEROX PRESS`,
      collageCards: [
        { x: -0.34, y: -0.26, w: 0.42, h: 0.24, rot: -0.05 },
        { x: 0.04, y: -0.29, w: 0.38, h: 0.25, rot: 0.04 },
        { x: -0.36, y: 0.11, w: 0.4, h: 0.24, rot: 0.03 },
        { x: 0.03, y: 0.12, w: 0.41, h: 0.25, rot: -0.04 },
      ],
      fillerRows,
    };
  }, []);

  const advanceCenterFont = useCallback(() => {
    const e = engineRef.current;
    if (!e.centerFontMorph) {
      e.centerFontIndex = 0;
      setActiveFontLabel(CENTER_MORPH_FONTS[0].label);
      return;
    }
    const poolLimit = Math.min(CENTER_MORPH_FONTS.length, e.fontPoolCount);
    let nextIdx = randInt(0, poolLimit - 1);
    if (nextIdx === e.centerFontIndex) nextIdx = (nextIdx + 1) % poolLimit;
    e.centerFontIndex = nextIdx;
    setActiveFontLabel(CENTER_MORPH_FONTS[nextIdx].label);
  }, []);

  const renderDirectorFrame = useCallback((seed: CutSeed, now: number) => {
    const canvas = canvasRef.current;
    const bgBuf = bgBufferRef.current;
    if (!canvas || !bgBuf) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    const bgCtx = bgBuf.getContext("2d", { alpha: false });
    if (!ctx || !bgCtx) return;

    const e = engineRef.current;
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const isVertical = e.aspect === "9:16";
    const isSquare = e.aspect === "1:1";
    const resScale = e.exportRes === "1440p" ? 1.3333 : 1.0;

    const stock = PAPER_STOCKS[e.paperStock];

    // Determine active center phrase (Single, Storyboard, Word Reveal, or Character Reveal)
    let raw = e.phrase.trim() || "PROVE THEM WRONG";
    let seqLabel = "SINGLE LOCK";
    if (e.seqMode === "storyboard" && e.storyboardPhrases.length > 0) {
      const idx = e.storyboardIndex % e.storyboardPhrases.length;
      raw = e.storyboardPhrases[idx];
      seqLabel = e.isClimaxFrozen
        ? `CLIMAX FREEZE (${idx + 1}/${e.storyboardPhrases.length})`
        : `ARC ${idx + 1}/${e.storyboardPhrases.length}`;
    } else if (e.seqMode === "wordReveal") {
      const words = raw.split(/\s+/).filter(Boolean);
      const count = Math.max(1, Math.min(words.length, e.wordRevealCount));
      raw = words.slice(0, count).join(" ");
      seqLabel = `WORD ${count}/${words.length}`;
    } else if (e.seqMode === "charReveal") {
      const count = Math.max(1, Math.min(raw.length, e.charRevealCount));
      raw = raw.slice(0, count);
      seqLabel = `CHAR ${count}/${(e.phrase.trim() || "PROVE THEM WRONG").length}`;
    }

    const cased =
      e.textCaseStyle === "uppercase"
        ? raw.toUpperCase()
        : e.textCaseStyle === "lowercase"
          ? raw.toLowerCase()
          : e.textCaseStyle === "mixedItalic"
            ? Array.from(raw, (character, index) => {
                if (character.toLocaleLowerCase() === character.toLocaleUpperCase()) return character;
                const mixedBit = Math.sin(seed.createdAt * 0.1 + seed.issue * 1.7 + index * 12.9898) > 0;
                return mixedBit ? character.toUpperCase() : character.toLowerCase();
              }).join("")
            : raw;
    const activeText = e.quoteWrapped ? `“${cased}”` : cased;

    const baseHeroSize = (isVertical ? 74 : isSquare ? 82 : 104) * resScale;
    const lenRatio = activeText.length > 17 ? Math.max(0.6, 17 / activeText.length) : 1.0;
    const heroSize = Math.round(baseHeroSize * lenRatio);

    const poolLimit = Math.min(CENTER_MORPH_FONTS.length, e.fontPoolCount);
    const activeMorphFont = e.centerFontMorph
      ? CENTER_MORPH_FONTS[e.centerFontIndex % poolLimit]
      : CENTER_MORPH_FONTS[0];

    const centerFontSize = Math.round(heroSize * activeMorphFont.scale);
    const centerFontStyle = e.textCaseStyle === "mixedItalic" ? "italic" : activeMorphFont.style;
    const lockedCenterFontStr = `${centerFontStyle} ${activeMorphFont.weight} ${centerFontSize}px ${activeMorphFont.family}`;

    ctx.font = lockedCenterFontStr;
    const phraseMetrics = ctx.measureText(activeText);
    const pw = phraseMetrics.width;
    const ph = heroSize * 0.78;

    const lockedX = cx - pw / 2;
    const lockedBaselineY = cy + ph * (0.35 + activeMorphFont.yAdj);

    // Compute Background Dolly Zoom & Camera Motion (10 Distinct Effects)
    let bgZoom = 1.0;
    let extraCamRot = 0;
    let extraCamX = 0;
    let extraCamY = 0;

    if (e.isClimaxFrozen) {
      bgZoom = 1.24;
    } else if (e.bgZoomMode !== "off" && e.zoomDepth > 0.001) {
      const d = e.zoomDepth;
      const elapsed = Math.min(1.0, (now - seed.createdAt) / Math.max(80, e.cutIntervalMs));

      if (e.bgZoomMode === "alternating") {
        const eased = 1 - Math.pow(1 - elapsed, 2);
        const startScale = 1.0 - seed.zoomDirection * d * 0.75;
        const endScale = 1.0 + seed.zoomDirection * d * 0.95;
        bgZoom = startScale + (endScale - startScale) * eased;
      } else if (e.bgZoomMode === "vertigoIn") {
        bgZoom = 1.0 + Math.sin(now * 0.0015) * d * 1.15;
      } else if (e.bgZoomMode === "pulse") {
        bgZoom = 1.0 + d * 1.1 * Math.pow(1 - elapsed, 2.2);
      } else if (e.bgZoomMode === "randomJump") {
        bgZoom = seed.randomCutZoom;
      } else if (e.bgZoomMode === "kenBurnsIn") {
        // Continuous slow documentary push-in per cut
        bgZoom = 1.0 + elapsed * d * 0.95;
      } else if (e.bgZoomMode === "kenBurnsOut") {
        // Continuous slow documentary pull-out per cut
        bgZoom = 1.0 + (1.0 - elapsed) * d * 0.95;
      } else if (e.bgZoomMode === "crashSnap") {
        // Aggressive fast snap-zoom in first 25% of cut, then holds tight
        const snap = elapsed < 0.25 ? elapsed / 0.25 : 1.0;
        const easeSnap = 1 - Math.pow(1 - snap, 3);
        bgZoom = 1.0 + seed.zoomDirection * d * 1.15 * easeSnap;
      } else if (e.bgZoomMode === "handheldDrift") {
        // Organic macro handheld breathing + subtle pan
        bgZoom = 1.0 + d * 0.55 + Math.sin(now * 0.0032) * d * 0.45;
        extraCamX = Math.cos(now * 0.0024) * 28 * d * resScale;
        extraCamY = Math.sin(now * 0.0029) * 20 * d * resScale;
      } else if (e.bgZoomMode === "pendulumSwing") {
        // Rhythmic pendulum camera tilt + zoom wave
        bgZoom = 1.0 + d * 0.65 * Math.abs(Math.sin(now * 0.002));
        extraCamRot = Math.sin(now * 0.0022) * d * 0.14;
      }
    }

    if (now - e.lastHudSync > 120) {
      e.lastHudSync = now;
      setTelemetryText(`BG ZOOM: ${bgZoom.toFixed(2)}× | ${seqLabel}`);
    }

    // =========================================================================
    // LAYER 1: RENDER BACKGROUND NEWSPAPER INTO OFFSCREEN BUFFER
    // =========================================================================
    bgCtx.save();
    bgCtx.translate(cx + extraCamX, cy + extraCamY);
    bgCtx.rotate(extraCamRot);
    bgCtx.scale(bgZoom, bgZoom);
    bgCtx.translate(-cx, -cy);

    const r = Math.min(255, stock.r[0] + seed.paperDeltaR);
    const g = Math.min(255, stock.g[0] + seed.paperDeltaG);
    const b = Math.min(255, stock.b[0] + seed.paperDeltaB);
    bgCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    bgCtx.fillRect(-W, -H, W * 3, H * 3);

    bgCtx.save();
    bgCtx.translate(cx + seed.bgShiftX * resScale, cy + seed.bgShiftY * resScale);
    bgCtx.rotate(seed.tiltAngle);
    bgCtx.translate(-cx, -cy);
    bgCtx.textBaseline = "alphabetic";

    const lineSpacing = Math.round(heroSize * 1.42);
    const colWidth = isVertical ? W * 0.88 : isSquare ? W * 0.84 : W * 0.82;
    const topHeroY = lockedBaselineY - lineSpacing;
    const botHeroY = lockedBaselineY + lineSpacing;
    const mastY = topHeroY - Math.round(heroSize * 1.22);
    const dens = e.bgDensity;

    // Full-Page Varied-Size Background Text Fill (Eliminates upper/lower empty gaps in 9:16 & 1:1!)
    if (e.fillFullPage) {
      bgCtx.save();
      const baseFillerPx = Math.round((isVertical ? 24 : 21) * resScale * dens);
      const startX = cx - colWidth * 0.52;
      const maxZoneTop = mastY - Math.round(58 * resScale);
      const minZoneBot = botHeroY + Math.round(heroSize * 1.28);

      // Upper newspaper columns & mixed-size headlines
      let curY = Math.round(44 * resScale);
      let rowIdx = 0;
      while (curY < maxZoneTop) {
        const row = seed.fillerRows[rowIdx % seed.fillerRows.length];
        const pxSize = Math.max(12, Math.round(baseFillerPx * row.sizeScale));
        bgCtx.font = `${row.italic ? "italic" : "normal"} ${row.bold ? "700" : "400"} ${pxSize}px 'Libre Baskerville', Georgia, serif`;
        bgCtx.fillStyle = row.bold ? stock.ink : stock.faded;
        bgCtx.globalAlpha = row.bold ? 0.78 : 0.65;

        const textOut = isVertical ? row.text.slice(0, 48) : row.text;
        bgCtx.fillText(textOut, startX, curY);

        // Occasional thin column rule between rows
        if (rowIdx % 3 === 2) {
          bgCtx.strokeStyle = stock.rule;
          bgCtx.lineWidth = 1;
          bgCtx.beginPath();
          bgCtx.moveTo(startX, curY + Math.round(8 * resScale));
          bgCtx.lineTo(cx + colWidth * 0.52, curY + Math.round(8 * resScale));
          bgCtx.stroke();
        }
        curY += Math.round(pxSize * 1.48);
        rowIdx++;
      }

      // Lower newspaper columns & mixed-size headlines
      curY = minZoneBot;
      while (curY < H - Math.round(28 * resScale)) {
        const row = seed.fillerRows[(rowIdx + 7) % seed.fillerRows.length];
        const pxSize = Math.max(12, Math.round(baseFillerPx * row.sizeScale));
        bgCtx.font = `${row.italic ? "italic" : "normal"} ${row.bold ? "700" : "400"} ${pxSize}px 'Playfair Display', Georgia, serif`;
        bgCtx.fillStyle = row.bold ? stock.ink : stock.faded;
        bgCtx.globalAlpha = row.bold ? 0.78 : 0.65;

        const textOut = isVertical ? row.text.slice(0, 48) : row.text;
        bgCtx.fillText(textOut, startX, curY);

        if (rowIdx % 3 === 1) {
          bgCtx.strokeStyle = stock.rule;
          bgCtx.lineWidth = 1;
          bgCtx.beginPath();
          bgCtx.moveTo(startX, curY + Math.round(8 * resScale));
          bgCtx.lineTo(cx + colWidth * 0.52, curY + Math.round(8 * resScale));
          bgCtx.stroke();
        }
        curY += Math.round(pxSize * 1.48);
        rowIdx++;
      }
      bgCtx.restore();
    }

    // 14 Layout-Specific Architectural Backdrops
    if (seed.layout === "multiColumn") {
      const colCount = isVertical ? 2 : 3;
      const totalW = colWidth * 1.06;
      const singleColW = totalW / colCount;
      const startX = cx - totalW / 2;
      bgCtx.strokeStyle = stock.rule;
      bgCtx.lineWidth = 1.4;
      for (let c = 1; c < colCount; c++) {
        const rx = startX + c * singleColW;
        bgCtx.beginPath();
        bgCtx.moveTo(rx, 24 * resScale);
        bgCtx.lineTo(rx, H - 24 * resScale);
        bgCtx.stroke();
      }
    } else if (seed.layout === "ninetiesFront") {
      bgCtx.fillStyle = e.annoColor;
      bgCtx.fillRect(cx - colWidth * 0.52, mastY - 58 * resScale, 185 * resScale, 28 * resScale);
      bgCtx.fillStyle = "#ffffff";
      bgCtx.font = `900 ${Math.round(15 * resScale)}px 'Oswald', sans-serif`;
      bgCtx.fillText("EXCLUSIVE EDITION", cx - colWidth * 0.52 + 12 * resScale, mastY - 39 * resScale);
      bgCtx.strokeStyle = stock.ink;
      bgCtx.lineWidth = 2.5;
      bgCtx.strokeRect(cx + colWidth * 0.34, mastY - 58 * resScale, 130 * resScale, 44 * resScale);
      bgCtx.fillStyle = stock.ink;
      bgCtx.font = `900 ${Math.round(16 * resScale)}px 'Anton', sans-serif`;
      bgCtx.fillText("FINAL 50¢", cx + colWidth * 0.34 + 22 * resScale, mastY - 30 * resScale);
    } else if (seed.layout === "courtBrief") {
      const marginX = cx - colWidth * 0.52;
      bgCtx.strokeStyle = e.annoColor;
      bgCtx.lineWidth = 1.5;
      bgCtx.beginPath();
      bgCtx.moveTo(marginX + 42 * resScale, 20);
      bgCtx.lineTo(marginX + 42 * resScale, H - 20);
      bgCtx.moveTo(marginX + 48 * resScale, 20);
      bgCtx.lineTo(marginX + 48 * resScale, H - 20);
      bgCtx.stroke();
      bgCtx.font = `700 ${Math.round(15 * resScale * dens)}px 'Courier Prime', monospace`;
      bgCtx.fillStyle = stock.faded;
      const stepY = Math.round(34 * resScale * dens);
      for (let i = 0; i < 42; i++) {
        const ly = 58 * resScale + i * stepY;
        if (ly > H - 25) break;
        const lineNo = String(seed.depositionStartLine + i).padStart(2, "0");
        bgCtx.fillText(lineNo, marginX, ly);
      }
    } else if (seed.layout === "bookManifesto") {
      bgCtx.fillStyle = stock.faded;
      bgCtx.font = `600 ${Math.round(14 * resScale)}px 'Cinzel', Georgia, serif`;
      bgCtx.textAlign = "center";
      bgCtx.fillText(`CHAPTER ${seed.bookChapter}   •   PAGE ${seed.bookPage}`, cx, 54 * resScale);
      bgCtx.textAlign = "left";
      bgCtx.font = `900 ${Math.round(92 * resScale * dens)}px 'Playfair Display', Georgia, serif`;
      bgCtx.fillStyle = stock.ink;
      bgCtx.fillText(seed.template.top.charAt(0) || "T", cx - colWidth * 0.5, topHeroY - 12);
    } else if (seed.layout === "clippingsCollage") {
      seed.collageCards.forEach((card, idx) => {
        const cw = W * card.w;
        const ch = H * card.h;
        const px = cx + W * card.x;
        const py = cy + H * card.y;
        bgCtx.save();
        bgCtx.translate(px + cw / 2, py + ch / 2);
        bgCtx.rotate(card.rot);
        bgCtx.shadowColor = "rgba(0,0,0,0.28)";
        bgCtx.shadowBlur = 14;
        bgCtx.fillStyle = stock.isDark ? "#23232a" : "#f7f4eb";
        bgCtx.fillRect(-cw / 2, -ch / 2, cw, ch);
        bgCtx.shadowColor = "transparent";
        bgCtx.strokeStyle = stock.rule;
        bgCtx.lineWidth = 1.5;
        bgCtx.strokeRect(-cw / 2, -ch / 2, cw, ch);
        bgCtx.fillStyle = stock.faded;
        bgCtx.font = `700 ${Math.round(14 * resScale * dens)}px 'Libre Baskerville', serif`;
        bgCtx.fillText(idx % 2 === 0 ? seed.masthead : seed.byline, -cw / 2 + 16, -ch / 2 + 28);
        bgCtx.restore();
      });
    } else if (seed.layout === "wireService") {
      bgCtx.fillStyle = stock.ink;
      bgCtx.font = `700 ${Math.round(16 * resScale * dens)}px 'Space Mono', monospace`;
      bgCtx.fillText(`>>> ${seed.wireCode} // SEQ-${seed.vol}${seed.issue}`, cx - colWidth * 0.5, mastY - 12);
    } else if (seed.layout === "stockLedger") {
      const startX = cx - colWidth * 0.52;
      const rowY = mastY - 18 * resScale;
      bgCtx.font = `700 ${Math.round(14 * resScale * dens)}px 'Space Mono', monospace`;
      STOCK_TICKERS.forEach((tk, idx) => {
        const tx = startX + (idx % 3) * (colWidth * 0.35);
        const ty = rowY + Math.floor(idx / 3) * 24 * resScale;
        bgCtx.fillStyle = stock.ink;
        bgCtx.fillText(`${tk.sym} ${tk.val}`, tx, ty);
        bgCtx.fillStyle = tk.chg.startsWith("+") ? "#15803d" : e.annoColor;
        bgCtx.fillText(tk.chg, tx + 130 * resScale, ty);
      });
    } else if (seed.layout === "policeBlotter") {
      bgCtx.strokeStyle = stock.ink;
      bgCtx.lineWidth = 2;
      bgCtx.strokeRect(cx - colWidth * 0.52, mastY - 56 * resScale, colWidth * 1.04, 44 * resScale);
      bgCtx.fillStyle = stock.ink;
      bgCtx.font = `700 ${Math.round(15 * resScale * dens)}px 'Courier Prime', monospace`;
      bgCtx.fillText(`INCIDENT DOSSIER: ${seed.caseNumber}   |   STATUS: ACTIVE`, cx - colWidth * 0.49, mastY - 28 * resScale);
    } else if (seed.layout === "academicJournal") {
      bgCtx.fillStyle = stock.faded;
      bgCtx.font = `italic 700 ${Math.round(14 * resScale * dens)}px 'Libre Baskerville', serif`;
      bgCtx.fillText("ABSTRACT — Empirical observations confirm persistent non-linear resolve [1, 2].", cx - colWidth * 0.5, mastY + 46 * resScale);
    } else if (seed.layout === "classifiedAds") {
      const cols = isVertical ? 2 : 4;
      const boxW = (colWidth * 1.04) / cols;
      const startX = cx - (colWidth * 1.04) / 2;
      bgCtx.strokeStyle = stock.rule;
      bgCtx.lineWidth = 1;
      bgCtx.font = `400 ${Math.round(11.5 * resScale * dens)}px 'Libre Baskerville', serif`;
      bgCtx.fillStyle = stock.faded;
      for (let c = 0; c < cols; c++) {
        const bx = startX + c * boxW;
        bgCtx.strokeRect(bx, 28 * resScale, boxW - 6, 95 * resScale);
        bgCtx.fillText(CLASSIFIED_SNIPPETS[c % CLASSIFIED_SNIPPETS.length].slice(0, 30), bx + 8, 52 * resScale);
        bgCtx.strokeRect(bx, H - 125 * resScale, boxW - 6, 95 * resScale);
        bgCtx.fillText(CLASSIFIED_SNIPPETS[(c + 2) % CLASSIFIED_SNIPPETS.length].slice(0, 30), bx + 8, H - 98 * resScale);
      }
    } else if (seed.layout === "dictionaryEntry") {
      bgCtx.fillStyle = stock.faded;
      bgCtx.font = `700 ${Math.round(18 * resScale * dens)}px 'Libre Baskerville', serif`;
      bgCtx.fillText("resolve  /rɪˈzɒlv/  noun & verb  [Latin resolvere]", cx - colWidth * 0.48, mastY + 46 * resScale);
    } else if (seed.layout === "screenplay") {
      bgCtx.fillStyle = stock.ink;
      bgCtx.font = `700 ${Math.round(17 * resScale * dens)}px 'Courier Prime', monospace`;
      bgCtx.fillText(`INT. NEWSROOM ARCHIVE - NIGHT (SCENE ${seed.issue})`, cx - colWidth * 0.46, mastY + 42 * resScale);
      bgCtx.textAlign = "center";
      bgCtx.fillText("THE PROTAGONIST (V.O.)", cx, topHeroY - Math.round(heroSize * 0.72));
      bgCtx.textAlign = "left";
    } else if (seed.layout === "punkZine") {
      bgCtx.strokeStyle = stock.ink;
      bgCtx.lineWidth = 6;
      bgCtx.setLineDash([18, 8, 6, 8]);
      bgCtx.strokeRect(28, 28, W - 56, H - 56);
      bgCtx.setLineDash([]);
      bgCtx.fillStyle = stock.ink;
      bgCtx.fillRect(cx - colWidth * 0.5, mastY - 52 * resScale, 230 * resScale, 32 * resScale);
      bgCtx.fillStyle = stock.isDark ? "#000000" : "#fff038";
      bgCtx.font = `900 ${Math.round(16 * resScale)}px 'Anton', sans-serif`;
      bgCtx.fillText(seed.zineIssue, cx - colWidth * 0.5 + 14 * resScale, mastY - 30 * resScale);
    }

    // 90s CMYK Misregistration Echo
    if (stock.cmyk || e.themeOverlay === "ninetiesRetro") {
      bgCtx.font = `${seed.heroFont.style} ${seed.heroFont.weight} ${Math.round(heroSize * seed.heroFont.scale)}px ${seed.heroFont.family}`;
      bgCtx.fillStyle = "rgba(0, 174, 239, 0.22)";
      bgCtx.fillText(seed.template.top, lockedX - 180 + 3, topHeroY + 2);
    }

    // Surrounding Hero Headline Words
    const bgHeroPx = Math.round(heroSize * seed.heroFont.scale * dens);
    bgCtx.font = `${seed.heroFont.style} ${seed.heroFont.weight} ${bgHeroPx}px ${seed.heroFont.family}`;
    bgCtx.fillStyle = stock.ink;

    const leftText = seed.template.left + " ";
    const rightText = " " + seed.template.right;
    const leftW = bgCtx.measureText(leftText).width;
    const safeMargin = (seed.hlPadLeft + 12) * resScale;

    bgCtx.fillText(leftText, lockedX - leftW - safeMargin, lockedBaselineY);
    bgCtx.fillText(rightText, lockedX + pw + safeMargin, lockedBaselineY);

    const topCopy = seed.customLine || seed.template.top;
    bgCtx.font = `${seed.topLineFont.style} ${seed.topLineFont.weight} ${Math.round(heroSize * 0.94 * seed.topLineFont.scale * dens)}px ${seed.topLineFont.family}`;
    bgCtx.fillText(topCopy, lockedX - Math.min(leftW * 0.65, 220 * resScale), topHeroY);

    bgCtx.font = `${seed.bottomLineFont.style} ${seed.bottomLineFont.weight} ${Math.round(heroSize * 0.94 * seed.bottomLineFont.scale * dens)}px ${seed.bottomLineFont.family}`;
    bgCtx.fillText(seed.template.bottom, lockedX - Math.min(leftW * 0.45, 170 * resScale), botHeroY);

    // Crossed-out Negative Word
    if (e.strikeStyle === "bgCrossOut") {
      const negX = lockedX + pw + safeMargin + bgCtx.measureText(rightText).width + 24 * resScale;
      bgCtx.fillStyle = stock.faded;
      bgCtx.fillText(seed.negWord, negX, lockedBaselineY);
      const nw = bgCtx.measureText(seed.negWord).width;
      bgCtx.strokeStyle = e.annoColor;
      bgCtx.lineWidth = 5 * resScale;
      bgCtx.beginPath();
      bgCtx.moveTo(negX - 6, lockedBaselineY - heroSize * 0.28);
      bgCtx.lineTo(negX + nw + 6, lockedBaselineY - heroSize * 0.28);
      bgCtx.stroke();
    }

    // Masthead, Dateline, Divider Rules & Byline
    bgCtx.fillStyle = stock.ink;
    bgCtx.textAlign = "center";
    bgCtx.font = `800 ${Math.round((isVertical ? 21 : 26) * resScale)}px 'Inter', sans-serif`;
    const headerLabel =
      seed.layout === "courtBrief" ? `CASE FILE NO. ${seed.vol}-${seed.issue} // SUPERIOR COURT TRANSCRIPT` : seed.masthead;
    bgCtx.fillText(headerLabel, cx, mastY);

    bgCtx.fillStyle = stock.faded;
    bgCtx.font = `500 ${Math.round((isVertical ? 13 : 16) * resScale)}px 'Inter', sans-serif`;
    bgCtx.fillText(
      `${seed.day} · ${seed.month} ${seed.dateNum} ${seed.year} · VOL.${seed.vol} NO.${seed.issue}`,
      cx,
      mastY + 26 * resScale
    );
    bgCtx.textAlign = "left";

    bgCtx.strokeStyle = stock.rule;
    bgCtx.lineWidth = 1.4 * resScale;
    bgCtx.beginPath();
    bgCtx.moveTo(cx - colWidth * 0.56, mastY - 38 * resScale);
    bgCtx.lineTo(cx + colWidth * 0.56, mastY - 38 * resScale);
    bgCtx.moveTo(cx - colWidth * 0.56, botHeroY + Math.round(heroSize * 0.42));
    bgCtx.lineTo(cx + colWidth * 0.56, botHeroY + Math.round(heroSize * 0.42));
    bgCtx.stroke();

    bgCtx.fillStyle = stock.faded;
    bgCtx.font = `italic 400 ${Math.round((isVertical ? 17 : 21) * resScale)}px 'Libre Baskerville', Georgia, serif`;
    bgCtx.fillText(seed.byline, lockedX - 45 * resScale, botHeroY + Math.round(heroSize * 0.84));

    if (e.themeOverlay === "crimeEvidence" || e.propScraps) {
      bgCtx.fillStyle = stock.isDark ? "#000000" : "#111113";
      bgCtx.fillRect(cx - colWidth * 0.48, mastY - 72 * resScale, 190 * resScale, 22 * resScale);
      bgCtx.fillRect(cx + colWidth * 0.14, botHeroY + Math.round(heroSize * 1.15), 240 * resScale, 24 * resScale);
    }

    bgCtx.restore(); // End tilted typography

    // Fold Creases (Supports Cycle All + 6 Physical Fold Styles)
    if (seed.fold !== "none" && e.foldStyle !== "none") {
      bgCtx.save();
      const drawCreaseLine = (x1: number, y1: number, x2: number, y2: number, w = 3) => {
        bgCtx.strokeStyle = stock.creaseDark;
        bgCtx.lineWidth = w * resScale;
        bgCtx.beginPath();
        bgCtx.moveTo(x1, y1);
        bgCtx.lineTo(x2, y2);
        bgCtx.stroke();
        bgCtx.strokeStyle = stock.creaseLight;
        bgCtx.lineWidth = Math.max(1.5, (w - 1) * resScale);
        bgCtx.beginPath();
        bgCtx.moveTo(x1, y1 + 3 * resScale);
        bgCtx.lineTo(x2, y2 + 3 * resScale);
        bgCtx.stroke();
      };
      if (seed.fold === "horizontal") {
        drawCreaseLine(0, H * 0.505, W, H * 0.505);
      } else if (seed.fold === "crossQuarter") {
        drawCreaseLine(0, H * 0.505, W, H * 0.505);
        drawCreaseLine(W * 0.5, 0, W * 0.5, H);
      } else if (seed.fold === "accordion") {
        drawCreaseLine(0, H * 0.33, W, H * 0.33);
        drawCreaseLine(0, H * 0.67, W, H * 0.67);
      } else if (seed.fold === "triFold") {
        drawCreaseLine(W * 0.333, 0, W * 0.333, H);
        drawCreaseLine(W * 0.666, 0, W * 0.666, H);
      } else if (seed.fold === "diagonal") {
        drawCreaseLine(W * 0.58, 0, W, H * 0.44);
        drawCreaseLine(0, H * 0.62, W * 0.38, H);
      } else if (seed.fold === "crumpled") {
        seed.crumpleLines.forEach((ln) => {
          drawCreaseLine(ln.x1 * W, ln.y1 * H, ln.x2 * W, ln.y2 * H, 2);
        });
      }
      bgCtx.restore();
    }

    // 10 Atmospheric Overlays
    if (e.themeOverlay !== "none") {
      const alpha = e.overlayIntensity;
      bgCtx.save();
      if (e.themeOverlay === "bloodStains") {
        seed.bloodBlobs.forEach((blob) => {
          const bx = W * blob.xRatio;
          const by = H * blob.yRatio;
          const rad = blob.radius * resScale;
          const pulseAlpha = alpha * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(now * 0.0018 + blob.phase)));
          const grad = bgCtx.createRadialGradient(bx, by, rad * 0.1, bx, by, rad);
          grad.addColorStop(0, `rgba(115, 8, 14, ${pulseAlpha})`);
          grad.addColorStop(0.65, `rgba(148, 14, 20, ${pulseAlpha * 0.65})`);
          grad.addColorStop(1, "rgba(120, 10, 15, 0)");
          bgCtx.fillStyle = grad;
          bgCtx.beginPath();
          bgCtx.arc(bx, by, rad, 0, Math.PI * 2);
          bgCtx.fill();

          blob.droplets.forEach((drop) => {
            const dx = bx + Math.cos(drop.ang) * rad * drop.dist;
            const dy = by + Math.sin(drop.ang) * rad * drop.dist;
            bgCtx.fillStyle = `rgba(125, 10, 16, ${pulseAlpha * 0.85})`;
            bgCtx.beginPath();
            bgCtx.arc(dx, dy, drop.r * resScale, 0, Math.PI * 2);
            bgCtx.fill();
          });
        });
      } else if (e.themeOverlay === "ninetiesRetro") {
        bgCtx.fillStyle = `rgba(217, 168, 78, ${alpha * 0.14})`;
        bgCtx.fillRect(0, 0, W, H);
      } else if (e.themeOverlay === "crimeEvidence") {
        bgCtx.strokeStyle = `rgba(220, 38, 38, ${alpha * 0.35})`;
        bgCtx.lineWidth = 3 * resScale;
        bgCtx.strokeRect(36 * resScale, 36 * resScale, W - 72 * resScale, H - 72 * resScale);
      } else if (e.themeOverlay === "coffeeWater") {
        bgCtx.strokeStyle = `rgba(120, 72, 32, ${alpha * 0.38})`;
        bgCtx.lineWidth = 7 * resScale;
        bgCtx.beginPath();
        bgCtx.arc(W * 0.82, H * 0.24, 76 * resScale, 0, Math.PI * 2);
        bgCtx.stroke();
      } else if (e.themeOverlay === "burntEdges") {
        const burnGrad = bgCtx.createRadialGradient(
          W / 2,
          H / 2,
          Math.min(W, H) * 0.35,
          W / 2,
          H / 2,
          Math.max(W, H) * 0.72
        );
        burnGrad.addColorStop(0, "rgba(0,0,0,0)");
        burnGrad.addColorStop(0.75, `rgba(92, 46, 14, ${alpha * 0.35})`);
        burnGrad.addColorStop(1, `rgba(24, 10, 4, ${alpha * 0.85})`);
        bgCtx.fillStyle = burnGrad;
        bgCtx.fillRect(0, 0, W, H);
      } else if (e.themeOverlay === "filmDust") {
        bgCtx.strokeStyle = `rgba(40, 35, 30, ${alpha * 0.35})`;
        bgCtx.lineWidth = 1.5;
        for (let s = 0; s < 5; s++) {
          const sx = ((seed.grainOffsetX * (s + 3) * 97) % W);
          bgCtx.beginPath();
          bgCtx.moveTo(sx, 0);
          bgCtx.lineTo(sx + (s % 2 === 0 ? 4 : -4), H);
          bgCtx.stroke();
        }
      } else if (e.themeOverlay === "vhsGlitch") {
        const barY = ((now * 0.25) % H);
        bgCtx.fillStyle = `rgba(0, 240, 255, ${alpha * 0.14})`;
        bgCtx.fillRect(0, barY, W, 18 * resScale);
        bgCtx.fillStyle = `rgba(255, 0, 85, ${alpha * 0.14})`;
        bgCtx.fillRect(0, (barY + 120) % H, W, 10 * resScale);
      } else if (e.themeOverlay === "halftoneDots") {
        bgCtx.fillStyle = `rgba(20, 20, 24, ${alpha * 0.18})`;
        const step = Math.round(18 * resScale);
        for (let y = 0; y < H; y += step) {
          for (let x = (y / step) % 2 === 0 ? 0 : step / 2; x < W; x += step) {
            bgCtx.beginPath();
            bgCtx.arc(x, y, 2.2 * resScale, 0, Math.PI * 2);
            bgCtx.fill();
          }
        }
      } else if (e.themeOverlay === "midnightNoir") {
        const noirGrad = bgCtx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.18, W / 2, H / 2, Math.max(W, H) * 0.65);
        noirGrad.addColorStop(0, "rgba(0,0,0,0)");
        noirGrad.addColorStop(1, `rgba(0, 0, 0, ${alpha * 0.78})`);
        bgCtx.fillStyle = noirGrad;
        bgCtx.fillRect(0, 0, W, H);
      }
      bgCtx.restore();
    }

    // Tactile Props (Taped Photos, Stamps, Margin Pen Notes)
    if (e.propPhotos && customPhotosRef.current.length > 0) {
      customPhotosRef.current.forEach((photo) => {
        bgCtx.save();
        bgCtx.translate(W * photo.x, H * photo.y);
        bgCtx.scale(resScale * e.photoScale * photo.scale, resScale * e.photoScale * photo.scale);
        bgCtx.rotate(photo.rotation + e.photoTiltRad);
        bgCtx.shadowColor = "rgba(0,0,0,0.32)";
        bgCtx.shadowBlur = 12;
        bgCtx.fillStyle = "#f4f1ea";
        bgCtx.fillRect(-118, -93, 236, 198);
        bgCtx.shadowColor = "transparent";
        bgCtx.drawImage(photo.canvas, -110, -85, 220, 170);
        bgCtx.fillStyle = "rgba(245, 230, 170, 0.78)";
        bgCtx.fillRect(-42, -104, 84, 22);
        bgCtx.restore();
      });
    } else if (e.propPhotos && (seed.showPhoto || customPinPosRef.current.pinned) && halftonePhotosRef.current.length > 0) {
      const photo = halftonePhotosRef.current[seed.photoVariant % halftonePhotosRef.current.length];
      const targetX = customPinPosRef.current.pinned ? W * customPinPosRef.current.x : W * seed.photoXRatio;
      const targetY = customPinPosRef.current.pinned ? H * customPinPosRef.current.y : H * seed.photoYRatio;
      const targetAngle = customPinPosRef.current.pinned ? e.photoTiltRad : seed.photoAngle;
      const pScale = resScale * e.photoScale;
      bgCtx.save();
      bgCtx.translate(targetX, targetY);
      bgCtx.scale(pScale, pScale);
      bgCtx.rotate(targetAngle);
      bgCtx.shadowColor = "rgba(0,0,0,0.32)";
      bgCtx.shadowBlur = 12;
      bgCtx.fillStyle = "#f4f1ea";
      bgCtx.fillRect(-118, -93, 236, 198);
      bgCtx.shadowColor = "transparent";
      bgCtx.drawImage(photo, -110, -85, 220, 170);
      bgCtx.fillStyle = "rgba(245, 230, 170, 0.78)";
      bgCtx.fillRect(-42, -104, 84, 22);
      bgCtx.restore();
    }

    if (e.propStamps && (seed.showStamp || e.isClimaxFrozen || customStampPosRef.current.pinned)) {
      const label = e.isClimaxFrozen ? "CASE CLOSED" : seed.stampText;
      const sx = customStampPosRef.current.pinned
        ? W * customStampPosRef.current.x
        : e.isClimaxFrozen
          ? cx + pw * 0.36
          : W * seed.stampXRatio;
      const sy = customStampPosRef.current.pinned
        ? H * customStampPosRef.current.y
        : e.isClimaxFrozen
          ? cy - ph * 1.45
          : H * seed.stampYRatio;
      bgCtx.save();
      bgCtx.translate(sx, sy);
      bgCtx.scale(resScale, resScale);
      bgCtx.rotate(seed.stampAngle);
      bgCtx.strokeStyle = e.annoColor;
      bgCtx.fillStyle = e.annoColor;
      bgCtx.lineWidth = 4;
      bgCtx.font = "900 26px 'Oswald', sans-serif";
      const tw = bgCtx.measureText(label).width;
      bgCtx.strokeRect(-tw / 2 - 14, -22, tw + 28, 38);
      bgCtx.fillText(label, -tw / 2, 6);
      bgCtx.restore();
    }

    if (e.propPenNotes) {
      const nx = cx + seed.penSide * (pw * 0.5 + 135 * resScale);
      const ny = cy + seed.penYOffset * resScale;
      if (nx > 70 * resScale && nx < W - 180 * resScale) {
        bgCtx.save();
        bgCtx.translate(nx, ny);
        bgCtx.scale(resScale, resScale);
        bgCtx.rotate(seed.penSide * -0.08);
        bgCtx.fillStyle = e.annoColor;
        bgCtx.font = "700 28px 'Caveat', cursive";
        bgCtx.fillText(seed.penNote, 0, 0);
        bgCtx.restore();
      }
    }

    if (grainPatternRef.current) {
      bgCtx.save();
      bgCtx.translate(seed.grainOffsetX, seed.grainOffsetY);
      bgCtx.fillStyle = grainPatternRef.current;
      bgCtx.fillRect(-W, -H, W * 3, H * 3);
      bgCtx.restore();
    }

    bgCtx.restore();

    // =========================================================================
    // COMPOSITE LAYER 1 TO MAIN CANVAS (WITH OPTIONAL RACK FOCUS BLUR)
    // =========================================================================
    ctx.save();
    if (e.fxRackFocus && e.rackFocusBlur > 0.1) {
      const zoomDelta = Math.abs(bgZoom - 1.0);
      const blurPx = (e.rackFocusBlur * resScale * (0.65 + zoomDelta * 2.2)).toFixed(2);
      ctx.filter = `blur(${blurPx}px)`;
    }
    ctx.drawImage(bgBuf, 0, 0);
    ctx.restore();

    // =========================================================================
    // LAYER 2: 100% LOCKED & RAZOR-SHARP CENTER HIGHLIGHTER + MORPHING FONT
    // =========================================================================
    const boxX = lockedX - seed.hlPadLeft * resScale;
    const boxW = pw + (seed.hlPadLeft + seed.hlPadRight) * resScale;

    if (e.underlineStyle !== "none") {
      ctx.save();
      ctx.globalCompositeOperation = stock.isDark || e.underlineStyle !== "boxHighlight" ? "source-over" : "multiply";
      ctx.fillStyle = e.hlColor;
      ctx.strokeStyle = e.hlColor;

      if (e.underlineStyle === "boxHighlight") {
        const padY = (isVertical ? 12 : 16) * resScale;
        const boxY = cy - ph / 2 - padY;
        const boxH = ph + padY * 2;
        ctx.beginPath();
        ctx.moveTo(boxX + 3 * resScale, boxY + seed.hlTopJitter * resScale);
        ctx.lineTo(boxX + boxW - 2 * resScale, boxY - seed.hlTopJitter * resScale);
        ctx.lineTo(boxX + boxW + 4 * resScale, boxY + boxH + seed.hlBotJitter * resScale);
        ctx.lineTo(boxX - 3 * resScale, boxY + boxH - seed.hlBotJitter * resScale);
        ctx.closePath();
        ctx.fill();
      } else if (e.underlineStyle === "thickMarker") {
        ctx.fillRect(boxX, lockedBaselineY - 6 * resScale, boxW, (isVertical ? 14 : 18) * resScale);
      } else if (e.underlineStyle === "doubleEditorial") {
        ctx.lineWidth = 4 * resScale;
        ctx.beginPath();
        ctx.moveTo(boxX, lockedBaselineY + 12 * resScale);
        ctx.lineTo(boxX + boxW, lockedBaselineY + 12 * resScale);
        ctx.moveTo(boxX, lockedBaselineY + 20 * resScale);
        ctx.lineTo(boxX + boxW, lockedBaselineY + 20 * resScale);
        ctx.stroke();
      } else if (e.underlineStyle === "handPen") {
        ctx.lineWidth = 5 * resScale;
        ctx.beginPath();
        ctx.moveTo(boxX, lockedBaselineY + 14 * resScale);
        ctx.quadraticCurveTo(cx, lockedBaselineY + 22 * resScale, boxX + boxW, lockedBaselineY + 12 * resScale);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (e.fxChromatic) {
      ctx.save();
      ctx.font = lockedCenterFontStr;
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "rgba(255, 0, 60, 0.24)";
      ctx.fillText(activeText, lockedX - 2.2 * resScale, lockedBaselineY);
      ctx.fillStyle = "rgba(0, 225, 255, 0.24)";
      ctx.fillText(activeText, lockedX + 2.2 * resScale, lockedBaselineY);
      ctx.restore();
    }

    ctx.save();
    ctx.font = lockedCenterFontStr;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = e.inkColor;
    ctx.fillText(activeText, lockedX, lockedBaselineY);
    ctx.restore();

    if (e.strikeStyle === "singleSlash" || e.strikeStyle === "doubleCross") {
      ctx.save();
      ctx.strokeStyle = e.annoColor;
      ctx.lineWidth = (isVertical ? 5 : 7) * resScale;
      const midY = cy + 2 * resScale;
      ctx.beginPath();
      ctx.moveTo(boxX - 6 * resScale, midY);
      ctx.lineTo(boxX + boxW + 6 * resScale, midY);
      if (e.strikeStyle === "doubleCross") {
        ctx.moveTo(boxX - 6 * resScale, midY - 12 * resScale);
        ctx.lineTo(boxX + boxW + 6 * resScale, midY - 12 * resScale);
      }
      ctx.stroke();
      ctx.restore();
    }

    // User Freehand Annotations (Pen Circles & Marker Strokes drawn directly on Canvas)
    const allStrokes = activeStrokeRef.current
      ? [...userStrokesRef.current, activeStrokeRef.current]
      : userStrokesRef.current;
    if (allStrokes.length > 0) {
      allStrokes.forEach((stroke) => {
        if (stroke.points.length < 2) return;
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        if (stroke.tool === "highlighter") {
          ctx.globalCompositeOperation = stock.isDark ? "source-over" : "multiply";
          ctx.strokeStyle = stroke.color;
          ctx.lineWidth = 26 * resScale;
        } else {
          ctx.strokeStyle = stroke.color;
          ctx.lineWidth = 5 * resScale;
        }
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x * W, stroke.points[0].y * H);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x * W, stroke.points[i].y * H);
        }
        ctx.stroke();
        ctx.restore();
      });
    }

    // =========================================================================
    // LAYER 3: VIGNETTE, CRT SCANLINES & SHUTTER FLASH
    // =========================================================================
    const vigGrad = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.22, cx, cy, Math.max(W, H) * 0.74);
    vigGrad.addColorStop(0, "rgba(0,0,0,0)");
    vigGrad.addColorStop(1, `rgba(0,0,0,${stock.vignette})`);
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, W, H);

    if (e.fxScanlines) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
      const step = Math.round(4 * resScale);
      for (let y = 0; y < H; y += step) {
        ctx.fillRect(0, y, W, 1.5 * resScale);
      }
    }

    if (e.shutterFlashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 253, 245, ${e.shutterFlashAlpha})`;
      ctx.fillRect(0, 0, W, H);
      e.shutterFlashAlpha *= 0.68;
    }
  }, []);

  // ==========================================
  // 8. CANVAS RESIZE (1080p / 1440p) & 60FPS LOOP
  // ==========================================
  useEffect(() => {
    const canvas = canvasRef.current;
    const bgBuf = bgBufferRef.current;
    if (!canvas || !bgBuf) return;

    const is1440 = exportRes === "1440p";
    let w = 1920;
    let h = 1080;
    if (aspect === "16:9") {
      w = is1440 ? 2560 : 1920;
      h = is1440 ? 1440 : 1080;
    } else if (aspect === "9:16") {
      w = is1440 ? 1440 : 1080;
      h = is1440 ? 2560 : 1920;
    } else {
      w = is1440 ? 1440 : 1080;
      h = is1440 ? 1440 : 1080;
    }

    canvas.width = w;
    canvas.height = h;
    bgBuf.width = w;
    bgBuf.height = h;

    if (!engineRef.current.currentCutSeed) {
      engineRef.current.currentCutSeed = createCutSeed();
    }
    renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
  }, [aspect, exportRes, createCutSeed, renderDirectorFrame]);

  useEffect(() => {
    let rafId = 0;

    const drawWaveform = (isBeatNow: boolean) => {
      const wfCanvas = waveformCanvasRef.current;
      const e = engineRef.current;
      if (!wfCanvas || !e.hasCustomAudio) return;
      const wfCtx = wfCanvas.getContext("2d");
      if (!wfCtx) return;

      const W = wfCanvas.width;
      const H = wfCanvas.height;
      wfCtx.fillStyle = "#09090b";
      wfCtx.fillRect(0, 0, W, H);

      let dur = 1;
      let cur = 0;
      if (e.audioSourceType === "youtube" && ytPlayerRef.current?.getDuration) {
        dur = ytPlayerRef.current.getDuration() || 1;
        cur = ytPlayerRef.current.getCurrentTime() || 0;
      } else if (uploadedAudioElRef.current) {
        dur = uploadedAudioElRef.current.duration || 1;
        cur = uploadedAudioElRef.current.currentTime || 0;
      }
      const progressRatio = Math.min(1, Math.max(0, cur / dur));
      setMusicTimeText(`${formatSec(cur)} / ${formatSec(dur)}`);
      setBeatLedActive(isBeatNow);

      const threshold = 1.05 - e.beatSensitivity;
      const peaks = waveformPeaksRef.current;
      if (peaks.length > 0) {
        const barW = W / peaks.length;
        peaks.forEach((pk, idx) => {
          const x = idx * barW;
          const barH = Math.max(4, pk * (H - 10));
          const isPast = idx / peaks.length <= progressRatio;
          const isSpike = pk >= threshold;
          wfCtx.fillStyle = isPast ? (isSpike ? "#fff038" : "#eab308") : isSpike ? "#71717a" : "#27272a";
          wfCtx.fillRect(x + 0.5, (H - barH) / 2, Math.max(1.5, barW - 1.2), barH);
        });
      }

      wfCtx.fillStyle = "#ffffff";
      wfCtx.fillRect(progressRatio * W - 1, 0, 2, H);
    };

    const advanceSequence = (now: number) => {
      const e = engineRef.current;
      let transitioned = false;
      if (e.seqMode === "storyboard" && e.storyboardPhrases.length > 0) {
        e.cutsInCurrentPhrase++;
        const isLast = e.storyboardIndex === e.storyboardPhrases.length - 1;
        if (e.cutsInCurrentPhrase >= e.cutsPerPhrase) {
          if (isLast && e.climaxFreeze && !e.isClimaxFrozen) {
            e.isClimaxFrozen = true;
            e.climaxFreezeUntil = now + 1150;
            transitioned = true;
          } else {
            e.isClimaxFrozen = false;
            e.cutsInCurrentPhrase = 0;
            e.storyboardIndex = (e.storyboardIndex + 1) % e.storyboardPhrases.length;
            transitioned = true;
          }
        }
      } else if (e.seqMode === "wordReveal") {
        const words = (e.phrase.trim() || "PROVE THEM WRONG").split(/\s+/).filter(Boolean);
        e.cutsInCurrentPhrase++;
        if (e.cutsInCurrentPhrase >= Math.max(2, Math.floor(e.cutsPerPhrase / 2))) {
          e.cutsInCurrentPhrase = 0;
          e.wordRevealCount = (e.wordRevealCount % words.length) + 1;
          transitioned = true;
        }
      } else if (e.seqMode === "charReveal") {
        const fullStr = e.phrase.trim() || "PROVE THEM WRONG";
        e.cutsInCurrentPhrase++;
        const stepCuts = Math.max(1, Math.floor(e.cutsPerPhrase / 4));
        if (e.cutsInCurrentPhrase >= stepCuts) {
          e.cutsInCurrentPhrase = 0;
          if (e.charRevealCount >= fullStr.length) {
            e.charRevealCount = 1;
            transitioned = true;
          } else {
            e.charRevealCount++;
            if (fullStr[e.charRevealCount - 1] === " " && e.charRevealCount < fullStr.length) {
              e.charRevealCount++;
            }
            if (e.charRevealCount === fullStr.length) transitioned = true;
          }
        }
      }
      if (transitioned && e.fxShutterFlash) {
        e.shutterFlashAlpha = 0.72;
      }
      return transitioned;
    };

    const loop = (now: number) => {
      const e = engineRef.current;
      if (e.isPlaying && !e.isExportingOffscreen) {
        if (e.isClimaxFrozen && now < e.climaxFreezeUntil) {
          if (e.currentCutSeed) renderDirectorFrame(e.currentCutSeed, now);
          rafId = requestAnimationFrame(loop);
          return;
        } else if (e.isClimaxFrozen) {
          e.isClimaxFrozen = false;
          e.cutsInCurrentPhrase = 0;
          e.storyboardIndex = 0;
        }

        let didCut = false;
        if (e.hasCustomAudio && e.beatSyncEnabled) {
          if (e.audioSourceType === "youtube") {
            const beatMs = 60000 / Math.max(60, Math.min(180, e.ytBpm));
            const playingYt = ytPlayerRef.current?.getPlayerState?.() === 1;
            const isBeat = playingYt && now - e.lastBeatTriggerTime >= beatMs;
            drawWaveform(isBeat);
            if (isBeat) {
              e.lastBeatTriggerTime = now;
              didCut = true;
            }
          } else if (analyserNodeRef.current && freqDataRef.current) {
            analyserNodeRef.current.getByteFrequencyData(freqDataRef.current);
            let bassSum = 0;
            for (let i = 0; i < 10; i++) bassSum += freqDataRef.current[i];
            const bassNorm = bassSum / 10 / 255;
            const triggerLevel = 1.02 - e.beatSensitivity * 0.58;
            const minCooldown = Math.max(80, e.cutIntervalMs * 0.72);
            const isBeat = bassNorm >= triggerLevel && now - e.lastBeatTriggerTime >= minCooldown;
            drawWaveform(isBeat);
            if (isBeat) {
              e.lastBeatTriggerTime = now;
              didCut = true;
            }
          }
        } else {
          // Still keep waveform playhead moving when music is playing without Beat-Sync
          if (e.hasCustomAudio) drawWaveform(false);
          if (now - e.lastCutTimestamp >= e.cutIntervalMs) {
            didCut = true;
          }
        }

        if (didCut) {
          const heavy = advanceSequence(now);
          e.currentCutSeed = createCutSeed();
          if (e.morphSpeed === "everyCut") {
            advanceCenterFont();
            e.lastFontMorphTimestamp = now;
          }
          playCutFoley(heavy);
          e.lastCutTimestamp = now;
        }

        if (e.centerFontMorph && e.morphSpeed !== "everyCut") {
          const morphMs =
            e.morphSpeed === "hyper"
              ? Math.max(38, e.cutIntervalMs / 3)
              : Math.max(55, e.cutIntervalMs / 2);
          if (now - e.lastFontMorphTimestamp >= morphMs) {
            advanceCenterFont();
            e.lastFontMorphTimestamp = now;
          }
        }

        if (!e.currentCutSeed) e.currentCutSeed = createCutSeed();
        renderDirectorFrame(e.currentCutSeed, now);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [advanceCenterFont, createCutSeed, playCutFoley, renderDirectorFrame]);

  // ==========================================
  // 10. DETERMINISTIC WEBCODECS MP4 EXPORT (ZERO-DROP) + FALLBACK
  // ==========================================
  const handleRecordExport = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Allow pressing R or button again to cancel an active export
    if (isRecording) {
      cancelExportRef.current = true;
      return;
    }

    cancelExportRef.current = false;
    const totalFrames = Math.max(1, Math.round(exportDuration * exportFps));
    const stepMs = 1000 / exportFps;
    const frameDurationUs = Math.round(stepMs * 1000);
    const exportEngine = engineRef.current;
    const shouldMuxUploadedAudio =
      exportEngine.audioEnabled && exportEngine.hasCustomAudio && exportEngine.audioSourceType === "htmlAudio";
    const uploadedAudioBuffer = shouldMuxUploadedAudio ? uploadedAudioBufferRef.current : null;
    const shouldRenderFoley = exportEngine.audioEnabled && exportEngine.foleyVolume > 0.01;
    const shouldMuxAudio = shouldMuxUploadedAudio || shouldRenderFoley;

    // Path A: Deterministic Frame-by-Frame WebCodecs H.264 + mp4-muxer (Zero Dropped Frames!)
    const canUseWebCodecs = typeof (window as unknown as { VideoEncoder?: unknown }).VideoEncoder !== "undefined" &&
      typeof (window as unknown as { VideoFrame?: unknown }).VideoFrame !== "undefined" &&
      (!shouldMuxUploadedAudio || uploadedAudioBuffer !== null);

    if (canUseWebCodecs) {
      let audioEncoder: any = null;
      try {
        // Dynamically load pure-JS mp4-muxer via ESM CDN
        // @ts-ignore - runtime ESM import for zero-dependency client-side MP4 muxing
        const Mp4Muxer = await import(/* webpackIgnore: true */ "https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/+esm");

        const W = canvas.width;
        const H = canvas.height;
        const bitrate = exportRes === "1440p" ? 28_000_000 : 18_000_000;
        const AudioEncoderCtor = (window as unknown as { AudioEncoder?: any }).AudioEncoder;
        const AudioDataCtor = (window as unknown as { AudioData?: any }).AudioData;
        const audioNumberOfChannels = shouldMuxAudio
          ? uploadedAudioBuffer
            ? Math.min(2, uploadedAudioBuffer.numberOfChannels)
            : 2
          : 0;
        const audioSampleRate = uploadedAudioBuffer?.sampleRate ?? 48_000;
        const audioConfig = shouldMuxAudio
          ? {
              codec: "mp4a.40.2",
              sampleRate: audioSampleRate,
              numberOfChannels: audioNumberOfChannels,
              bitrate: 192_000,
            }
          : null;

        if (audioConfig) {
          if (!AudioEncoderCtor || !AudioDataCtor) {
            throw new Error("AAC audio encoding is unavailable");
          }
          const audioSupport = await AudioEncoderCtor.isConfigSupported(audioConfig);
          if (!audioSupport.supported) {
            throw new Error("AAC audio encoding is unsupported");
          }
        }

        const muxer = new Mp4Muxer.Muxer({
          target: new Mp4Muxer.ArrayBufferTarget(),
          video: {
            codec: "avc",
            width: W,
            height: H,
          },
          ...(audioConfig
            ? {
                audio: {
                  codec: "aac",
                  sampleRate: audioSampleRate,
                  numberOfChannels: audioNumberOfChannels,
                },
              }
            : {}),
          fastStart: "in-memory",
        });

        let encoderFailed = false;
        let audioEncoderFailed = false;
        const VideoEncoderCtor = (window as unknown as { VideoEncoder: any }).VideoEncoder;
        const VideoFrameCtor = (window as unknown as { VideoFrame: any }).VideoFrame;

        const videoEncoder = new VideoEncoderCtor({
          output: (chunk: any, meta: any) => {
            const data = new Uint8Array(chunk.byteLength);
            chunk.copyTo(data);
            const duration =
              typeof chunk.duration === "number" && Number.isFinite(chunk.duration) && chunk.duration > 0
                ? chunk.duration
                : frameDurationUs;
            muxer.addVideoChunkRaw(data, chunk.type, chunk.timestamp, duration, meta);
          },
          error: () => {
            encoderFailed = true;
          },
        });

        const audioChunkDurations = new Map<number, number>();
        const audioChannels = uploadedAudioBuffer
          ? Array.from({ length: audioNumberOfChannels }, (_, index) =>
              uploadedAudioBuffer.getChannelData(index),
            )
          : [];
        const audioDurationFrames = shouldMuxAudio
          ? Math.round(exportDuration * audioSampleRate)
          : 0;
        const sourceStartFrame = uploadedAudioBuffer
          ? Math.floor((uploadedAudioElRef.current?.currentTime ?? 0) * audioSampleRate)
          : 0;
        const audioGain = exportEngine.audioEnabled ? 0.92 * exportEngine.droneVolume : 0;
        if (audioConfig && AudioEncoderCtor && AudioDataCtor) {
          audioEncoder = new AudioEncoderCtor({
            output: (chunk: any, meta: any) => {
              const data = new Uint8Array(chunk.byteLength);
              chunk.copyTo(data);
              const fallbackDuration =
                audioChunkDurations.get(chunk.timestamp) ?? Math.round((1024 * 1_000_000) / audioSampleRate);
              const duration =
                typeof chunk.duration === "number" && Number.isFinite(chunk.duration) && chunk.duration > 0
                  ? chunk.duration
                  : fallbackDuration;
              muxer.addAudioChunkRaw(data, chunk.type, chunk.timestamp, duration, meta);
              audioChunkDurations.delete(chunk.timestamp);
            },
            error: () => {
              audioEncoderFailed = true;
            },
          });
          audioEncoder.configure(audioConfig);
        }

        // Level 5.1 supports up to 4K/1440p60; Level 4.2 supports 1080p60
        const avcCodec = exportRes === "1440p" ? "avc1.640033" : "avc1.64002a";
        const support = await VideoEncoderCtor.isConfigSupported({
          codec: avcCodec,
          width: W,
          height: H,
          bitrate,
          framerate: exportFps,
        });

        if (!support.supported) {
          throw new Error("AVC codec config unsupported on this GPU");
        }

        videoEncoder.configure({
          codec: avcCodec,
          width: W,
          height: H,
          bitrate,
          framerate: exportFps,
        });

        setIsRecording(true);
        setStatusMessage(null);
        engineRef.current.isExportingOffscreen = true;

        let simNow = performance.now();
        const e = engineRef.current;
        e.lastCutTimestamp = simNow;
        e.lastFontMorphTimestamp = simNow;
        if (!e.currentCutSeed) e.currentCutSeed = createCutSeed();

        const foleyEvents: Array<{ frame: number; style: FoleyVariant; isHeavy: boolean }> = [];
        for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
          if (cancelExportRef.current || encoderFailed || audioEncoderFailed) break;

          simNow += stepMs;

          // Deterministic cut & sequence stepping
          if (e.isClimaxFrozen && simNow >= e.climaxFreezeUntil) {
            e.isClimaxFrozen = false;
            e.cutsInCurrentPhrase = 0;
            e.storyboardIndex = 0;
          }

          if (!e.isClimaxFrozen) {
            const interval =
              e.hasCustomAudio && e.beatSyncEnabled && e.audioSourceType === "youtube"
                ? 60000 / Math.max(60, Math.min(180, e.ytBpm))
                : e.cutIntervalMs;

            if (simNow - e.lastCutTimestamp >= interval) {
              // Advance sequence state deterministically
              let heavyPhraseHit = false;
              if (e.seqMode === "storyboard" && e.storyboardPhrases.length > 0) {
                e.cutsInCurrentPhrase++;
                const isLast = e.storyboardIndex === e.storyboardPhrases.length - 1;
                if (e.cutsInCurrentPhrase >= e.cutsPerPhrase) {
                  heavyPhraseHit = true;
                  if (isLast && e.climaxFreeze && !e.isClimaxFrozen) {
                    e.isClimaxFrozen = true;
                    e.climaxFreezeUntil = simNow + 1150;
                  } else {
                    e.cutsInCurrentPhrase = 0;
                    e.storyboardIndex = (e.storyboardIndex + 1) % e.storyboardPhrases.length;
                  }
                }
              } else if (e.seqMode === "wordReveal") {
                const words = (e.phrase.trim() || "PROVE THEM WRONG").split(/\s+/).filter(Boolean);
                e.cutsInCurrentPhrase++;
                if (e.cutsInCurrentPhrase >= Math.max(2, Math.floor(e.cutsPerPhrase / 2))) {
                  heavyPhraseHit = true;
                  e.cutsInCurrentPhrase = 0;
                  e.wordRevealCount = (e.wordRevealCount % words.length) + 1;
                }
              } else if (e.seqMode === "charReveal") {
                const fullStr = e.phrase.trim() || "PROVE THEM WRONG";
                e.cutsInCurrentPhrase++;
                if (e.cutsInCurrentPhrase >= Math.max(1, Math.floor(e.cutsPerPhrase / 4))) {
                  e.cutsInCurrentPhrase = 0;
                  if (e.charRevealCount >= fullStr.length) {
                    e.charRevealCount = 1;
                    heavyPhraseHit = true;
                  } else {
                    e.charRevealCount++;
                    if (fullStr[e.charRevealCount - 1] === " " && e.charRevealCount < fullStr.length) {
                      e.charRevealCount++;
                    }
                    heavyPhraseHit = e.charRevealCount === fullStr.length;
                  }
                }
              }

              if (shouldRenderFoley) {
                foleyEvents.push({
                  frame: frameIdx,
                  style: resolveFoleyVariant(e.foleyStyle),
                  isHeavy: heavyPhraseHit,
                });
              }
              e.currentCutSeed = createCutSeed();
              e.currentCutSeed.createdAt = simNow;
              if (e.morphSpeed === "everyCut") {
                advanceCenterFont();
                e.lastFontMorphTimestamp = simNow;
              }
              e.lastCutTimestamp = simNow;
            }

            if (e.centerFontMorph && e.morphSpeed !== "everyCut") {
              const morphMs = e.morphSpeed === "hyper"
                ? Math.max(38, e.cutIntervalMs / 3)
                : Math.max(55, e.cutIntervalMs / 2);
              if (simNow - e.lastFontMorphTimestamp >= morphMs) {
                advanceCenterFont();
                e.lastFontMorphTimestamp = simNow;
              }
            }
          }

          renderDirectorFrame(e.currentCutSeed!, simNow);

          const timestampUs = frameIdx * frameDurationUs;
          const frame = new VideoFrameCtor(canvas, {
            timestamp: timestampUs,
            duration: frameDurationUs,
          });
          videoEncoder.encode(frame, { keyFrame: frameIdx % exportFps === 0 });
          frame.close();

          // Yield every 4 frames so UI progress stays responsive and encoder queue drains
          if (frameIdx % 4 === 0) {
            const pct = ((frameIdx + 1) / totalFrames) * 100;
            setExportProgress(pct);
            setRecElapsedText(`MUX ${formatSec((frameIdx + 1) / exportFps)} / ${formatSec(exportDuration)}`);
            await new Promise((r) => setTimeout(r, 0));
          }
        }

        engineRef.current.isExportingOffscreen = false;

        if (cancelExportRef.current || encoderFailed || audioEncoderFailed) {
          try { await videoEncoder.close(); } catch {}
          try { if (audioEncoder) await audioEncoder.close(); } catch {}
          setIsRecording(false);
          setExportProgress(0);
          if (cancelExportRef.current) {
            setStatusMessage({ text: "Export cancelled.", isError: true });
            return;
          }
          throw new Error("Encoder error");
        }

        await videoEncoder.flush();
        if (audioEncoder) {
          const samplesPerChunk = 1024;
          const scheduledFoley = foleyEvents.map((event) => ({
            startFrame: Math.round((event.frame * audioSampleRate) / exportFps),
            samples: createFoleyBurst(
              audioSampleRate,
              event.style,
              event.isHeavy,
              exportEngine.foleyVolume * 0.92,
            ),
          }));
          let foleyCursor = 0;

          for (let frameOffset = 0; frameOffset < audioDurationFrames; frameOffset += samplesPerChunk) {
            if (cancelExportRef.current || audioEncoderFailed) break;
            const numberOfFrames = Math.min(samplesPerChunk, audioDurationFrames - frameOffset);
            const timestamp = Math.round((frameOffset * 1_000_000) / audioSampleRate);
            const duration = Math.round((numberOfFrames * 1_000_000) / audioSampleRate);
            const planarData = new Float32Array(numberOfFrames * audioNumberOfChannels);

            if (uploadedAudioBuffer) {
              for (let channel = 0; channel < audioNumberOfChannels; channel++) {
                const channelOffset = channel * numberOfFrames;
                const source = audioChannels[channel];
                for (let sample = 0; sample < numberOfFrames; sample++) {
                  let sourceFrame = sourceStartFrame + frameOffset + sample;
                  if (musicLoop && uploadedAudioBuffer.length > 0) {
                    sourceFrame %= uploadedAudioBuffer.length;
                  }
                  if (sourceFrame < source.length) {
                    planarData[channelOffset + sample] = source[sourceFrame] * audioGain;
                  }
                }
              }
            }

            while (
              foleyCursor < scheduledFoley.length &&
              scheduledFoley[foleyCursor].startFrame + scheduledFoley[foleyCursor].samples.length <= frameOffset
            ) {
              foleyCursor++;
            }
            for (
              let eventIndex = foleyCursor;
              eventIndex < scheduledFoley.length && scheduledFoley[eventIndex].startFrame < frameOffset + numberOfFrames;
              eventIndex++
            ) {
              const event = scheduledFoley[eventIndex];
              const start = Math.max(frameOffset, event.startFrame);
              const end = Math.min(frameOffset + numberOfFrames, event.startFrame + event.samples.length);
              for (let frame = start; frame < end; frame++) {
                const sample = event.samples[frame - event.startFrame];
                for (let channel = 0; channel < audioNumberOfChannels; channel++) {
                  planarData[channel * numberOfFrames + frame - frameOffset] += sample;
                }
              }
            }
            for (let index = 0; index < planarData.length; index++) {
              planarData[index] = Math.max(-1, Math.min(1, planarData[index]));
            }

            audioChunkDurations.set(timestamp, duration);
            const audioData = new AudioDataCtor({
              format: "f32-planar",
              sampleRate: audioSampleRate,
              numberOfFrames,
              numberOfChannels: audioNumberOfChannels,
              timestamp,
              data: planarData,
            });
            audioEncoder.encode(audioData);
            audioData.close();

            if (frameOffset % (samplesPerChunk * 32) === 0) {
              await new Promise((resolve) => setTimeout(resolve, 0));
            }
          }
          if (cancelExportRef.current) {
            try { await videoEncoder.close(); } catch {}
            try { await audioEncoder.close(); } catch {}
            setIsRecording(false);
            setExportProgress(0);
            setStatusMessage({ text: "Export cancelled.", isError: true });
            return;
          }
          await audioEncoder.flush();
        }
        if (encoderFailed || audioEncoderFailed) {
          throw new Error("Media encoder error");
        }
        muxer.finalize();
        await videoEncoder.close();
        if (audioEncoder) await audioEncoder.close();

        const blob = new Blob([muxer.target.buffer], { type: "video/mp4" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `match_cut_${exportRes}_${aspect.replace(":", "x")}_${exportDuration}s.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 6000);

        setIsRecording(false);
        setExportProgress(0);
        const audioStatus = audioEncoder
          ? uploadedAudioBuffer
            ? shouldRenderFoley && foleyEvents.length > 0
              ? " with uploaded music + foley"
              : " with uploaded music"
            : " with foley"
          : "";
        setStatusMessage({
          text: `Muxed Zero-Drop ${exportRes} ${exportDuration}s @ ${exportFps}fps${audioStatus} (.MP4)!`,
          isError: false,
        });
        return;
      } catch {
        engineRef.current.isExportingOffscreen = false;
        try { if (audioEncoder) await audioEncoder.close(); } catch {}
        setIsRecording(false);
        setExportProgress(0);
        // Fall through cleanly to MediaRecorder fallback
      }
    }

    // Path B: Real-time MediaRecorder Fallback (includes live Web Audio foley/synth)
    if (!isPlaying) setIsPlaying(true);
    initAudio();
    syncAudioLevels();

    const canvasStream = canvas.captureStream(exportFps);
    const tracks = [...canvasStream.getVideoTracks()];
    if (mediaStreamDestRef.current && audioEnabled) {
      tracks.push(...mediaStreamDestRef.current.stream.getAudioTracks());
    }
    const combinedStream = new MediaStream(tracks);

    const mp4Candidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4;codecs=avc1.640028,mp4a.40.2",
      "video/mp4;codecs=h264",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm",
    ];
    const chosenMime = mp4Candidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    const bitrate = exportRes === "1440p" ? 28000000 : 18000000;

    let recorder: MediaRecorder;
    try {
      recorder = chosenMime
        ? new MediaRecorder(combinedStream, { mimeType: chosenMime, videoBitsPerSecond: bitrate })
        : new MediaRecorder(combinedStream);
    } catch {
      setStatusMessage({ text: "Video export unavailable in this browser.", isError: true });
      return;
    }

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      setIsRecording(false);
      setExportProgress(0);
      const isNativeMp4 = chosenMime.includes("mp4");
      const ext = isNativeMp4 ? "mp4" : "webm";
      const blob = new Blob(chunks, { type: chosenMime || "video/mp4" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `match_cut_${exportRes}_${aspect.replace(":", "x")}_${exportDuration}s.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 6000);
      setStatusMessage({
        text: `Exported ${exportRes} ${exportDuration}s @ ${exportFps}fps (.${ext.toUpperCase()})!`,
        isError: false,
      });
    };

    setIsRecording(true);
    setStatusMessage(null);
    recorder.start(200);

    const t0 = performance.now();
    const timer = setInterval(() => {
      const elapsed = (performance.now() - t0) / 1000;
      setExportProgress(Math.min(100, (elapsed / exportDuration) * 100));
      setRecElapsedText(`REC ${formatSec(elapsed)} / ${formatSec(exportDuration)}`);
      if (elapsed >= exportDuration || cancelExportRef.current) {
        clearInterval(timer);
        if (recorder.state !== "inactive") recorder.stop();
      }
    }, 100);
  };

  const handleUndoLastStroke = () => {
    if (userStrokesRef.current.length === 0) return;
    userStrokesRef.current.pop();
    if (engineRef.current.currentCutSeed) {
      renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
    }
  };

  const handleTriggerFreshCut = () => {
    engineRef.current.currentCutSeed = createCutSeed();
    advanceCenterFont();
    if (engineRef.current.currentCutSeed) {
      renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
    }
    playCutFoley(false);
  };

  const applyViralMoodPreset = (preset: ViralMoodPreset) => {
    setPaperStock(preset.paperStock);
    setThemeOverlay(preset.themeOverlay);
    setLayoutMode(preset.layoutMode);
    setHlColor(preset.hlColor);
    setInkColor(preset.inkColor);
    setAnnoColor(preset.annoColor);
    setBgZoomMode(preset.bgZoomMode);
    setFxRackFocus(preset.fxRackFocus);
    setFxChromatic(preset.fxChromatic);
    setFxScanlines(preset.fxScanlines);
    setTimeout(() => handleTriggerFreshCut(), 10);
    setStatusMessage({ text: `Applied "${preset.label}" Mood Preset!`, isError: false });
  };

  const handleCustomPhotoUpload = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(ev.target.files ?? []);
    ev.target.value = "";
    files.forEach((file, fileIndex) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const pc = document.createElement("canvas");
        pc.width = 220;
        pc.height = 170;
        const pctx = pc.getContext("2d");
        if (!pctx) {
          URL.revokeObjectURL(url);
          setStatusMessage({ text: `Could not process "${file.name}".`, isError: true });
          return;
        }

        // Cover-fit image into 220x170 card
        const scale = Math.max(220 / img.width, 170 / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        pctx.drawImage(img, (220 - dw) / 2, (170 - dh) / 2, dw, dh);
        const idata = pctx.getImageData(0, 0, 220, 170);
        const data = idata.data;
        for (let y = 0; y < 170; y++) {
          for (let x = 0; x < 220; x++) {
            const i = (y * 220 + x) * 4;
            const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            const dot = Math.sin(x * 1.2) * Math.sin(y * 1.2) * 48;
            const val = gray + dot > 122 ? 226 : 24;
            data[i] = val;
            data[i + 1] = val - 3;
            data[i + 2] = val - 8;
          }
        }
        pctx.putImageData(idata, 0, 0);
        const photo: CustomPhotoCutout = {
          id: `${Date.now()}-${fileIndex}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          canvas: pc,
          x: 0.18 + Math.random() * 0.64,
          y: 0.2 + Math.random() * 0.6,
          scale: 0.6 + Math.random() * 0.45,
          rotation: (Math.random() - 0.5) * 0.6,
        };
        const nextPhotos = [...customPhotosRef.current, photo];
        customPhotosRef.current = nextPhotos;
        selectedCustomPhotoIdRef.current = photo.id;
        setCustomPhotos(nextPhotos);
        setSelectedCustomPhotoId(photo.id);
        setPropPhotos(true);
        if (engineRef.current.currentCutSeed) {
          renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
        }
        setStatusMessage({ text: `Added "${file.name}" as a randomized halftone cutout.`, isError: false });
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setStatusMessage({ text: `Could not load "${file.name}".`, isError: true });
      };
      img.src = url;
    });
  };

  const randomizeCustomPhotoLayout = () => {
    if (customPhotosRef.current.length === 0) return;
    const nextPhotos = customPhotosRef.current.map((photo) => ({
      ...photo,
      x: 0.18 + Math.random() * 0.64,
      y: 0.2 + Math.random() * 0.6,
      scale: 0.6 + Math.random() * 0.45,
      rotation: (Math.random() - 0.5) * 0.6,
    }));
    customPhotosRef.current = nextPhotos;
    setCustomPhotos(nextPhotos);
    if (engineRef.current.currentCutSeed) {
      renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
    }
  };

  const removeCustomPhoto = (id: string) => {
    const nextPhotos = customPhotosRef.current.filter((photo) => photo.id !== id);
    customPhotosRef.current = nextPhotos;
    setCustomPhotos(nextPhotos);
    if (selectedCustomPhotoIdRef.current === id) {
      const nextSelectedId = nextPhotos[nextPhotos.length - 1]?.id ?? null;
      selectedCustomPhotoIdRef.current = nextSelectedId;
      setSelectedCustomPhotoId(nextSelectedId);
    }
    if (engineRef.current.currentCutSeed) {
      renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
    }
  };

  // Global Keyboard Shortcuts (Space, M, ArrowRight, R, Ctrl+Z, 1-4)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndoLastStroke();
      } else if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key.toLowerCase() === "m") {
        initAudio();
        setAudioEnabled((a) => !a);
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        handleRecordExport();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        setIsPlaying(false);
        initAudio();
        handleTriggerFreshCut();
      } else if (e.key === "1") setActiveTab("story");
      else if (e.key === "2") setActiveTab("print");
      else if (e.key === "3") setActiveTab("props");
      else if (e.key === "4") setActiveTab("audio");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const getNormalizedCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0.5, y: 0.5 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (canvasTool === "none") {
      swipeStartRef.current = { x: e.clientX, y: e.clientY };
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormalizedCanvasCoords(e.clientX, e.clientY);
    if (canvasTool === "pinPhoto") {
      isDraggingPinRef.current = true;
      setPropPhotos(true);
      const photos = customPhotosRef.current;
      const selectedPhoto =
        photos.find((photo) => photo.id === selectedCustomPhotoIdRef.current) ?? photos[photos.length - 1];
      if (selectedPhoto) {
        selectedPhoto.x = pt.x;
        selectedPhoto.y = pt.y;
        selectedCustomPhotoIdRef.current = selectedPhoto.id;
        setSelectedCustomPhotoId(selectedPhoto.id);
      } else {
        customPinPosRef.current = { x: pt.x, y: pt.y, pinned: true };
      }
      if (engineRef.current.currentCutSeed) renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
      return;
    }
    if (canvasTool === "pinStamp") {
      isDraggingPinRef.current = true;
      setPropStamps(true);
      customStampPosRef.current = { x: pt.x, y: pt.y, pinned: true };
      if (engineRef.current.currentCutSeed) renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
      return;
    }
    activeStrokeRef.current = {
      tool: canvasTool,
      color: canvasTool === "highlighter" ? hlColor : annoColor,
      points: [pt],
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (canvasTool === "none") return;
    const pt = getNormalizedCanvasCoords(e.clientX, e.clientY);
    if (canvasTool === "pinPhoto" && isDraggingPinRef.current) {
      const photos = customPhotosRef.current;
      const selectedPhoto =
        photos.find((photo) => photo.id === selectedCustomPhotoIdRef.current) ?? photos[photos.length - 1];
      if (selectedPhoto) {
        selectedPhoto.x = pt.x;
        selectedPhoto.y = pt.y;
      } else {
        customPinPosRef.current = { x: pt.x, y: pt.y, pinned: true };
      }
      if (engineRef.current.currentCutSeed) renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
      return;
    }
    if (canvasTool === "pinStamp" && isDraggingPinRef.current) {
      customStampPosRef.current = { x: pt.x, y: pt.y, pinned: true };
      if (engineRef.current.currentCutSeed) renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
      return;
    }
    if (activeStrokeRef.current) {
      activeStrokeRef.current.points.push(pt);
      if (engineRef.current.currentCutSeed) renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (canvasTool === "none" && swipeStartRef.current) {
      const dx = e.clientX - swipeStartRef.current.x;
      const dy = e.clientY - swipeStartRef.current.y;
      swipeStartRef.current = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        setIsPlaying(false);
        initAudio();
        handleTriggerFreshCut();
      }
      return;
    }
    if (isDraggingPinRef.current) {
      isDraggingPinRef.current = false;
    }
    if (activeStrokeRef.current) {
      userStrokesRef.current.push(activeStrokeRef.current);
      activeStrokeRef.current = null;
      if (engineRef.current.currentCutSeed) renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
    }
  };

  const handleSavePresetJson = () => {
    const preset = {
      seqMode,
      phrase,
      storyboardText,
      cutsPerPhrase,
      climaxFreeze,
      quoteWrapped,
      preserveCase: textCaseStyle === "preserve",
      textCaseStyle,
      centerFontMorph,
      fontPoolCount,
      morphSpeed,
      bgZoomMode,
      zoomDepthPct,
      aspect,
      exportRes,
      cutIntervalMs,
      paperStock,
      themeOverlay,
      overlayIntensityPct,
      layoutMode,
      fillFullPage,
      bgDensityPct,
      foldStyle,
      hlColor,
      inkColor,
      annoColor,
      underlineStyle,
      strikeStyle,
      propStamps,
      stampChoice,
      propPhotos,
      propPenNotes,
      propScraps,
      fxRackFocus,
      rackFocusBlur,
      fxShutterFlash,
      fxChromatic,
      fxScanlines,
    };
    const blob = new Blob([JSON.stringify(preset, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "match_cut_directors_preset.json";
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage({ text: "Saved Director's Cut Preset JSON!", isError: false });
  };

  const handleLocalAudioUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    initAudio();
    if (!audioEnabled) setAudioEnabled(true);

    if (ytPlayerRef.current?.stopVideo) {
      try {
        ytPlayerRef.current.stopVideo();
      } catch {}
    }
    setYtEmbedVisible(false);

    if (uploadedAudioElRef.current) {
      uploadedAudioElRef.current.pause();
      URL.revokeObjectURL(uploadedAudioElRef.current.src);
    }
    uploadedAudioBufferRef.current = null;

    try {
      const arrayBuf = await file.arrayBuffer();
      const tempCtx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const audioBuffer = await tempCtx.decodeAudioData(arrayBuf);
      uploadedAudioBufferRef.current = audioBuffer;
      const rawData = audioBuffer.getChannelData(0);
      const samples = 140;
      const blockSize = Math.max(1, Math.floor(rawData.length / samples));
      const peaks: number[] = [];
      let maxPeak = 0.01;
      for (let i = 0; i < samples; i++) {
        let sum = 0;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(rawData[i * blockSize + j] || 0);
        }
        const avg = sum / blockSize;
        if (avg > maxPeak) maxPeak = avg;
        peaks.push(avg);
      }
      waveformPeaksRef.current = peaks.map((p) => p / maxPeak);
      tempCtx.close().catch(() => {});
    } catch {
      waveformPeaksRef.current = Array.from({ length: 140 }, () => 0.25 + Math.random() * 0.65);
    }

    const url = URL.createObjectURL(file);
    const audioEl = new Audio(url);
    audioEl.loop = musicLoop;
    audioEl.crossOrigin = "anonymous";
    uploadedAudioElRef.current = audioEl;

    if (audioCtxRef.current && masterGainRef.current) {
      const srcNode = audioCtxRef.current.createMediaElementSource(audioEl);
      const analyser = audioCtxRef.current.createAnalyser();
      analyser.fftSize = 256;
      analyserNodeRef.current = analyser;
      freqDataRef.current = new Uint8Array(analyser.frequencyBinCount);

      const mGain = audioCtxRef.current.createGain();
      mGain.gain.value = engineRef.current.droneVolume;
      musicGainRef.current = mGain;

      srcNode.connect(analyser);
      analyser.connect(mGain);
      mGain.connect(masterGainRef.current);
    }

    setHasCustomAudio(true);
    setAudioSourceType("htmlAudio");
    setUploadedTrackName(file.name);
    setMusicPlaying(true);
    syncAudioLevels();
    audioEl.play().catch(() => {});
  };

  const handleYouTubeOrStreamLoad = async () => {
    const rawUrl = ytUrl.trim();
    if (!rawUrl) {
      setStatusMessage({ text: "Paste a YouTube link or direct .mp3 URL first.", isError: true });
      return;
    }

    const ytId = parseYouTubeId(rawUrl);
    if (!ytId && /^https?:\/\//i.test(rawUrl)) {
      initAudio();
      if (!audioEnabled) setAudioEnabled(true);
      if (ytPlayerRef.current?.stopVideo) {
        try {
          ytPlayerRef.current.stopVideo();
        } catch {}
      }
      setYtEmbedVisible(false);
      if (uploadedAudioElRef.current) uploadedAudioElRef.current.pause();
      uploadedAudioBufferRef.current = null;

      const audioEl = new Audio(rawUrl);
      audioEl.crossOrigin = "anonymous";
      audioEl.loop = musicLoop;
      uploadedAudioElRef.current = audioEl;

      if (audioCtxRef.current && masterGainRef.current) {
        const srcNode = audioCtxRef.current.createMediaElementSource(audioEl);
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 256;
        analyserNodeRef.current = analyser;
        freqDataRef.current = new Uint8Array(analyser.frequencyBinCount);

        const mGain = audioCtxRef.current.createGain();
        mGain.gain.value = engineRef.current.droneVolume;
        musicGainRef.current = mGain;

        srcNode.connect(analyser);
        analyser.connect(mGain);
        mGain.connect(masterGainRef.current);
      }

      waveformPeaksRef.current = Array.from(
        { length: 140 },
        (_, i) => 0.3 + Math.abs(Math.sin(i * 0.27) * Math.cos(i * 0.11)) * 0.68
      );
      setHasCustomAudio(true);
      setAudioSourceType("htmlAudio");
      setUploadedTrackName("Direct Audio Stream");
      setYtBadge({ text: "MP3 STREAM", tone: "stream" });
      setMusicPlaying(true);
      syncAudioLevels();
      audioEl.play().catch(() => {});
      return;
    }

    if (!ytId) {
      setYtBadge({ text: "INVALID URL", tone: "err" });
      setStatusMessage({ text: "Could not detect a valid YouTube video ID or audio URL.", isError: true });
      return;
    }

    initAudio();
    if (!audioEnabled) setAudioEnabled(true);
    if (uploadedAudioElRef.current) {
      uploadedAudioElRef.current.pause();
      uploadedAudioElRef.current = null;
    }
    uploadedAudioBufferRef.current = null;

    setYtEmbedVisible(true);
    setHasCustomAudio(true);
    setAudioSourceType("youtube");
    waveformPeaksRef.current = Array.from(
      { length: 140 },
      (_, i) => 0.28 + (i % 4 === 0 ? 0.68 : Math.abs(Math.sin(i * 0.35)) * 0.42)
    );
    setUploadedTrackName(`YouTube Sync: ${ytId}`);
    setYtBadge({ text: "YT SYNC + BPM", tone: "live" });
    setMusicPlaying(true);

    const mountPlayer = () => {
      const YTGlobal = (window as unknown as { YT?: any }).YT;
      if (!YTGlobal?.Player) return;
      if (ytPlayerRef.current?.loadVideoById) {
        ytPlayerRef.current.loadVideoById(ytId);
        syncAudioLevels();
        return;
      }
      ytPlayerRef.current = new YTGlobal.Player("mc-yt-player-mount", {
        height: "100%",
        width: "100%",
        videoId: ytId,
        playerVars: { autoplay: 1, controls: 1, rel: 0, modestbranding: 1, playsinline: 1 },
        events: {
          onReady: (ev: any) => {
            ev.target.playVideo();
            syncAudioLevels();
          },
          onStateChange: (ev: any) => {
            if (ev.data === 0 && musicLoop) {
              ev.target.seekTo(0);
              ev.target.playVideo();
            }
            setMusicPlaying(ev.data === 1);
          },
        },
      });
    };

    const YTCheck = (window as unknown as { YT?: any }).YT;
    if (YTCheck?.Player) {
      mountPlayer();
    } else {
      const prev = (window as unknown as { onYouTubeIframeAPIReady?: () => void }).onYouTubeIframeAPIReady;
      (window as unknown as { onYouTubeIframeAPIReady?: () => void }).onYouTubeIframeAPIReady = () => {
        if (prev) prev();
        mountPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }
    }
  };

  const handleTapTempo = () => {
    const now = performance.now();
    tapTimestampsRef.current.push(now);
    if (tapTimestampsRef.current.length > 5) tapTimestampsRef.current.shift();
    if (tapTimestampsRef.current.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < tapTimestampsRef.current.length; i++) {
        const diff = tapTimestampsRef.current[i] - tapTimestampsRef.current[i - 1];
        if (diff > 250 && diff < 2000) intervals.push(diff);
      }
      if (intervals.length > 0) {
        const avgMs = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const bpm = Math.max(60, Math.min(180, Math.round(60000 / avgMs)));
        setYtBpm(bpm);
      }
    }
  };

  const handleClearAudio = () => {
    if (uploadedAudioElRef.current) {
      uploadedAudioElRef.current.pause();
      uploadedAudioElRef.current = null;
    }
    uploadedAudioBufferRef.current = null;
    if (ytPlayerRef.current?.stopVideo) {
      try {
        ytPlayerRef.current.stopVideo();
      } catch {}
    }
    setHasCustomAudio(false);
    setAudioSourceType("synth");
    setYtEmbedVisible(false);
    setYtBadge({ text: "READY", tone: "idle" });
    setUploadedTrackName("Upload Local Audio (.mp3 / .wav)");
    if (fileUploadRef.current) fileUploadRef.current.value = "";
    syncAudioLevels();
  };

  const handleLoadPresetJson = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.seqMode) setSeqMode(data.seqMode);
      if (data.phrase) setPhrase(data.phrase);
      if (data.storyboardText) setStoryboardText(data.storyboardText);
      if (data.cutsPerPhrase) setCutsPerPhrase(data.cutsPerPhrase);
      if (typeof data.climaxFreeze === "boolean") setClimaxFreeze(data.climaxFreeze);
      if (typeof data.quoteWrapped === "boolean") setQuoteWrapped(data.quoteWrapped);
      if (
        data.textCaseStyle === "uppercase" ||
        data.textCaseStyle === "lowercase" ||
        data.textCaseStyle === "preserve" ||
        data.textCaseStyle === "mixedItalic"
      ) {
        setTextCaseStyle(data.textCaseStyle);
      } else if (typeof data.preserveCase === "boolean") {
        setTextCaseStyle(data.preserveCase ? "preserve" : "uppercase");
      }
      if (typeof data.centerFontMorph === "boolean") setCenterFontMorph(data.centerFontMorph);
      if (data.fontPoolCount) setFontPoolCount(data.fontPoolCount);
      if (data.morphSpeed) setMorphSpeed(data.morphSpeed);
      if (data.bgZoomMode) setBgZoomMode(data.bgZoomMode);
      if (typeof data.zoomDepthPct === "number") setZoomDepthPct(data.zoomDepthPct);
      if (data.aspect) setAspect(data.aspect);
      if (data.exportRes) setExportRes(data.exportRes);
      if (data.cutIntervalMs) setCutIntervalMs(data.cutIntervalMs);
      if (data.paperStock) setPaperStock(data.paperStock);
      if (data.themeOverlay) setThemeOverlay(data.themeOverlay);
      if (typeof data.overlayIntensityPct === "number") setOverlayIntensityPct(data.overlayIntensityPct);
      if (data.layoutMode) setLayoutMode(data.layoutMode);
      if (typeof data.fillFullPage === "boolean") setFillFullPage(data.fillFullPage);
      if (typeof data.bgDensityPct === "number") setBgDensityPct(data.bgDensityPct);
      if (data.foldStyle) setFoldStyle(data.foldStyle);
      if (data.hlColor) setHlColor(data.hlColor);
      if (data.inkColor) setInkColor(data.inkColor);
      if (data.annoColor) setAnnoColor(data.annoColor);
      if (data.underlineStyle) setUnderlineStyle(data.underlineStyle);
      if (data.strikeStyle) setStrikeStyle(data.strikeStyle);
      if (typeof data.propStamps === "boolean") setPropStamps(data.propStamps);
      if (data.stampChoice) setStampChoice(data.stampChoice);
      if (typeof data.propPhotos === "boolean") setPropPhotos(data.propPhotos);
      if (typeof data.propPenNotes === "boolean") setPropPenNotes(data.propPenNotes);
      if (typeof data.propScraps === "boolean") setPropScraps(data.propScraps);
      if (typeof data.fxRackFocus === "boolean") setFxRackFocus(data.fxRackFocus);
      if (typeof data.rackFocusBlur === "number") setRackFocusBlur(data.rackFocusBlur);
      if (typeof data.fxShutterFlash === "boolean") setFxShutterFlash(data.fxShutterFlash);
      if (typeof data.fxChromatic === "boolean") setFxChromatic(data.fxChromatic);
      if (typeof data.fxScanlines === "boolean") setFxScanlines(data.fxScanlines);
      setStatusMessage({ text: "Loaded Preset JSON!", isError: false });
    } catch {
      setStatusMessage({ text: "Invalid JSON preset file.", isError: true });
    }
  };

  // ==========================================
  // 11. JSX RENDER
  // ==========================================
  const is1440 = exportRes === "1440p";
  const resText =
    aspect === "16:9"
      ? is1440
        ? "2560 × 1440 (1440p)"
        : "1920 × 1080 (1080p)"
      : aspect === "9:16"
        ? is1440
          ? "1440 × 2560 (1440p)"
          : "1080 × 1920 (1080p)"
        : is1440
          ? "1440 × 1440 (1440p)"
          : "1080 × 1080 (1080p)";

  return (
    <div
      className={`min-h-screen w-full bg-[#070709] text-zinc-100 flex flex-col lg:flex-row overflow-x-hidden select-none font-sans ${className}`}
    >
      {/* LEFT / BOTTOM DIRECTOR'S WORKSTATION SIDEBAR */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            key="director-sidebar"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="w-full lg:w-[465px] xl:w-[500px] bg-[#0c0d11] border-b lg:border-b-0 lg:border-r border-zinc-800/90 flex flex-col justify-between lg:h-screen shrink-0 z-20 order-2 lg:order-1"
          >
            {/* Top Header & Navigation Tabs */}
            <div className="p-3.5 sm:p-4 border-b border-zinc-800/90 bg-[#0d0e13] space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <motion.div
                    whileHover={{ rotate: -4, scale: 1.05 }}
                    className="w-8 h-8 rounded-lg bg-[#fff038] text-zinc-950 font-black flex items-center justify-center text-xs shadow-md shadow-yellow-400/20"
                  >
                    MC8
                  </motion.div>
                  <div>
                    <h1 className="font-bold text-sm sm:text-base tracking-tight text-white flex items-center gap-1.5">
                      Match Cut Studio
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-yellow-400/15 text-yellow-300 border border-yellow-400/30">
                        1440p MP4
                      </span>
                    </h1>
                    <p className="text-[11px] text-zinc-400">48 Fonts • Char Reveal • Persistent YT</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSavePresetJson}
                    title="Export Settings JSON"
                    className="px-2 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-[10px] font-bold text-zinc-300 border border-zinc-700/80 transition"
                  >
                    ↓ JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => presetLoadRef.current?.click()}
                    title="Import Settings JSON"
                    className="px-2 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-[10px] font-bold text-zinc-300 border border-zinc-700/80 transition"
                  >
                    ↑ JSON
                  </button>
                  <input
                    ref={presetLoadRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleLoadPresetJson}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={handleTriggerFreshCut}
                    title="Trigger Fresh Cut"
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[11px] font-semibold text-zinc-100 border border-zinc-700 transition"
                  >
                    ↻ Cut
                  </button>
                </div>
              </div>

              {/* 4-Tab Switcher */}
              <div className="grid grid-cols-4 bg-zinc-950 p-1 rounded-xl border border-zinc-800/90 gap-1">
                {(
                  [
                    { id: "story", label: "1. Story" },
                    { id: "print", label: "2. Print" },
                    { id: "props", label: "3. Props & FX" },
                    { id: "audio", label: "4. Audio" },
                  ] as const
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative py-1.5 text-[11px] font-bold rounded-lg transition ${
                        isActive ? "text-zinc-950" : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="mc-active-tab-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-yellow-400 rounded-lg shadow"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* 1-Click Viral Mood Presets Bar */}
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                <span className="text-[9px] font-bold uppercase text-zinc-500 shrink-0 mr-1">Moods:</span>
                {VIRAL_MOOD_PRESETS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => applyViralMoodPreset(m)}
                    className="px-2 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-[10px] font-semibold text-zinc-300 hover:text-yellow-300 border border-zinc-800 shrink-0 transition"
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* SCROLLABLE TAB WORKSPACE (All tabs stay mounted so YouTube audio NEVER stops!) */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4">
              {/* TAB 1: STORY */}
              <div className={activeTab === "story" ? "space-y-4 block" : "hidden"}>
                <div className="space-y-3 bg-zinc-900/65 p-3.5 rounded-xl border border-zinc-800/80">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-300">
                      Narrative Sequence Mode
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-950 text-zinc-400 border border-zinc-800">
                      {seqMode.toUpperCase()}
                    </span>
                  </div>

                  {/* 4 Sequence Modes: Single, Storyboard, Word Reveal, Character Reveal */}
                  <div className="grid grid-cols-4 bg-zinc-950 p-1 rounded-lg border border-zinc-800 gap-1">
                    {(
                      [
                        { id: "single", label: "Single" },
                        { id: "storyboard", label: "Storyboard" },
                        { id: "wordReveal", label: "Word Rev." },
                        { id: "charReveal", label: "Char Rev." },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setSeqMode(m.id);
                          engineRef.current.storyboardIndex = 0;
                          engineRef.current.cutsInCurrentPhrase = 0;
                          engineRef.current.wordRevealCount = 1;
                          engineRef.current.charRevealCount = 1;
                          engineRef.current.isClimaxFrozen = false;
                        }}
                        className={`py-1.5 text-[10px] font-semibold rounded-md transition ${
                          seqMode === m.id ? "bg-zinc-800 text-white shadow" : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {seqMode !== "storyboard" ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-zinc-300">Locked Center Phrase</label>
                        <span className="text-[11px] font-mono text-zinc-500">{phrase.length} / 36</span>
                      </div>
                      <input
                        type="text"
                        maxLength={36}
                        value={phrase}
                        onChange={(e) => {
                          setPhrase(e.target.value);
                          engineRef.current.wordRevealCount = 1;
                          engineRef.current.charRevealCount = 1;
                        }}
                        placeholder="Enter punchy phrase..."
                        className="w-full bg-zinc-950 border border-zinc-700/90 focus:border-yellow-400 rounded-lg px-3 py-2 text-sm font-bold text-white placeholder-zinc-600 outline-none transition"
                      />
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {["PROVE THEM WRONG", "i will win", "LOCK IN", "AGAINST ALL ODDS", "INEVITABLE"].map(
                          (preset) => {
                            const isSel = phrase.trim().toLowerCase() === preset.toLowerCase();
                            return (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                  setPhrase(preset);
                                  engineRef.current.wordRevealCount = 1;
                                  engineRef.current.charRevealCount = 1;
                                  if (preset === "i will win") setTextCaseStyle("preserve");
                                }}
                                className={`px-2 py-1 text-[10px] rounded-md border transition ${
                                  isSel
                                    ? "font-semibold bg-yellow-400/20 text-yellow-300 border-yellow-400/40"
                                    : "font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700/60"
                                }`}
                              >
                                {preset}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-zinc-300">
                          Storyboard Sequence (1 Phrase / Line)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setStoryboardText(
                              "THEY DOUBTED\nNOBODY WATCHED\nWORKED IN SILENCE\nPROVE THEM WRONG"
                            )
                          }
                          className="text-[10px] text-yellow-400 hover:underline"
                        >
                          Reset Arc
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={storyboardText}
                        onChange={(e) => setStoryboardText(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-700/90 focus:border-yellow-400 rounded-lg px-3 py-2 text-xs font-bold text-white outline-none transition"
                      />
                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-zinc-400">
                            <span>Cuts / Phrase</span>
                            <span className="font-mono text-yellow-400">{cutsPerPhrase} cuts</span>
                          </div>
                          <input
                            type="range"
                            min={3}
                            max={20}
                            value={cutsPerPhrase}
                            onChange={(e) => setCutsPerPhrase(Number(e.target.value))}
                            className="w-full accent-yellow-400"
                          />
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-zinc-200 bg-zinc-950 px-2.5 py-1.5 rounded-lg border border-zinc-800">
                          <input
                            type="checkbox"
                            checked={climaxFreeze}
                            onChange={(e) => setClimaxFreeze(e.target.checked)}
                            className="accent-yellow-400 rounded"
                          />
                          <span>Climax Freeze</span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-1 border-t border-zinc-800/80">
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-zinc-300">
                      <input
                        type="checkbox"
                        checked={quoteWrapped}
                        onChange={(e) => setQuoteWrapped(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                      <span>Wrap in Quotes “…”</span>
                    </label>
                    <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-300">
                      <label htmlFor="narrative-text-style">Text Style</label>
                      <select
                        id="narrative-text-style"
                        value={textCaseStyle}
                        onChange={(e) => setTextCaseStyle(e.target.value as TextCaseStyle)}
                        className="max-w-[170px] rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-[10px] text-zinc-200 outline-none focus:border-yellow-400/70"
                      >
                        <option value="uppercase">UPPERCASE</option>
                        <option value="lowercase">lowercase</option>
                        <option value="preserve">Keep Typed Case</option>
                        <option value="mixedItalic">Mixed Case + Italic</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Dual-Layer Font-Morph (12 / 24 / 36 / 48 Fonts) & BG Dolly Zoom */}
                <div className="space-y-3 bg-zinc-900/65 p-3.5 rounded-xl border border-yellow-400/25">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-yellow-300">
                      Center Font-Morph & BG Dolly Zoom
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-950 text-zinc-400 border border-zinc-800">
                      {activeFontLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-zinc-200 bg-zinc-950/90 px-2.5 py-2 rounded-lg border border-zinc-800">
                      <input
                        type="checkbox"
                        checked={centerFontMorph}
                        onChange={(e) => setCenterFontMorph(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                      <span>Morph {fontPoolCount} Fonts</span>
                    </label>
                    <div className="grid grid-cols-4 bg-zinc-950 p-1 rounded-lg border border-zinc-800 gap-1">
                      {([12, 24, 36, 48] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setFontPoolCount(cnt)}
                          className={`py-1 text-[10px] font-bold rounded transition ${
                            fontPoolCount === cnt
                              ? "bg-yellow-400 text-zinc-950"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {cnt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Morph Cadence
                      </label>
                      <select
                        value={morphSpeed}
                        onChange={(e) => setMorphSpeed(e.target.value as MorphSpeed)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-yellow-400"
                      >
                        <option value="everyCut">Every Cut (1×)</option>
                        <option value="subBeat">Sub-Beat Rapid (2×)</option>
                        <option value="hyper">Hyper-Flash (3×)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        BG Camera Zoom (10)
                      </label>
                      <select
                        value={bgZoomMode}
                        onChange={(e) => setBgZoomMode(e.target.value as BgZoomMode)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-yellow-400"
                      >
                        <option value="alternating">1. Alternating In / Out</option>
                        <option value="vertigoIn">2. Continuous Vertigo Wave</option>
                        <option value="pulse">3. Beat Pulse Zoom-In</option>
                        <option value="randomJump">4. Random Cut Scale Jump</option>
                        <option value="kenBurnsIn">5. Slow Ken Burns Push-In</option>
                        <option value="kenBurnsOut">6. Slow Ken Burns Pull-Out</option>
                        <option value="crashSnap">7. Crash Zoom Snap</option>
                        <option value="handheldDrift">8. Macro Handheld Drift</option>
                        <option value="pendulumSwing">9. Pendulum Tilt + Zoom</option>
                        <option value="off">10. Static BG (1.0×)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          Zoom Depth
                        </label>
                        <span className="text-[11px] font-mono text-yellow-400">{zoomDepthPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={55}
                        value={zoomDepthPct}
                        onChange={(e) => setZoomDepthPct(Number(e.target.value))}
                        className="w-full accent-yellow-400"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          Cut Speed
                        </label>
                        <span className="text-[11px] font-mono text-yellow-400">{cutIntervalMs}ms</span>
                      </div>
                      <input
                        type="range"
                        min={65}
                        max={400}
                        step={5}
                        value={cutIntervalMs}
                        onChange={(e) => setCutIntervalMs(Number(e.target.value))}
                        className="w-full accent-yellow-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 pt-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Canvas Aspect Ratio
                    </label>
                    <div className="grid grid-cols-3 bg-zinc-950 p-1 rounded-lg border border-zinc-800 gap-1">
                      {(["16:9", "9:16", "1:1"] as const).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => setAspect(ratio)}
                          className={`py-1 text-[10px] font-semibold rounded transition ${
                            aspect === ratio ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Custom Niche Headline Pool */}
                <details className="bg-zinc-900/65 p-3.5 rounded-xl border border-zinc-800/80 group">
                  <summary className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 cursor-pointer flex items-center justify-between">
                    <span>Custom Background Headline Pool (Optional)</span>
                    <span className="text-[10px] text-zinc-500 group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <div className="pt-2.5 space-y-2">
                    <textarea
                      rows={3}
                      value={customPoolText}
                      onChange={(e) => setCustomPoolText(e.target.value)}
                      placeholder="e.g.&#10;Markets closed at record highs after&#10;Late night commits pushed to production"
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-yellow-400 rounded-lg px-2.5 py-2 text-xs text-zinc-200 placeholder-zinc-600 outline-none"
                    />
                  </div>
                </details>
              </div>

              {/* TAB 2: PRINT */}
              <div className={activeTab === "print" ? "space-y-4 block" : "hidden"}>
                <div className="space-y-3 bg-zinc-900/65 p-3.5 rounded-xl border border-zinc-800/80">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-300">
                    Paper Stock & Atmospheric Overlays (10)
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Newsprint Stock (8)
                      </label>
                      <select
                        value={paperStock}
                        onChange={(e) => {
                          const next = e.target.value as PaperStockKey;
                          setPaperStock(next);
                          const isDark = PAPER_STOCKS[next].isDark;
                          if (isDark && inkColor === "#121214") setInkColor("#ffffff");
                          else if (!isDark && inkColor === "#ffffff") setInkColor("#121214");
                        }}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-yellow-400"
                      >
                        <option value="classicNewsprint">1. Classic Newsprint</option>
                        <option value="ninetiesTabloid">2. 90s Tabloid Pulp (CMYK)</option>
                        <option value="warmCream">3. Warm Cream Broadsheet</option>
                        <option value="sunBleached">4. Sun-Bleached Parchment</option>
                        <option value="coldPressRag">5. Cold Press Rag</option>
                        <option value="darkNoir">6. Dark Noir Print</option>
                        <option value="blueprint">7. Blueprint / Microfiche</option>
                        <option value="crimsonNoir">8. Crimson Noir</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Atmosphere Theme (10)
                      </label>
                      <select
                        value={themeOverlay}
                        onChange={(e) => setThemeOverlay(e.target.value as ThemeOverlayKey)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-yellow-400"
                      >
                        <option value="none">1. Clean Editorial</option>
                        <option value="bloodStains">2. Blood Stains (Slow Fade)</option>
                        <option value="ninetiesRetro">3. 90s Retro Newsprint</option>
                        <option value="crimeEvidence">4. Crime Evidence / Redacted</option>
                        <option value="coffeeWater">5. Coffee & Rain Stains</option>
                        <option value="burntEdges">6. Scorched / Burnt Edges</option>
                        <option value="filmDust">7. 35mm Film Scratches & Dust</option>
                        <option value="vhsGlitch">8. VHS Tracking Glitch</option>
                        <option value="halftoneDots">9. Heavy Halftone Screen</option>
                        <option value="midnightNoir">10. Midnight Spotlight Vignette</option>
                      </select>
                    </div>
                  </div>

                  {themeOverlay !== "none" && (
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[10px] text-zinc-400">
                        <span>Atmosphere Stain / Aging Intensity</span>
                        <span className="font-mono text-yellow-400">{overlayIntensityPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={100}
                        value={overlayIntensityPct}
                        onChange={(e) => setOverlayIntensityPct(Number(e.target.value))}
                        className="w-full accent-yellow-400"
                      />
                    </div>
                  )}
                </div>

                {/* 14 Newspaper Layouts, Full-Page Fill & Fold Creases */}
                <div className="space-y-3 bg-zinc-900/65 p-3.5 rounded-xl border border-zinc-800/80">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      Editorial Layout (14) & Fold Creases
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-950 text-yellow-400 border border-zinc-800">
                      {activeLayoutLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Background Layout (14)
                      </label>
                      <select
                        value={layoutMode}
                        onChange={(e) => {
                          setLayoutMode(e.target.value as LayoutKey);
                          handleTriggerFreshCut();
                        }}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-yellow-400"
                      >
                        <option value="cycleAll">Auto-Cycle All 14 Layouts</option>
                        {Object.entries(LAYOUT_LABELS).map(([k, lbl]) => (
                          <option key={k} value={k}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Fold Crease Style (8)
                      </label>
                      <select
                        value={foldStyle}
                        onChange={(e) => setFoldStyle(e.target.value as FoldStyleKey)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-yellow-400"
                      >
                        <option value="cycleAll">Auto-Cycle All Fold Styles</option>
                        <option value="horizontal">1. Single Horizontal Crease</option>
                        <option value="crossQuarter">2. Cross-Fold (4-Quarter)</option>
                        <option value="accordion">3. Double Accordion Fold</option>
                        <option value="triFold">4. Tri-Fold Vertical Brochure</option>
                        <option value="diagonal">5. Diagonal Dog-Ear Crease</option>
                        <option value="crumpled">6. Crumpled Archival Sheet</option>
                        <option value="none">7. Flat Unfolded Sheet</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1 border-t border-zinc-800/70">
                    <label className="flex items-center justify-between cursor-pointer text-xs font-semibold text-zinc-200 bg-zinc-950/90 px-2.5 py-2 rounded-lg border border-zinc-800">
                      <span>Fill Top & Bottom Margins with Mixed-Size Print (Ideal for 9:16)</span>
                      <input
                        type="checkbox"
                        checked={fillFullPage}
                        onChange={(e) => setFillFullPage(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                    </label>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-zinc-400">
                        <span>Background Words Density & Print Scale</span>
                        <span className="font-mono text-yellow-400">{bgDensityPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={65}
                        max={145}
                        step={5}
                        value={bgDensityPct}
                        onChange={(e) => setBgDensityPct(Number(e.target.value))}
                        className="w-full accent-yellow-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Color Picker Plates & Annotation Styles */}
                <div className="space-y-3 bg-zinc-900/65 p-3.5 rounded-xl border border-zinc-800/80">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                    Ink, Marker & Annotation Colors
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-zinc-400">Marker</span>
                        <input
                          type="color"
                          value={hlColor}
                          onChange={(e) => setHlColor(e.target.value)}
                          className="w-6 h-5 bg-transparent cursor-pointer"
                        />
                      </div>
                      <div className="flex gap-1">
                        {["#fff038", "#38bdf8", "#fb7185", "#4ade80"].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setHlColor(c)}
                            style={{ backgroundColor: c }}
                            className="w-4 h-4 rounded border border-white/20"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-zinc-400">Center Ink</span>
                        <input
                          type="color"
                          value={inkColor}
                          onChange={(e) => setInkColor(e.target.value)}
                          className="w-6 h-5 bg-transparent cursor-pointer"
                        />
                      </div>
                      <div className="flex gap-1">
                        {["#121214", "#ffffff", "#dc2626", "#facc15"].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setInkColor(c)}
                            style={{ backgroundColor: c }}
                            className="w-4 h-4 rounded border border-white/30"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-zinc-400">Pen / Strike</span>
                        <input
                          type="color"
                          value={annoColor}
                          onChange={(e) => setAnnoColor(e.target.value)}
                          className="w-6 h-5 bg-transparent cursor-pointer"
                        />
                      </div>
                      <div className="flex gap-1">
                        {["#dc2626", "#1d4ed8", "#18181b", "#f97316"].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setAnnoColor(c)}
                            style={{ backgroundColor: c }}
                            className="w-4 h-4 rounded border border-white/20"
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Highlight / Underline
                      </label>
                      <select
                        value={underlineStyle}
                        onChange={(e) => setUnderlineStyle(e.target.value as UnderlineStyleKey)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-yellow-400"
                      >
                        <option value="boxHighlight">Full Marker Box</option>
                        <option value="thickMarker">Thick Bottom Marker</option>
                        <option value="doubleEditorial">Double Editorial Rule</option>
                        <option value="handPen">Hand-Drawn Pen Line</option>
                        <option value="none">None (Clean Text)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Strikethrough Mode
                      </label>
                      <select
                        value={strikeStyle}
                        onChange={(e) => setStrikeStyle(e.target.value as StrikeStyleKey)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-yellow-400"
                      >
                        <option value="bgCrossOut">Cross-Out BG Doubt Words</option>
                        <option value="singleSlash">Single Slash Across Center</option>
                        <option value="doubleCross">Double Redaction Cross</option>
                        <option value="none">No Strikethrough</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* TAB 3: PROPS & FX */}
              <div className={activeTab === "props" ? "space-y-4 block" : "hidden"}>
                <div className="space-y-3 bg-zinc-900/65 p-3.5 rounded-xl border border-zinc-800/80">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-300">
                    Tactile Physical Print Props (14 Stamps)
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-zinc-200 bg-zinc-950/90 px-2.5 py-2 rounded-lg border border-zinc-800">
                      <input
                        type="checkbox"
                        checked={propStamps}
                        onChange={(e) => setPropStamps(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                      <span>Rubber Ink Stamps</span>
                    </label>
                    <select
                      value={stampChoice}
                      onChange={(e) => {
                        setStampChoice(e.target.value);
                        handleTriggerFreshCut();
                      }}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-yellow-400"
                    >
                      <option value="cycle">Cycle All 14 Stamps</option>
                      {STAMPS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-zinc-200 bg-zinc-950/90 px-2.5 py-2 rounded-lg border border-zinc-800">
                      <input
                        type="checkbox"
                        checked={propPhotos}
                        onChange={(e) => setPropPhotos(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                      <span>Taped Photos</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-zinc-200 bg-zinc-950/90 px-2.5 py-2 rounded-lg border border-zinc-800">
                      <input
                        type="checkbox"
                        checked={propPenNotes}
                        onChange={(e) => setPropPenNotes(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                      <span>Margin Notes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-zinc-200 bg-zinc-950/90 px-2.5 py-2 rounded-lg border border-zinc-800">
                      <input
                        type="checkbox"
                        checked={propScraps}
                        onChange={(e) => setPropScraps(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                      <span>Redactions</span>
                    </label>
                  </div>

                  {/* Custom Photo Halftone Cutouts */}
                  <div className="pt-2 border-t border-zinc-800/80 space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => customPhotoInputRef.current?.click()}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-900 border border-dashed border-zinc-700 hover:border-yellow-400/70 text-[11px] font-semibold text-zinc-200 transition truncate"
                      >
                        📷 {customPhotos.length > 0 ? `Add Photos (${customPhotos.length})` : "Upload Custom Photos"}
                      </button>
                      <input
                        ref={customPhotoInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleCustomPhotoUpload}
                        className="hidden"
                      />
                      {customPhotos.length > 0 && (
                        <button
                          type="button"
                          onClick={randomizeCustomPhotoLayout}
                          className="px-2 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[10px] font-semibold text-yellow-300 border border-zinc-700"
                        >
                          Randomize
                        </button>
                      )}
                      {(customPhotos.length > 0 || customPinPosRef.current.pinned || customStampPosRef.current.pinned) && (
                        <button
                          type="button"
                          onClick={() => {
                            customPhotosRef.current = [];
                            setCustomPhotos([]);
                            selectedCustomPhotoIdRef.current = null;
                            setSelectedCustomPhotoId(null);
                            customPinPosRef.current.pinned = false;
                            customStampPosRef.current.pinned = false;
                            if (engineRef.current.currentCutSeed) {
                              renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
                            }
                          }}
                          title="Clear Custom Photos & Reset Pin Positions"
                          className="px-2 py-1.5 rounded-lg bg-zinc-800 text-xs text-zinc-300 border border-zinc-700"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    {customPhotos.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[9px] text-zinc-500">Select a photo, then use Pin to drag it on the canvas.</p>
                        {customPhotos.map((photo) => (
                          <div key={photo.id} className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                selectedCustomPhotoIdRef.current = photo.id;
                                setSelectedCustomPhotoId(photo.id);
                              }}
                              className={`flex-1 truncate rounded px-2 py-1 text-left text-[10px] ${
                                selectedCustomPhotoId === photo.id
                                  ? "bg-yellow-400/15 text-yellow-300"
                                  : "bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                              }`}
                            >
                              {photo.name}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeCustomPhoto(photo.id)}
                              aria-label={`Remove ${photo.name}`}
                              className="rounded px-2 py-1 text-[10px] text-zinc-500 hover:bg-zinc-800 hover:text-white"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Photo Scale & Tilt Sliders */}
                    {propPhotos && (
                      <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-zinc-400">
                            <span>Photo Scale</span>
                            <span className="font-mono text-yellow-400">{photoScalePct}%</span>
                          </div>
                          <input
                            type="range"
                            min={50}
                            max={180}
                            step={5}
                            value={photoScalePct}
                            onChange={(e) => {
                              setPhotoScalePct(Number(e.target.value));
                              if (engineRef.current.currentCutSeed) {
                                renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
                              }
                            }}
                            className="w-full accent-yellow-400"
                          />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-zinc-400">
                            <span>Pinned Tilt</span>
                            <span className="font-mono text-yellow-400">{photoTiltDeg}°</span>
                          </div>
                          <input
                            type="range"
                            min={-30}
                            max={30}
                            step={1}
                            value={photoTiltDeg}
                            onChange={(e) => {
                              setPhotoTiltDeg(Number(e.target.value));
                              if (engineRef.current.currentCutSeed) {
                                renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
                              }
                            }}
                            className="w-full accent-yellow-400"
                          />
                        </div>
                      </div>
                    )}

                    {/* Interactive Canvas Drawing, Drag-Pin & Undo Tools */}
                    <div className="flex items-center justify-between gap-1">
                      <div className="grid grid-cols-5 bg-zinc-950 p-1 rounded-lg border border-zinc-800 gap-0.5 flex-1">
                        {(
                          [
                            { id: "none", label: "Cursor" },
                            { id: "pen", label: "✒ Pen" },
                            { id: "highlighter", label: "🖍 Mark" },
                            { id: "pinPhoto", label: "📷 Pin" },
                            { id: "pinStamp", label: "🔖 Pin" },
                          ] as const
                        ).map((tool) => (
                          <button
                            key={tool.id}
                            type="button"
                            onClick={() => setCanvasTool(tool.id)}
                            className={`py-1 text-[9.5px] font-bold rounded transition ${
                              canvasTool === tool.id
                                ? "bg-yellow-400 text-zinc-950"
                                : "text-zinc-400 hover:text-white"
                            }`}
                          >
                            {tool.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleUndoLastStroke}
                        className="px-2 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-[10px] font-bold text-zinc-300 border border-zinc-800"
                        title="Undo Last Stroke (Ctrl+Z)"
                      >
                        ↩
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          userStrokesRef.current = [];
                          activeStrokeRef.current = null;
                          if (engineRef.current.currentCutSeed) {
                            renderDirectorFrame(engineRef.current.currentCutSeed, performance.now());
                          }
                        }}
                        className="px-2 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-[10px] font-bold text-zinc-300 border border-zinc-800"
                        title="Clear All Hand-Drawn Annotations"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 bg-zinc-900/65 p-3.5 rounded-xl border border-zinc-800/80">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-300">
                    Cinematic Lens & Optical FX
                  </span>

                  <div className="space-y-2 bg-zinc-950/90 p-2.5 rounded-lg border border-zinc-800">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-200">
                        <input
                          type="checkbox"
                          checked={fxRackFocus}
                          onChange={(e) => setFxRackFocus(e.target.checked)}
                          className="accent-yellow-400 rounded"
                        />
                        <span>f/1.4 Macro Rack Focus (BG DoF Blur)</span>
                      </label>
                      <span className="text-[11px] font-mono text-yellow-400">{rackFocusBlur.toFixed(1)}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={6}
                      step={0.2}
                      value={rackFocusBlur}
                      onChange={(e) => setRackFocusBlur(Number(e.target.value))}
                      className="w-full accent-yellow-400"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-zinc-200 bg-zinc-950/90 px-2.5 py-2 rounded-lg border border-zinc-800">
                      <input
                        type="checkbox"
                        checked={fxShutterFlash}
                        onChange={(e) => setFxShutterFlash(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                      <span>Shutter Flash</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-zinc-200 bg-zinc-950/90 px-2.5 py-2 rounded-lg border border-zinc-800">
                      <input
                        type="checkbox"
                        checked={fxChromatic}
                        onChange={(e) => setFxChromatic(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                      <span>RGB Split</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-zinc-200 bg-zinc-950/90 px-2.5 py-2 rounded-lg border border-zinc-800">
                      <input
                        type="checkbox"
                        checked={fxScanlines}
                        onChange={(e) => setFxScanlines(e.target.checked)}
                        className="accent-yellow-400 rounded"
                      />
                      <span>CRT Lines</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* TAB 4: AUDIO & PERSISTENT YOUTUBE DECK */}
              <div className={activeTab === "audio" ? "space-y-4 block" : "hidden"}>
                <div className="bg-zinc-900/65 border border-zinc-800/80 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-300">
                      Audio & Beat-Sync Engine
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        initAudio();
                        setAudioEnabled((prev) => !prev);
                      }}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                        audioEnabled
                          ? "bg-yellow-400 text-zinc-950"
                          : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700 border border-zinc-700"
                      }`}
                    >
                      {audioEnabled ? "Mute Audio" : "Unmute Audio"}
                    </button>
                  </div>

                  {/* YouTube URL / MP3 Stream Loader */}
                  <div className="bg-zinc-950/90 border border-zinc-800 rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-red-400 flex items-center gap-1.5">
                        <span>▶</span> Be Ready for show. Enjoy!
                      </span>
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                          ytBadge.tone === "live"
                            ? "bg-yellow-400/20 text-yellow-300 border-yellow-400/40"
                            : ytBadge.tone === "stream"
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                              : ytBadge.tone === "err"
                                ? "bg-red-500/20 text-red-300 border-red-500/40"
                                : "bg-zinc-900 text-zinc-400 border-zinc-800"
                        }`}
                      >
                        {ytBadge.text}
                      </span>
                    </div>

                    {/* Beat-Sync Mode Toggle (Sync to Beat vs. Free-Run Cut Speed) */}
                    <div className="flex items-center justify-between bg-zinc-900/90 px-2.5 py-1.5 rounded-lg border border-zinc-800">
                      <div>
                        <p className="text-[11px] font-semibold text-zinc-200">Sync Cuts to Music Beat</p>
                        <p className="text-[9.5px] text-zinc-400">
                          {beatSyncEnabled
                            ? "Cuts snap automatically to BPM / bass hits"
                            : `Off — using manual Cut Speed (${cutIntervalMs}ms)`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBeatSyncEnabled((prev) => !prev)}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold transition ${
                          beatSyncEnabled
                            ? "bg-yellow-400 text-zinc-950"
                            : "bg-zinc-800 text-zinc-300 border border-zinc-700 hover:text-white"
                        }`}
                      >
                        {beatSyncEnabled ? "BEAT-SYNC ON" : "NO SYNC (BGM)"}
                      </button>
                    </div>

                    {/* Expanded Full-Width YouTube Player (h-48 so native YouTube controls fit comfortably) */}
                    <div className={ytEmbedVisible ? "space-y-2.5 pt-2 border-t border-zinc-800/80 block" : "hidden"}>
                      <div className="relative w-full h-48 sm:h-52 rounded-xl overflow-hidden border border-zinc-700 bg-black shadow-inner">
                        <div id="mc-yt-player-mount" className="w-full h-full" />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 items-center">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-zinc-400">
                            <span>Auto-BPM Cadence</span>
                            <span className="font-mono text-yellow-400">{ytBpm} BPM</span>
                          </div>
                          <input
                            type="range"
                            min={60}
                            max={180}
                            value={ytBpm}
                            onChange={(e) => setYtBpm(Number(e.target.value))}
                            className="w-full accent-yellow-400"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleTapTempo}
                          className="py-2 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-bold text-yellow-300 active:scale-95 transition"
                        >
                          🥁 Tap Beat Tempo
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Upload Local Audio */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileUploadRef.current?.click()}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-900 border border-dashed border-zinc-700 hover:border-yellow-400/70 text-xs font-medium text-zinc-200 transition truncate"
                    >
                      <span>🎵</span>
                      <span className="truncate">{uploadedTrackName}</span>
                    </button>
                    <input
                      ref={fileUploadRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleLocalAudioUpload}
                      className="hidden"
                    />
                    {hasCustomAudio && (
                      <button
                        type="button"
                        onClick={handleClearAudio}
                        title="Remove Loaded Audio"
                        className="px-2.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 border border-zinc-700"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Waveform Timeline Deck */}
                  {hasCustomAudio && (
                    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (audioSourceType === "youtube" && ytPlayerRef.current?.getPlayerState) {
                                if (ytPlayerRef.current.getPlayerState() === 1) {
                                  ytPlayerRef.current.pauseVideo();
                                  setMusicPlaying(false);
                                } else {
                                  ytPlayerRef.current.playVideo();
                                  setMusicPlaying(true);
                                }
                                return;
                              }
                              const el = uploadedAudioElRef.current;
                              if (!el) return;
                              if (el.paused) {
                                el.play();
                                setMusicPlaying(true);
                              } else {
                                el.pause();
                                setMusicPlaying(false);
                              }
                            }}
                            className="w-7 h-7 rounded-lg bg-yellow-400 text-zinc-950 font-black flex items-center justify-center text-xs hover:bg-yellow-300 transition"
                          >
                            {musicPlaying ? "❚❚" : "▶"}
                          </button>
                          <span className="font-mono text-zinc-300">{musicTimeText}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 text-[10px] font-mono text-zinc-400">
                            <span
                              className={`w-2 h-2 rounded-full transition-colors ${
                                beatLedActive ? "bg-yellow-400 shadow-sm shadow-yellow-400" : "bg-zinc-700"
                              }`}
                            />
                            BEAT
                          </span>
                          <label className="flex items-center gap-1 text-[10px] text-zinc-400 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={musicLoop}
                              onChange={(e) => {
                                setMusicLoop(e.target.checked);
                                if (uploadedAudioElRef.current) uploadedAudioElRef.current.loop = e.target.checked;
                              }}
                              className="accent-yellow-400 rounded"
                            />
                            <span>Loop</span>
                          </label>
                        </div>
                      </div>

                      <div
                        onClick={(ev) => {
                          const rect = ev.currentTarget.getBoundingClientRect();
                          const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
                          if (audioSourceType === "youtube" && ytPlayerRef.current?.getDuration) {
                            const dur = ytPlayerRef.current.getDuration() || 0;
                            if (dur > 0) ytPlayerRef.current.seekTo(ratio * dur, true);
                            return;
                          }
                          const el = uploadedAudioElRef.current;
                          if (el && isFinite(el.duration)) el.currentTime = ratio * el.duration;
                        }}
                        className="relative rounded-lg overflow-hidden border border-zinc-800/90 bg-[#09090b] cursor-pointer"
                        title="Click anywhere on waveform to seek"
                      >
                        <canvas ref={waveformCanvasRef} width={400} height={64} className="w-full h-16 block" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-zinc-400">
                          <span>Beat-Sync Trigger Threshold</span>
                          <span className="font-mono text-yellow-400">{beatSensitivityPct}%</span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={95}
                          value={beatSensitivityPct}
                          onChange={(e) => setBeatSensitivityPct(Number(e.target.value))}
                          className="w-full accent-yellow-400"
                        />
                      </div>
                    </div>
                  )}

                  {/* Foley & Sub-Bass / Track Volume Mixers */}
                  <div className="space-y-1 pt-1 border-t border-zinc-800/80">
                    <div className="flex items-center justify-between text-[10px] text-zinc-400">
                      <label htmlFor="foley-style">Foley Sound</label>
                      <button
                        type="button"
                        onClick={() => playCutFoley(false)}
                        className="text-yellow-400 hover:text-yellow-300"
                      >
                        Preview
                      </button>
                    </div>
                    <select
                      id="foley-style"
                      value={foleyStyle}
                      onChange={(e) => setFoleyStyle(e.target.value as FoleyStyle)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-xs text-zinc-200 outline-none focus:border-yellow-400/70"
                    >
                      <option value="classic">Classic Shutter + Stamp</option>
                      <option value="shutter">Camera Shutter</option>
                      <option value="stamp">Rubber Stamp</option>
                      <option value="paper">Paper Flick</option>
                      <option value="random">Random Mix</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1 border-t border-zinc-800/80">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-zinc-400">
                        <span>Shutter & Stamp Foley</span>
                        <span>{foleyVolumePct}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={foleyVolumePct}
                        onChange={(e) => setFoleyVolumePct(Number(e.target.value))}
                        className="w-full accent-yellow-400"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-zinc-400">
                        <span>{hasCustomAudio ? "Loaded Audio Vol" : "Sub-Bass Synth"}</span>
                        <span>{droneVolumePct}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={droneVolumePct}
                        onChange={(e) => setDroneVolumePct(Number(e.target.value))}
                        className="w-full accent-yellow-400"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* STICKY BOTTOM 1080p / 1440p MP4 EXPORT DECK (UP TO 60 SECONDS) */}
            <div className="p-3.5 sm:p-4 border-t border-zinc-800 bg-[#0d0e13] space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {(["1080p", "1440p"] as const).map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => setExportRes(res)}
                      className={`px-2 py-1 text-[10px] font-bold rounded border transition ${
                        exportRes === res
                          ? "bg-yellow-400 text-zinc-950 border-yellow-400"
                          : "bg-zinc-900 text-zinc-300 hover:text-white border-zinc-700"
                      }`}
                    >
                      {res} MP4
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  {[5, 15, 30, 60].map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setExportDuration(dur)}
                      className={`px-1.5 py-1 text-[10px] font-bold rounded border transition ${
                        exportDuration === dur
                          ? "bg-yellow-400/20 text-yellow-300 border-yellow-400/40"
                          : "bg-zinc-800 text-zinc-300 hover:text-white border-zinc-700"
                      }`}
                    >
                      {dur}s
                    </button>
                  ))}
                </div>

                <select
                  value={exportFps}
                  onChange={(e) => setExportFps(Number(e.target.value))}
                  className="bg-zinc-950 border border-zinc-800 rounded px-1.5 py-1 text-[10px] font-mono text-zinc-300 outline-none"
                >
                  <option value={60}>60 FPS</option>
                  <option value={30}>30 FPS</option>
                </select>
              </div>

              {/* Custom Duration Slider (3s to 60s) */}
              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-bold uppercase text-zinc-400 shrink-0">Length:</span>
                <input
                  type="range"
                  min={3}
                  max={60}
                  step={1}
                  value={exportDuration}
                  onChange={(e) => setExportDuration(Number(e.target.value))}
                  className="flex-1 accent-yellow-400"
                />
                <span className="text-[11px] font-mono text-yellow-400 w-9 text-right">{exportDuration}s</span>
              </div>

              {isRecording && (
                <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden border border-zinc-800">
                  <div
                    style={{ width: `${exportProgress}%` }}
                    className="bg-yellow-400 h-full transition-all duration-150"
                  />
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.985 }}
                type="button"
                onClick={handleRecordExport}
                className={`w-full py-2.5 px-4 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer ${
                  isRecording
                    ? "bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/50 shadow-red-500/10"
                    : "bg-yellow-400 hover:bg-yellow-300 text-zinc-950 shadow-yellow-400/15"
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full bg-red-600 ${isRecording ? "animate-ping" : ""}`} />
                <span>
                  {isRecording
                    ? `Exporting ${exportRes} MP4 (${recElapsedText}) — Click to Cancel`
                    : `Export ${exportRes} MP4`}
                </span>
              </motion.button>

              {statusMessage && (
                <div
                  className={`text-[11px] text-center py-1.5 px-3 rounded-lg bg-zinc-900 border ${
                    statusMessage.isError
                      ? "text-red-400 border-red-500/40"
                      : "text-emerald-400 border-emerald-500/40"
                  }`}
                >
                  {statusMessage.text}
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* MAIN LIVE CANVAS STAGE */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#050507] relative order-1 lg:order-2 min-h-[52vh] lg:min-h-screen">
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Top Stage HUD */}
        <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-2 mb-3.5 z-10 px-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-300 border border-zinc-800 transition"
            >
              ☰ Studio
            </button>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              LIVE 60FPS
            </span>
            <span className="text-[11px] font-mono text-zinc-500">{resText}</span>
            <span className="hidden sm:inline-block text-[11px] font-mono text-yellow-400/90 bg-yellow-400/10 border border-yellow-400/20 px-2 py-0.5 rounded">
              {telemetryText}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                initAudio();
                setAudioEnabled((prev) => !prev);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition flex items-center gap-1.5 ${
                audioEnabled
                  ? "bg-yellow-400/15 text-yellow-300 border-yellow-400/40 hover:bg-yellow-400/25"
                  : "bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border-zinc-800"
              }`}
              title={audioEnabled ? "Mute Audio" : "Unmute Audio"}
            >
              <span>{audioEnabled ? "🔊" : "🔇"}</span>
              <span>{audioEnabled ? "Mute" : "Unmute"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (isPlaying) setIsPlaying(false);
                initAudio();
                handleTriggerFreshCut();
              }}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-300 border border-zinc-800 transition"
            >
              Step Cut
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white border border-zinc-700 flex items-center gap-1.5 transition"
            >
              <span>{isPlaying ? "❚❚" : "▶"}</span>
              <span>{isPlaying ? "Pause" : "Play"}</span>
            </button>
          </div>
        </div>

        {/* Canvas Viewport */}
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
          className="relative flex items-center justify-center w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl shadow-black border border-zinc-800/90 bg-zinc-950"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
            className={`block w-full h-auto max-h-[78vh] object-contain touch-none ${
              canvasTool === "none"
                ? "cursor-default"
                : canvasTool === "pinPhoto" || canvasTool === "pinStamp"
                  ? "cursor-grab active:cursor-grabbing"
                  : "cursor-crosshair"
            }`}
          />

          {canvasTool !== "none" && (
            <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md border border-yellow-400/40 px-3 py-1 rounded-full text-[11px] font-semibold text-yellow-300 pointer-events-none">
              {canvasTool === "pinPhoto"
                ? "Drag anywhere on canvas to pin photo"
                : canvasTool === "pinStamp"
                  ? "Drag anywhere on canvas to pin rubber stamp"
                  : `Draw freehand ${canvasTool} directly on canvas (Ctrl+Z to undo)`}
            </div>
          )}

          {isRecording && (
            <div className="absolute top-4 right-4 bg-black/85 backdrop-blur-md border border-red-500/50 px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              <span className="text-xs font-mono font-bold text-white">{recElapsedText}</span>
            </div>
          )}
        </motion.div>

        <div className="mt-3 text-[11px] text-zinc-500 text-center max-w-2xl z-10">
          <p>
            Match Cut Studio: <span className="text-zinc-300 font-semibold">1080p / 1440p MP4 Export (up to 60s)</span>,{" "}
            <span className="text-zinc-300 font-semibold">48 Morphing Typefaces</span>,{" "}
            <span className="text-zinc-300 font-semibold">Character-by-Character Reveal</span>, and{" "}
            <span className="text-zinc-300 font-semibold">Full-Page Vertical Print Fill.</span>
          </p>
          <p className="mt-1 text-zinc-300 font-semibold">
            Made by{" "}
            <a
              href="https://x.com/Avishekk_"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white underline underline-offset-2"
            >
              @Avishekk_
            </a>
            .
          </p>
          {isRecording && (
            <p className="mt-1 text-yellow-400" aria-live="polite">
              Exports may take some time.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

export default MatchCutStudio;