/**
 * WASM-Accelerated V-Carve Numeral, Emblem & Custom Emoji Atlas Baker (Zero Three.js).
 * Draws glyph, custom decal/emoji, and face ornament masks into offscreen 2D canvases,
 * then runs our compiled WebAssembly `bakeVCarveAtlas` kernel in linear memory to produce
 * raw RGBA byte buffers for direct WebGPU `writeTexture` uploads.
 */

import { FoundryWasmKernel } from '../math/wasmKernel';
import {
  DecalStyleId,
  DieType,
  MODEL_PROFILES,
  ModelProfileId,
  SymbolPackId,
  resolveFaceDisplaySymbol,
} from '../data/presets';
import { ATLAS_COLS, ATLAS_ROWS, getPolyhedronBlueprint } from './polyhedra';

export interface RawNumeralAtlas {
  width: number;
  height: number;
  decalRgba: Uint8Array;
  normalRgba: Uint8Array;
}

const CELL_SIZE = 160;

type AtlasCanvas = OffscreenCanvas | HTMLCanvasElement;
type AtlasContext2D = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

// Reuse 3 persistent scratch surfaces so zero allocations occur across atlas rebuilds
let scratchHeightCanvas: AtlasCanvas | null = null;
let scratchOrnCanvas: AtlasCanvas | null = null;
let scratchInkCanvas: AtlasCanvas | null = null;

function ensureScratchCanvas(existing: AtlasCanvas | null, w: number, h: number): AtlasCanvas {
  if (existing) {
    if (existing.width !== w) existing.width = w;
    if (existing.height !== h) existing.height = h;
    return existing;
  }
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(w, h);
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function getAtlasContext2D(canvas: AtlasCanvas): AtlasContext2D {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('ORC Dice Foundry failed to acquire 2D canvas context for numeral atlas baking.');
  }
  return ctx;
}

function drawPolygonPath(
  ctx: AtlasContext2D,
  cx: number,
  cy: number,
  sides: number,
  radius: number,
  rotOffset: number,
) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rotOffset + (i * Math.PI * 2) / sides;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawFaceOrnament(
  ctx: AtlasContext2D,
  cx: number,
  cy: number,
  dieType: DieType,
  faceVertCount: number,
  isMaxFace: boolean,
  style: DecalStyleId,
  strokeColor: string,
  lineWidth: number,
) {
  if (style === 'minimal') return;

  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const frameR =
    faceVertCount === 3 ? CELL_SIZE * 0.36 : faceVertCount === 4 ? CELL_SIZE * 0.38 : CELL_SIZE * 0.39;
  const rotOffset = -Math.PI / 2;

  if (style === 'runic') {
    drawPolygonPath(ctx, cx, cy, faceVertCount, frameR, rotOffset);
    ctx.setLineDash([8, 10]);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < faceVertCount; i++) {
      const a = rotOffset + (i * Math.PI * 2) / faceVertCount;
      const px = cx + Math.cos(a) * (frameR - 5);
      const py = cy + Math.sin(a) * (frameR - 5);
      ctx.beginPath();
      ctx.arc(px, py, lineWidth * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'deco') {
    drawPolygonPath(ctx, cx, cy, faceVertCount, frameR * 0.96, rotOffset);
    ctx.stroke();
  }

  if (isMaxFace && dieType !== 'd4') {
    const crestR = faceVertCount === 3 ? CELL_SIZE * 0.27 : CELL_SIZE * 0.305;
    ctx.lineWidth = lineWidth * 0.85;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r0 = crestR;
      const r1 = crestR + (i % 2 === 0 ? 6 : 3.5);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * High-precision vector emblem renderer for signature tabletop symbols & emojis.
 * Guarantees crisp, carved 3D Sobel bevels across all browsers and platforms
 * (even when system color emoji fonts are unavailable). Returns true if drawn.
 */
function drawVectorEmblem(
  ctx: AtlasContext2D,
  symbol: string,
  cx: number,
  cy: number,
  radius: number,
  mode: 'fill' | 'stroke',
): boolean {
  const s = symbol.replace(/\uFE0F/g, '');
  const paint = () => {
    if (mode === 'stroke') ctx.stroke();
    else ctx.fill();
  };

  ctx.save();
  ctx.translate(cx, cy);
  const r = radius;

  if (s === '👑' || s === '♛') {
    // Regal 3-point Crown with jewels
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, r * 0.52);
    ctx.lineTo(-r * 0.88, -r * 0.34);
    ctx.lineTo(-r * 0.36, r * 0.08);
    ctx.lineTo(0, -r * 0.68);
    ctx.lineTo(r * 0.36, r * 0.08);
    ctx.lineTo(r * 0.88, -r * 0.34);
    ctx.lineTo(r * 0.78, r * 0.52);
    ctx.closePath();
    paint();
    // Base band
    ctx.beginPath();
    ctx.roundRect(-r * 0.8, r * 0.56, r * 1.6, r * 0.22, r * 0.08);
    paint();
    // Tip orbs
    for (const [ox, oy] of [[-r * 0.88, -r * 0.44], [0, -r * 0.8], [r * 0.88, -r * 0.44]]) {
      ctx.beginPath();
      ctx.arc(ox, oy, r * 0.12, 0, Math.PI * 2);
      paint();
    }
    ctx.restore();
    return true;
  }

  if (s === '💀' || s === '☠') {
    // Carved Tabletop Skull
    ctx.beginPath();
    ctx.arc(0, -r * 0.14, r * 0.66, Math.PI * 0.85, Math.PI * 0.15, false);
    ctx.lineTo(r * 0.44, r * 0.44);
    ctx.lineTo(r * 0.34, r * 0.72);
    ctx.lineTo(-r * 0.34, r * 0.72);
    ctx.lineTo(-r * 0.44, r * 0.44);
    ctx.closePath();
    paint();

    if (mode === 'fill') {
      // Cut hollow eyes & nose using background/darken via composite or inner dark
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.06, r * 0.17, 0, Math.PI * 2);
      ctx.arc(r * 0.25, -r * 0.06, r * 0.17, 0, Math.PI * 2);
      ctx.fill();
      // Nose
      ctx.beginPath();
      ctx.moveTo(0, r * 0.08);
      ctx.lineTo(r * 0.11, r * 0.30);
      ctx.lineTo(-r * 0.11, r * 0.30);
      ctx.closePath();
      ctx.fill();
      // Teeth slits
      for (const tx of [-r * 0.16, 0, r * 0.16]) {
        ctx.fillRect(tx - r * 0.035, r * 0.48, r * 0.07, r * 0.26);
      }
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  if (s === '🔥') {
    // Swirling Arcane Flame
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.88);
    ctx.bezierCurveTo(r * 0.52, -r * 0.35, r * 0.85, r * 0.18, r * 0.42, r * 0.74);
    ctx.bezierCurveTo(r * 0.18, r * 0.92, -r * 0.28, r * 0.92, -r * 0.48, r * 0.68);
    ctx.bezierCurveTo(-r * 0.84, r * 0.22, -r * 0.56, -r * 0.30, -r * 0.18, -r * 0.54);
    ctx.bezierCurveTo(-r * 0.24, -r * 0.24, -r * 0.04, -r * 0.12, 0, -r * 0.88);
    ctx.closePath();
    paint();
    if (mode === 'fill') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.moveTo(0, r * 0.05);
      ctx.bezierCurveTo(r * 0.24, r * 0.32, r * 0.22, r * 0.68, 0, r * 0.72);
      ctx.bezierCurveTo(-r * 0.22, r * 0.68, -r * 0.24, r * 0.32, 0, r * 0.05);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  if (s === '⚡') {
    // Jagged Lightning Bolt
    ctx.beginPath();
    ctx.moveTo(r * 0.18, -r * 0.88);
    ctx.lineTo(-r * 0.54, r * 0.06);
    ctx.lineTo(-r * 0.04, r * 0.06);
    ctx.lineTo(-r * 0.24, r * 0.88);
    ctx.lineTo(r * 0.56, -r * 0.12);
    ctx.lineTo(r * 0.04, -r * 0.12);
    ctx.closePath();
    paint();
    ctx.restore();
    return true;
  }

  if (s === '🐉') {
    // Heraldic Dragon Head Silhouette
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, r * 0.66);
    ctx.quadraticCurveTo(-r * 0.72, -r * 0.12, -r * 0.24, -r * 0.52);
    ctx.lineTo(-r * 0.58, -r * 0.82); // upper horn
    ctx.lineTo(-r * 0.02, -r * 0.58);
    ctx.lineTo(r * 0.38, -r * 0.78); // crest spike
    ctx.lineTo(r * 0.26, -r * 0.36);
    ctx.lineTo(r * 0.82, -r * 0.18); // snout
    ctx.lineTo(r * 0.66, r * 0.12);
    ctx.lineTo(r * 0.26, r * 0.08);
    ctx.lineTo(r * 0.62, r * 0.36); // lower jaw
    ctx.lineTo(r * 0.12, r * 0.44);
    ctx.quadraticCurveTo(-r * 0.14, r * 0.62, -r * 0.62, r * 0.66);
    ctx.closePath();
    paint();
    ctx.restore();
    return true;
  }

  if (s === '💎' || s === '◈') {
    // Faceted Cut Gem
    ctx.beginPath();
    ctx.moveTo(-r * 0.46, -r * 0.68);
    ctx.lineTo(r * 0.46, -r * 0.68);
    ctx.lineTo(r * 0.84, -r * 0.18);
    ctx.lineTo(0, r * 0.84);
    ctx.lineTo(-r * 0.84, -r * 0.18);
    ctx.closePath();
    paint();
    if (mode === 'fill') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = Math.max(2.5, r * 0.09);
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, -r * 0.18);
      ctx.lineTo(r * 0.78, -r * 0.18);
      ctx.moveTo(-r * 0.32, -r * 0.66);
      ctx.lineTo(-r * 0.24, -r * 0.18);
      ctx.lineTo(0, r * 0.76);
      ctx.lineTo(r * 0.24, -r * 0.18);
      ctx.lineTo(r * 0.32, -r * 0.66);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  if (s === '⚔') {
    // Crossed Greatswords
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.rotate(dir * Math.PI * 0.24);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.86);
      ctx.lineTo(r * 0.13, -r * 0.56);
      ctx.lineTo(r * 0.11, r * 0.34);
      ctx.lineTo(r * 0.34, r * 0.34);
      ctx.lineTo(r * 0.34, r * 0.46);
      ctx.lineTo(r * 0.08, r * 0.46);
      ctx.lineTo(r * 0.08, r * 0.82);
      ctx.lineTo(-r * 0.08, r * 0.82);
      ctx.lineTo(-r * 0.08, r * 0.46);
      ctx.lineTo(-r * 0.34, r * 0.46);
      ctx.lineTo(-r * 0.34, r * 0.34);
      ctx.lineTo(-r * 0.11, r * 0.34);
      ctx.lineTo(-r * 0.13, -r * 0.56);
      ctx.closePath();
      paint();
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  if (s === '👁') {
    // Arcane All-Seeing Eye
    ctx.beginPath();
    ctx.moveTo(-r * 0.86, 0);
    ctx.quadraticCurveTo(0, -r * 0.78, r * 0.86, 0);
    ctx.quadraticCurveTo(0, r * 0.78, -r * 0.86, 0);
    ctx.closePath();
    paint();
    if (mode === 'fill') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.11, r * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (s === '🌙' || s === '☽') {
    // Crescent Moon
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.76, -Math.PI * 0.38, Math.PI * 0.42, true);
    ctx.quadraticCurveTo(-r * 0.16, 0, Math.cos(-Math.PI * 0.38) * r * 0.76, Math.sin(-Math.PI * 0.38) * r * 0.76);
    ctx.closePath();
    paint();
    ctx.restore();
    return true;
  }

  if (s === '✨' || s === '✦' || s === '★' || s === '☀' || s === '🌟') {
    // 4-point or 8-point Radiant Starburst
    const points = s === '☀' ? 8 : 4;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / points;
      const rad = i % 2 === 0 ? r * 0.86 : r * (s === '☀' ? 0.42 : 0.24);
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    paint();
    ctx.restore();
    return true;
  }

  if (s === '🩸') {
    // Blood Drop
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.86);
    ctx.bezierCurveTo(r * 0.72, -r * 0.02, r * 0.74, r * 0.82, 0, r * 0.82);
    ctx.bezierCurveTo(-r * 0.74, r * 0.82, -r * 0.72, -r * 0.02, 0, -r * 0.86);
    ctx.closePath();
    paint();
    ctx.restore();
    return true;
  }

  if (s === '🍀') {
    // Four-Leaf Clover
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.34, 0, Math.PI * 2);
      paint();
    }
    ctx.restore();
    return true;
  }

  ctx.restore();
  return false;
}

function drawGlyphOrEmblem(
  ctx: AtlasContext2D,
  label: string,
  isCustomDecal: boolean,
  cx: number,
  cy: number,
  fontSize: number,
  needsMarker: boolean,
  style: DecalStyleId,
  mode: 'fill' | 'stroke',
) {
  if (isCustomDecal) {
    const emblemR = fontSize * 0.62;
    if (drawVectorEmblem(ctx, label, cx, cy, emblemR, mode)) {
      return;
    }
  }

  const yOff = style === 'serif' || style === 'runic' ? 2 : 1;
  if (mode === 'stroke') {
    ctx.strokeText(label, cx, cy + yOff);
  } else {
    ctx.fillText(label, cx, cy + yOff);
  }

  if (needsMarker && !isCustomDecal) {
    const markerY = cy + fontSize * 0.49;
    if (style === 'serif' || style === 'runic') {
      const r = Math.max(3, fontSize * 0.068);
      ctx.beginPath();
      ctx.moveTo(cx, markerY - r);
      ctx.lineTo(cx + r * 1.25, markerY);
      ctx.lineTo(cx, markerY + r);
      ctx.lineTo(cx - r * 1.25, markerY);
      ctx.closePath();
      if (mode === 'stroke') ctx.stroke();
      else ctx.fill();
    } else if (style === 'deco') {
      const w = fontSize * 0.26;
      ctx.beginPath();
      ctx.moveTo(cx - w, markerY - 1);
      ctx.quadraticCurveTo(cx, markerY + 3.5, cx + w, markerY - 1);
      if (mode === 'stroke') {
        ctx.stroke();
      } else {
        ctx.lineWidth = Math.max(2.5, fontSize * 0.065);
        ctx.strokeStyle = ctx.fillStyle as string;
        ctx.stroke();
      }
    } else {
      const barW = fontSize * 0.42;
      const barH = Math.max(3.5, Math.round(fontSize * 0.075));
      if (mode === 'stroke') {
        ctx.beginPath();
        ctx.moveTo(cx - barW * 0.5, markerY);
        ctx.lineTo(cx + barW * 0.5, markerY);
        ctx.stroke();
      } else {
        ctx.fillRect(cx - barW * 0.5, markerY - barH * 0.5, barW, barH);
      }
    }
  }
}

function getFontSpec(style: DecalStyleId, fontSize: number, isCustomDecal: boolean): string {
  if (isCustomDecal) {
    return `700 ${Math.round(fontSize * 1.04)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Cinzel", sans-serif`;
  }
  switch (style) {
    case 'serif':
      return `700 ${fontSize}px "Cinzel", Georgia, "Times New Roman", serif`;
    case 'runic':
      return `800 ${Math.round(fontSize * 0.96)}px "Cinzel", Georgia, serif`;
    case 'deco':
      return `600 ${Math.round(fontSize * 0.98)}px "Cinzel", "Outfit", sans-serif`;
    case 'minimal':
      return `700 ${fontSize}px "Outfit", system-ui, sans-serif`;
  }
}

export function bakeNumeralAtlasWasm(
  wasm: FoundryWasmKernel,
  dieType: DieType,
  profileId: ModelProfileId,
  decalStyle: DecalStyleId,
  symbolPack: SymbolPackId = 'numerals',
  customOverrides?: Record<string, string>,
): RawNumeralAtlas {
  const bp = getPolyhedronBlueprint(dieType);
  const profile = MODEL_PROFILES.find((p) => p.id === profileId) ?? MODEL_PROFILES[0];

  const width = ATLAS_COLS * CELL_SIZE;
  const height = ATLAS_ROWS * CELL_SIZE;

  scratchHeightCanvas = ensureScratchCanvas(scratchHeightCanvas, width, height);
  scratchOrnCanvas = ensureScratchCanvas(scratchOrnCanvas, width, height);
  scratchInkCanvas = ensureScratchCanvas(scratchInkCanvas, width, height);

  const hctx = getAtlasContext2D(scratchHeightCanvas);
  const octx = getAtlasContext2D(scratchOrnCanvas);
  const ictx = getAtlasContext2D(scratchInkCanvas);

  hctx.filter = 'none';
  hctx.fillStyle = '#e0e0e0';
  hctx.fillRect(0, 0, width, height);

  octx.fillStyle = '#000000';
  octx.fillRect(0, 0, width, height);

  ictx.fillStyle = '#000000';
  ictx.fillRect(0, 0, width, height);

  const fontSizeBase =
    dieType === 'd20'
      ? 42
      : dieType === 'd100'
        ? 36
        : dieType === 'd12'
          ? 52
          : dieType === 'd10'
            ? 45
            : dieType === 'd8'
              ? 48
              : dieType === 'd4'
                ? 46
                : 66;
  const fontSize = Math.round(fontSizeBase * (profile.numeralScale / 0.62));
  const maxFaceVal = dieType === 'd100' ? 0 : Math.max(...bp.faces.map((f) => f.value));

  for (let i = 0; i < bp.faces.length; i++) {
    const face = bp.faces[i];
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    const cx = col * CELL_SIZE + CELL_SIZE * 0.5;
    const cy = row * CELL_SIZE + CELL_SIZE * 0.5;

    const resolved = resolveFaceDisplaySymbol(
      dieType,
      i,
      face.value,
      face.label,
      maxFaceVal,
      symbolPack,
      customOverrides,
    );
    const label = resolved.symbol;
    const isCustomDecal = resolved.isCustomDecal;
    const needsMarker =
      !isCustomDecal &&
      (dieType === 'd10' || dieType === 'd12' || dieType === 'd20') &&
      (label === '6' || label === '9');
    const isMaxFace = dieType === 'd100' ? face.label === '00' : face.value === maxFaceVal;
    const cellFontSize = isCustomDecal && label.length > 2 ? Math.round(fontSize * 0.72) : fontSize;
    const fontSpec = getFontSpec(decalStyle, cellFontSize, isCustomDecal);

    drawFaceOrnament(hctx, cx, cy, dieType, face.vertices.length, isMaxFace, decalStyle, '#a8a8a8', 2.0);
    drawFaceOrnament(octx, cx, cy, dieType, face.vertices.length, isMaxFace, decalStyle, '#ffffff', 2.0);

    // Draw into an isolated cell clip so `destination-out` cutouts inside vector emblems stay local
    const cellX = col * CELL_SIZE;
    const cellY = row * CELL_SIZE;

    // 1. Heightmap V-carve channel
    hctx.save();
    hctx.beginPath();
    hctx.rect(cellX, cellY, CELL_SIZE, CELL_SIZE);
    hctx.clip();
    hctx.font = fontSpec;
    hctx.textAlign = 'center';
    hctx.textBaseline = 'middle';
    hctx.lineJoin = 'round';
    hctx.lineCap = 'round';

    hctx.filter = 'blur(2.2px)';
    hctx.strokeStyle = '#929292';
    hctx.lineWidth = Math.max(4.5, Math.round(cellFontSize * 0.13));
    drawGlyphOrEmblem(hctx, label, isCustomDecal, cx, cy, cellFontSize, needsMarker, decalStyle, 'stroke');

    hctx.filter = 'blur(0.9px)';
    hctx.strokeStyle = '#4e4e4e';
    hctx.lineWidth = Math.max(2, Math.round(cellFontSize * 0.05));
    drawGlyphOrEmblem(hctx, label, isCustomDecal, cx, cy, cellFontSize, needsMarker, decalStyle, 'stroke');
    hctx.fillStyle = '#404040';
    drawGlyphOrEmblem(hctx, label, isCustomDecal, cx, cy, cellFontSize, needsMarker, decalStyle, 'fill');

    hctx.filter = 'none';
    hctx.fillStyle = '#181818';
    drawGlyphOrEmblem(hctx, label, isCustomDecal, cx, cy, cellFontSize, needsMarker, decalStyle, 'fill');
    hctx.restore();

    // Note: if destination-out cleared pixels on hctx, fill transparent pixels back to plateau (#e0e0e0)
    // 2. Ink mask channel
    ictx.save();
    ictx.beginPath();
    ictx.rect(cellX, cellY, CELL_SIZE, CELL_SIZE);
    ictx.clip();
    ictx.font = fontSpec;
    ictx.textAlign = 'center';
    ictx.textBaseline = 'middle';
    ictx.lineJoin = 'round';
    ictx.lineCap = 'round';
    ictx.fillStyle = '#ffffff';
    drawGlyphOrEmblem(ictx, label, isCustomDecal, cx, cy, cellFontSize, needsMarker, decalStyle, 'fill');
    ictx.restore();
  }

  const hPixels = hctx.getImageData(0, 0, width, height).data;
  const iPixels = ictx.getImageData(0, 0, width, height).data;
  const oPixels = octx.getImageData(0, 0, width, height).data;

  // Restore any destination-out punched holes (e.g., skull eyes, gem lines, flame center) to surface height 224 & zero ink
  for (let p = 0; p < hPixels.length; p += 4) {
    if (hPixels[p + 3] < 250) {
      const a = hPixels[p + 3] / 255;
      hPixels[p] = Math.round(hPixels[p] * a + 224 * (1 - a));
    }
    if (iPixels[p + 3] < 250) {
      iPixels[p] = Math.round(iPixels[p] * (iPixels[p + 3] / 255));
    } else if (iPixels[p] === 0 && (iPixels[p + 1] > 0 || iPixels[p + 2] > 0)) {
      // Handle colored native emojis whose red channel might be low
      iPixels[p] = Math.max(iPixels[p], iPixels[p + 1], iPixels[p + 2]);
    }
  }

  // Execute Sobel tangent-space normal map + 4-channel decal packing directly in compiled WASM
  const { decalRgba, normalRgba } = wasm.bakeVCarveAtlas(width, height, hPixels, iPixels, oPixels, 2.35);

  return { width, height, decalRgba, normalRgba };
}
