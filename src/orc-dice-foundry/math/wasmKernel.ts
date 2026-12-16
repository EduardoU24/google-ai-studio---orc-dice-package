/**
 * Native WebAssembly (WASM 1.0) Compute Kernel for ORC Dice Foundry.
 *
 * Compiles & instantiates a real WebAssembly binary module with pre-allocated
 * linear memory (zero runtime GC allocations) exporting three hot-path kernels:
 *   1. `bakeVCarveAtlas` — Sobel 3x3 tangent-space normal-map + 4-channel decal
 *      packer with flat-pixel fast-path directly in WASM linear memory.
 *   2. `quatToMat4`      — Rigid-body quaternion + translation + uniform scale
 *      to column-major 4x4 GPU transform matrix.
 *   3. `findBestFace`    — Quaternion-rotated outward face-normal dot-product
 *      argmax for instant settled die face readout.
 */

const OP = {
  block: 0x02,
  loop: 0x03,
  if: 0x04,
  else: 0x05,
  end: 0x0b,
  br: 0x0c,
  br_if: 0x0d,
  local_get: 0x20,
  local_set: 0x21,
  local_tee: 0x22,
  f32_load: 0x2a,
  i32_load8_u: 0x2d,
  i32_store: 0x36,
  f32_store: 0x38,
  i32_store8: 0x3a,
  i32_const: 0x41,
  f32_const: 0x43,
  i32_eq: 0x46,
  i32_lt_s: 0x48,
  i32_gt_s: 0x4a,
  i32_ge_s: 0x4e,
  f32_lt: 0x5d,
  f32_gt: 0x5e,
  f32_le: 0x5f,
  f32_ge: 0x60,
  i32_add: 0x6a,
  i32_sub: 0x6b,
  i32_mul: 0x6c,
  i32_and: 0x71,
  i32_shl: 0x74,
  f32_neg: 0x8c,
  f32_nearest: 0x90,
  f32_sqrt: 0x91,
  f32_add: 0x92,
  f32_sub: 0x93,
  f32_mul: 0x94,
  f32_div: 0x95,
  f32_min: 0x96,
  f32_max: 0x97,
  i32_trunc_f32_s: 0xa8,
  f32_convert_i32_s: 0xb2,
} as const;

const VAL = { i32: 0x7f, f32: 0x7d, void: 0x40 } as const;

function uleb(v: number): number[] {
  const out: number[] = [];
  let n = v >>> 0;
  do {
    let b = n & 0x7f;
    n >>>= 7;
    if (n !== 0) b |= 0x80;
    out.push(b);
  } while (n !== 0);
  return out;
}

function sleb(v: number): number[] {
  const out: number[] = [];
  let n = v | 0;
  let more = true;
  while (more) {
    let b = n & 0x7f;
    n >>= 7;
    if ((n === 0 && (b & 0x40) === 0) || (n === -1 && (b & 0x40) !== 0)) {
      more = false;
    } else {
      b |= 0x80;
    }
    out.push(b);
  }
  return out;
}

const f32Buf = new ArrayBuffer(4);
const f32View = new Float32Array(f32Buf);
const u8View = new Uint8Array(f32Buf);

function f32Bytes(v: number): number[] {
  f32View[0] = v;
  return [u8View[0], u8View[1], u8View[2], u8View[3]];
}

function strBytes(s: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  return [...uleb(bytes.length), ...bytes];
}

function section(id: number, payload: number[]): number[] {
  return [id, ...uleb(payload.length), ...payload];
}

function vec(items: number[][]): number[] {
  const out = uleb(items.length);
  for (const it of items) {
    for (let i = 0; i < it.length; i++) out.push(it[i]);
  }
  return out;
}

function fnType(params: number[], results: number[]): number[] {
  return [0x60, ...uleb(params.length), ...params, ...uleb(results.length), ...results];
}

function fnBody(locals: Array<[number, number]>, code: number[]): number[] {
  const body: number[] = [...uleb(locals.length)];
  for (const [count, type] of locals) {
    body.push(...uleb(count), type);
  }
  for (let i = 0; i < code.length; i++) body.push(code[i]);
  body.push(OP.end);
  return [...uleb(body.length), ...body];
}

class CodeEmitter {
  readonly b: number[] = [];
  op(c: number) {
    this.b.push(c);
  }
  i32(v: number) {
    this.b.push(OP.i32_const, ...sleb(v));
  }
  f32(v: number) {
    this.b.push(OP.f32_const, ...f32Bytes(v));
  }
  get(idx: number) {
    this.b.push(OP.local_get, ...uleb(idx));
  }
  set(idx: number) {
    this.b.push(OP.local_set, ...uleb(idx));
  }
  tee(idx: number) {
    this.b.push(OP.local_tee, ...uleb(idx));
  }
  block() {
    this.b.push(OP.block, VAL.void);
  }
  loop() {
    this.b.push(OP.loop, VAL.void);
  }
  ifVoid() {
    this.b.push(OP.if, VAL.void);
  }
  elseOp() {
    this.b.push(OP.else);
  }
  end() {
    this.b.push(OP.end);
  }
  br(depth: number) {
    this.b.push(OP.br, ...uleb(depth));
  }
  brIf(depth: number) {
    this.b.push(OP.br_if, ...uleb(depth));
  }
  loadU8(offset = 0) {
    this.b.push(OP.i32_load8_u, 0, ...uleb(offset));
  }
  loadF32(offset = 0) {
    this.b.push(OP.f32_load, 2, ...uleb(offset));
  }
  storeI32(offset = 0) {
    this.b.push(OP.i32_store, 2, ...uleb(offset));
  }
  storeU8(offset = 0) {
    this.b.push(OP.i32_store8, 0, ...uleb(offset));
  }
  storeF32(offset = 0) {
    this.b.push(OP.f32_store, 2, ...uleb(offset));
  }
}

/**
 * Function 0: quatToMat4(px, py, pz, qx, qy, qz, qw, scale, outPtr)
 * Writes a column-major 4x4 rigid transform matrix (16 f32s = 64 bytes) at outPtr.
 */
function buildQuatToMat4Body(): number[] {
  // Params: 0:px, 1:py, 2:pz, 3:qx, 4:qy, 5:qz, 6:qw, 7:s, 8:outPtr
  // Locals (f32): 9:x2, 10:y2, 11:z2, 12:xx, 13:xy, 14:xz, 15:yy, 16:yz, 17:zz, 18:wx, 19:wy, 20:wz
  const e = new CodeEmitter();
  const P = { px: 0, py: 1, pz: 2, qx: 3, qy: 4, qz: 5, qw: 6, s: 7, out: 8 };
  const L = { x2: 9, y2: 10, z2: 11, xx: 12, xy: 13, xz: 14, yy: 15, yz: 16, zz: 17, wx: 18, wy: 19, wz: 20 };

  const mul2 = (src: number, dst: number) => {
    e.get(src);
    e.get(src);
    e.op(OP.f32_add);
    e.set(dst);
  };
  mul2(P.qx, L.x2);
  mul2(P.qy, L.y2);
  mul2(P.qz, L.z2);

  const mulSet = (a: number, b: number, dst: number) => {
    e.get(a);
    e.get(b);
    e.op(OP.f32_mul);
    e.set(dst);
  };
  mulSet(P.qx, L.x2, L.xx);
  mulSet(P.qx, L.y2, L.xy);
  mulSet(P.qx, L.z2, L.xz);
  mulSet(P.qy, L.y2, L.yy);
  mulSet(P.qy, L.z2, L.yz);
  mulSet(P.qz, L.z2, L.zz);
  mulSet(P.qw, L.x2, L.wx);
  mulSet(P.qw, L.y2, L.wy);
  mulSet(P.qw, L.z2, L.wz);

  const store = (slot: number, emitVal: () => void) => {
    e.get(P.out);
    emitVal();
    e.storeF32(slot * 4);
  };

  // Col 0: (1 - (yy + zz)) * s, (xy + wz) * s, (xz - wy) * s, 0
  store(0, () => {
    e.f32(1);
    e.get(L.yy);
    e.get(L.zz);
    e.op(OP.f32_add);
    e.op(OP.f32_sub);
    e.get(P.s);
    e.op(OP.f32_mul);
  });
  store(1, () => {
    e.get(L.xy);
    e.get(L.wz);
    e.op(OP.f32_add);
    e.get(P.s);
    e.op(OP.f32_mul);
  });
  store(2, () => {
    e.get(L.xz);
    e.get(L.wy);
    e.op(OP.f32_sub);
    e.get(P.s);
    e.op(OP.f32_mul);
  });
  store(3, () => e.f32(0));

  // Col 1: (xy - wz) * s, (1 - (xx + zz)) * s, (yz + wx) * s, 0
  store(4, () => {
    e.get(L.xy);
    e.get(L.wz);
    e.op(OP.f32_sub);
    e.get(P.s);
    e.op(OP.f32_mul);
  });
  store(5, () => {
    e.f32(1);
    e.get(L.xx);
    e.get(L.zz);
    e.op(OP.f32_add);
    e.op(OP.f32_sub);
    e.get(P.s);
    e.op(OP.f32_mul);
  });
  store(6, () => {
    e.get(L.yz);
    e.get(L.wx);
    e.op(OP.f32_add);
    e.get(P.s);
    e.op(OP.f32_mul);
  });
  store(7, () => e.f32(0));

  // Col 2: (xz + wy) * s, (yz - wx) * s, (1 - (xx + yy)) * s, 0
  store(8, () => {
    e.get(L.xz);
    e.get(L.wy);
    e.op(OP.f32_add);
    e.get(P.s);
    e.op(OP.f32_mul);
  });
  store(9, () => {
    e.get(L.yz);
    e.get(L.wx);
    e.op(OP.f32_sub);
    e.get(P.s);
    e.op(OP.f32_mul);
  });
  store(10, () => {
    e.f32(1);
    e.get(L.xx);
    e.get(L.yy);
    e.op(OP.f32_add);
    e.op(OP.f32_sub);
    e.get(P.s);
    e.op(OP.f32_mul);
  });
  store(11, () => e.f32(0));

  // Col 3: px, py, pz, 1
  store(12, () => e.get(P.px));
  store(13, () => e.get(P.py));
  store(14, () => e.get(P.pz));
  store(15, () => e.f32(1));

  return fnBody([[12, VAL.f32]], e.b);
}

/**
 * Function 1: findBestFace(faceCount, normalsPtr, qx, qy, qz, qw, apexUp) -> i32
 * Rotates each face normal by quat and returns the index with max Y (or min Y if apexUp != 0).
 * Notice: rotated Y component of v=(nx, ny, nz) under unit quaternion q=(x, y, z, w) is:
 *   row1 = (2*(xy + wz), 1 - 2*(xx + zz), 2*(yz - wx))
 *   vy = row1.x * nx + row1.y * ny + row1.z * nz
 */
function buildFindBestFaceBody(): number[] {
  // Params: 0:count, 1:ptr, 2:qx, 3:qy, 4:qz, 5:qw, 6:apexUp
  // Locals i32: 7:i, 8:bestIdx, 9:addr
  // Locals f32: 10:r1x, 11:r1y, 12:r1z, 13:bestScore, 14:score
  const e = new CodeEmitter();
  const P = { count: 0, ptr: 1, qx: 2, qy: 3, qz: 4, qw: 5, apexUp: 6 };
  const L = { i: 7, bestIdx: 8, addr: 9, r1x: 10, r1y: 11, r1z: 12, bestScore: 13, score: 14 };

  // r1x = 2 * (qx*qy + qw*qz)
  e.f32(2);
  e.get(P.qx);
  e.get(P.qy);
  e.op(OP.f32_mul);
  e.get(P.qw);
  e.get(P.qz);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.op(OP.f32_mul);
  e.set(L.r1x);

  // r1y = 1 - 2 * (qx*qx + qz*qz)
  e.f32(1);
  e.f32(2);
  e.get(P.qx);
  e.get(P.qx);
  e.op(OP.f32_mul);
  e.get(P.qz);
  e.get(P.qz);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.op(OP.f32_mul);
  e.op(OP.f32_sub);
  e.set(L.r1y);

  // r1z = 2 * (qy*qz - qw*qx)
  e.f32(2);
  e.get(P.qy);
  e.get(P.qz);
  e.op(OP.f32_mul);
  e.get(P.qw);
  e.get(P.qx);
  e.op(OP.f32_mul);
  e.op(OP.f32_sub);
  e.op(OP.f32_mul);
  e.set(L.r1z);

  // If apexUp != 0, negate row1 so max score selects the face pointing straight down
  e.get(P.apexUp);
  e.ifVoid();
  e.get(L.r1x);
  e.op(OP.f32_neg);
  e.set(L.r1x);
  e.get(L.r1y);
  e.op(OP.f32_neg);
  e.set(L.r1y);
  e.get(L.r1z);
  e.op(OP.f32_neg);
  e.set(L.r1z);
  e.end();

  e.f32(-1e9);
  e.set(L.bestScore);
  e.i32(0);
  e.set(L.bestIdx);
  e.i32(0);
  e.set(L.i);

  e.block();
  e.loop();
  e.get(L.i);
  e.get(P.count);
  e.op(OP.i32_ge_s);
  e.brIf(1);

  // addr = ptr + i * 12
  e.get(P.ptr);
  e.get(L.i);
  e.i32(12);
  e.op(OP.i32_mul);
  e.op(OP.i32_add);
  e.set(L.addr);

  // score = r1x * n[0] + r1y * n[1] + r1z * n[2]
  e.get(L.r1x);
  e.get(L.addr);
  e.loadF32(0);
  e.op(OP.f32_mul);
  e.get(L.r1y);
  e.get(L.addr);
  e.loadF32(4);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.get(L.r1z);
  e.get(L.addr);
  e.loadF32(8);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.tee(L.score);

  e.get(L.bestScore);
  e.op(OP.f32_gt);
  e.ifVoid();
  e.get(L.score);
  e.set(L.bestScore);
  e.get(L.i);
  e.set(L.bestIdx);
  e.end();

  e.get(L.i);
  e.i32(1);
  e.op(OP.i32_add);
  e.set(L.i);
  e.br(0);
  e.end();
  e.end();

  e.get(L.bestIdx);
  return fnBody(
    [
      [3, VAL.i32],
      [5, VAL.f32],
    ],
    e.b,
  );
}

/**
 * Function 2: bakeVCarveAtlas(width, height, hPtr, iPtr, oPtr, dOutPtr, nOutPtr, normalStrength)
 * Reads RGBA height/ink/ornament buffers in WASM linear memory and outputs:
 *   - nOutPtr: Sobel tangent-space normal map RGBA
 *   - dOutPtr: 4-channel decal map (R=ink, G=cavityAO, B=ornament, A=chiselLip)
 * Uses a fast-path check on neutral uncarved pixels (h == 224) to skip 3x3 Sobel & sqrt.
 */
function buildBakeVCarveAtlasBody(): number[] {
  // Params:
  //   0:width, 1:height, 2:hPtr, 3:iPtr, 4:oPtr, 5:dOutPtr, 6:nOutPtr, 7:normalStrength
  // Locals i32 (18):
  //   8:y, 9:x, 10:ym1, 11:yp1, 12:xm1, 13:xp1, 14:rowOff, 15:rowUp, 16:rowDn,
  //   17:idx4, 18:hC, 19:hT, 20:hB, 21:hL, 22:hR, 23:ink, 24:orn, 25:tmpI
  // Locals f32 (8):
  //   26:gx, 27:gy, 28:nx, 29:ny, 30:invLen, 31:inv255, 32:gradMag, 33:tmpF
  const e = new CodeEmitter();
  const P = { w: 0, h: 1, hPtr: 2, iPtr: 3, oPtr: 4, dOut: 5, nOut: 6, str: 7 };
  const L = {
    y: 8, x: 9, ym1: 10, yp1: 11, xm1: 12, xp1: 13,
    rowOff: 14, rowUp: 15, rowDn: 16, idx4: 17,
    hC: 18, hT: 19, hB: 20, hL: 21, hR: 22, ink: 23, orn: 24, tmpI: 25,
    gx: 26, gy: 27, nx: 28, ny: 29, invLen: 30, inv255: 31, gradMag: 32, tmpF: 33,
  };

  e.f32(1 / 255);
  e.set(L.inv255);

  const loadHByte = (rowLocal: number, colLocal: number) => {
    e.get(P.hPtr);
    e.get(rowLocal);
    e.get(colLocal);
    e.op(OP.i32_add);
    e.i32(2);
    e.op(OP.i32_shl);
    e.op(OP.i32_add);
    e.loadU8(0);
  };

  const clampByte = () => {
    // expects f32 on stack -> leaves clamped [0..255] i32 on stack
    e.f32(0);
    e.op(OP.f32_max);
    e.f32(255);
    e.op(OP.f32_min);
    e.op(OP.f32_nearest);
    e.op(OP.i32_trunc_f32_s);
  };

  // y = 0 .. height - 1
  e.i32(0);
  e.set(L.y);
  e.block();
  e.loop();
  e.get(L.y);
  e.get(P.h);
  e.op(OP.i32_ge_s);
  e.brIf(1);

  // ym1 = y > 0 ? y - 1 : 0
  e.get(L.y);
  e.i32(0);
  e.op(OP.i32_gt_s);
  e.ifVoid();
  e.get(L.y);
  e.i32(1);
  e.op(OP.i32_sub);
  e.set(L.ym1);
  e.elseOp();
  e.i32(0);
  e.set(L.ym1);
  e.end();

  // yp1 = y < h - 1 ? y + 1 : h - 1
  e.get(L.y);
  e.get(P.h);
  e.i32(1);
  e.op(OP.i32_sub);
  e.tee(L.tmpI);
  e.op(OP.i32_lt_s);
  e.ifVoid();
  e.get(L.y);
  e.i32(1);
  e.op(OP.i32_add);
  e.set(L.yp1);
  e.elseOp();
  e.get(L.tmpI);
  e.set(L.yp1);
  e.end();

  // rowOff = y * w, rowUp = ym1 * w, rowDn = yp1 * w
  e.get(L.y);
  e.get(P.w);
  e.op(OP.i32_mul);
  e.set(L.rowOff);

  e.get(L.ym1);
  e.get(P.w);
  e.op(OP.i32_mul);
  e.set(L.rowUp);

  e.get(L.yp1);
  e.get(P.w);
  e.op(OP.i32_mul);
  e.set(L.rowDn);

  // x = 0 .. width - 1
  e.i32(0);
  e.set(L.x);
  e.block();
  e.loop();
  e.get(L.x);
  e.get(P.w);
  e.op(OP.i32_ge_s);
  e.brIf(1);

  // idx4 = (rowOff + x) << 2
  e.get(L.rowOff);
  e.get(L.x);
  e.op(OP.i32_add);
  e.i32(2);
  e.op(OP.i32_shl);
  e.set(L.idx4);

  // xm1 = x > 0 ? x - 1 : 0
  e.get(L.x);
  e.i32(0);
  e.op(OP.i32_gt_s);
  e.ifVoid();
  e.get(L.x);
  e.i32(1);
  e.op(OP.i32_sub);
  e.set(L.xm1);
  e.elseOp();
  e.i32(0);
  e.set(L.xm1);
  e.end();

  // xp1 = x < w - 1 ? x + 1 : w - 1
  e.get(L.x);
  e.get(P.w);
  e.i32(1);
  e.op(OP.i32_sub);
  e.tee(L.tmpI);
  e.op(OP.i32_lt_s);
  e.ifVoid();
  e.get(L.x);
  e.i32(1);
  e.op(OP.i32_add);
  e.set(L.xp1);
  e.elseOp();
  e.get(L.tmpI);
  e.set(L.xp1);
  e.end();

  // Load center + 4-neighbor height, ink, orn
  e.get(P.hPtr);
  e.get(L.idx4);
  e.op(OP.i32_add);
  e.loadU8(0);
  e.set(L.hC);

  loadHByte(L.rowUp, L.x);
  e.set(L.hT);
  loadHByte(L.rowDn, L.x);
  e.set(L.hB);
  loadHByte(L.rowOff, L.xm1);
  e.set(L.hL);
  loadHByte(L.rowOff, L.xp1);
  e.set(L.hR);

  e.get(P.iPtr);
  e.get(L.idx4);
  e.op(OP.i32_add);
  e.loadU8(0);
  e.set(L.ink);

  e.get(P.oPtr);
  e.get(L.idx4);
  e.op(OP.i32_add);
  e.loadU8(0);
  e.set(L.orn);

  // Fast-path check: hC==224 & hT==224 & hB==224 & hL==224 & hR==224 & ink==0 & orn==0
  e.get(L.hC);
  e.i32(224);
  e.op(OP.i32_eq);
  e.get(L.hT);
  e.i32(224);
  e.op(OP.i32_eq);
  e.op(OP.i32_and);
  e.get(L.hB);
  e.i32(224);
  e.op(OP.i32_eq);
  e.op(OP.i32_and);
  e.get(L.hL);
  e.i32(224);
  e.op(OP.i32_eq);
  e.op(OP.i32_and);
  e.get(L.hR);
  e.i32(224);
  e.op(OP.i32_eq);
  e.op(OP.i32_and);
  e.get(L.ink);
  e.i32(0);
  e.op(OP.i32_eq);
  e.op(OP.i32_and);
  e.get(L.orn);
  e.i32(0);
  e.op(OP.i32_eq);
  e.op(OP.i32_and);

  e.ifVoid();
  // Neutral normal = RGBA(128, 128, 255, 255) = 0xffff8080 (little-endian = -32640)
  e.get(P.nOut);
  e.get(L.idx4);
  e.op(OP.i32_add);
  e.i32(-32640); // 0xffff8080 signed i32
  e.storeI32(0);

  // Zero decal RGBA = 0
  e.get(P.dOut);
  e.get(L.idx4);
  e.op(OP.i32_add);
  e.i32(0);
  e.storeI32(0);

  e.elseOp();
  // Full 3x3 Sobel gx = ((hTR + 2*hR + hBR) - (hTL + 2*hL + hBL)) * inv255
  loadHByte(L.rowUp, L.xp1); // hTR
  e.get(L.hR);
  e.i32(1);
  e.op(OP.i32_shl);
  e.op(OP.i32_add);
  loadHByte(L.rowDn, L.xp1); // hBR
  e.op(OP.i32_add);

  loadHByte(L.rowUp, L.xm1); // hTL
  e.get(L.hL);
  e.i32(1);
  e.op(OP.i32_shl);
  e.op(OP.i32_add);
  loadHByte(L.rowDn, L.xm1); // hBL
  e.op(OP.i32_add);

  e.op(OP.i32_sub);
  e.op(OP.f32_convert_i32_s);
  e.get(L.inv255);
  e.op(OP.f32_mul);
  e.set(L.gx);

  // Full 3x3 Sobel gy = ((hBL + 2*hB + hBR) - (hTL + 2*hT + hTR)) * inv255
  loadHByte(L.rowDn, L.xm1); // hBL
  e.get(L.hB);
  e.i32(1);
  e.op(OP.i32_shl);
  e.op(OP.i32_add);
  loadHByte(L.rowDn, L.xp1); // hBR
  e.op(OP.i32_add);

  loadHByte(L.rowUp, L.xm1); // hTL
  e.get(L.hT);
  e.i32(1);
  e.op(OP.i32_shl);
  e.op(OP.i32_add);
  loadHByte(L.rowUp, L.xp1); // hTR
  e.op(OP.i32_add);

  e.op(OP.i32_sub);
  e.op(OP.f32_convert_i32_s);
  e.get(L.inv255);
  e.op(OP.f32_mul);
  e.set(L.gy);

  // nx = -gx * str, ny = gy * str
  e.get(L.gx);
  e.op(OP.f32_neg);
  e.get(P.str);
  e.op(OP.f32_mul);
  e.set(L.nx);

  e.get(L.gy);
  e.get(P.str);
  e.op(OP.f32_mul);
  e.set(L.ny);

  // invLen = 1 / sqrt(nx*nx + ny*ny + 1)
  e.f32(1);
  e.get(L.nx);
  e.get(L.nx);
  e.op(OP.f32_mul);
  e.get(L.ny);
  e.get(L.ny);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.f32(1);
  e.op(OP.f32_add);
  e.op(OP.f32_sqrt);
  e.op(OP.f32_div);
  e.set(L.invLen);

  // Store normal RGBA at nOut + idx4
  e.get(P.nOut);
  e.get(L.idx4);
  e.op(OP.i32_add);
  e.set(L.tmpI);

  // R = clamp((nx * invLen * 0.5 + 0.5) * 255)
  e.get(L.tmpI);
  e.get(L.nx);
  e.get(L.invLen);
  e.op(OP.f32_mul);
  e.f32(0.5);
  e.op(OP.f32_mul);
  e.f32(0.5);
  e.op(OP.f32_add);
  e.f32(255);
  e.op(OP.f32_mul);
  clampByte();
  e.storeU8(0);

  // G = clamp((ny * invLen * 0.5 + 0.5) * 255)
  e.get(L.tmpI);
  e.get(L.ny);
  e.get(L.invLen);
  e.op(OP.f32_mul);
  e.f32(0.5);
  e.op(OP.f32_mul);
  e.f32(0.5);
  e.op(OP.f32_add);
  e.f32(255);
  e.op(OP.f32_mul);
  clampByte();
  e.storeU8(1);

  // B = clamp((invLen * 0.5 + 0.5) * 255)
  e.get(L.tmpI);
  e.get(L.invLen);
  e.f32(0.5);
  e.op(OP.f32_mul);
  e.f32(0.5);
  e.op(OP.f32_add);
  e.f32(255);
  e.op(OP.f32_mul);
  clampByte();
  e.storeU8(2);

  // A = 255
  e.get(L.tmpI);
  e.i32(255);
  e.storeU8(3);

  // Store decal RGBA at dOut + idx4
  e.get(P.dOut);
  e.get(L.idx4);
  e.op(OP.i32_add);
  e.set(L.tmpI);

  // R = ink
  e.get(L.tmpI);
  e.get(L.ink);
  e.storeU8(0);

  // G = cavity = clamp(((0.875 - hC * inv255) / 0.78) * 255)
  e.get(L.tmpI);
  e.f32(0.875);
  e.get(L.hC);
  e.op(OP.f32_convert_i32_s);
  e.get(L.inv255);
  e.op(OP.f32_mul);
  e.op(OP.f32_sub);
  e.f32(326.923065); // 255 / 0.78
  e.op(OP.f32_mul);
  clampByte();
  e.storeU8(1);

  // B = orn
  e.get(L.tmpI);
  e.get(L.orn);
  e.storeU8(2);

  // A = lip = clamp(sqrt(gx*gx + gy*gy) * 195 * (1 - ink * inv255))
  e.get(L.gx);
  e.get(L.gx);
  e.op(OP.f32_mul);
  e.get(L.gy);
  e.get(L.gy);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.op(OP.f32_sqrt);
  e.set(L.gradMag);

  e.get(L.tmpI);
  e.get(L.gradMag);
  e.f32(195);
  e.op(OP.f32_mul);
  e.f32(1);
  e.get(L.ink);
  e.op(OP.f32_convert_i32_s);
  e.get(L.inv255);
  e.op(OP.f32_mul);
  e.op(OP.f32_sub);
  e.op(OP.f32_mul);
  clampByte();
  e.storeU8(3);

  e.end(); // end if/else fast-path

  // x++
  e.get(L.x);
  e.i32(1);
  e.op(OP.i32_add);
  e.set(L.x);
  e.br(0);
  e.end(); // loop x
  e.end(); // block x

  // y++
  e.get(L.y);
  e.i32(1);
  e.op(OP.i32_add);
  e.set(L.y);
  e.br(0);
  e.end(); // loop y
  e.end(); // block y

  return fnBody(
    [
      [18, VAL.i32],
      [8, VAL.f32],
    ],
    e.b,
  );
}

/**
 * Function 3: stepSwarmBodies(count, ptr, dt, gravity, bound, restitution, friction) -> i32 (awakeCount)
 * Native WASM rigid-body integrator for thousands of dice packed at 64 bytes (16 f32) per body:
 *   +0: px, +4: py, +8: pz, +12: scale
 *   +16: qx, +20: qy, +24: qz, +28: qw
 *   +32: vx, +36: vy, +40: vz, +44: radius
 *   +48: wx, +52: wy, +56: wz, +60: awake (>0.5 active, <=0.5 sleeping)
 */
function buildStepSwarmBodiesBody(): number[] {
  // Params: 0:count(i32), 1:ptr(i32), 2:dt(f32), 3:gravity(f32), 4:bound(f32), 5:restitution(f32), 6:friction(f32)
  // Locals i32 (3): 7:i, 8:addr, 9:awakeCount
  // Locals f32 (24):
  //   10:px, 11:py, 12:pz, 13:qx, 14:qy, 15:qz, 16:qw,
  //   17:vx, 18:vy, 19:vz, 20:radius, 21:wx, 22:wy, 23:wz,
  //   24:minY, 25:linDrag, 26:angDrag, 27:halfDt,
  //   28:nqx, 29:nqy, 30:nqz, 31:nqw, 32:invQ, 33:negBound
  const e = new CodeEmitter();
  const P = { count: 0, ptr: 1, dt: 2, grav: 3, bound: 4, rest: 5, fric: 6 };
  const L = {
    i: 7, addr: 8, awakeCount: 9,
    px: 10, py: 11, pz: 12, qx: 13, qy: 14, qz: 15, qw: 16,
    vx: 17, vy: 18, vz: 19, rad: 20, wx: 21, wy: 22, wz: 23,
    minY: 24, linDrag: 25, angDrag: 26, halfDt: 27,
    nqx: 28, nqy: 29, nqz: 30, nqw: 31, invQ: 32, negBound: 33,
  };

  // linDrag = max(0.5, 1.0 - 0.35 * dt)
  e.f32(1.0);
  e.f32(0.35);
  e.get(P.dt);
  e.op(OP.f32_mul);
  e.op(OP.f32_sub);
  e.f32(0.5);
  e.op(OP.f32_max);
  e.set(L.linDrag);

  // angDrag = max(0.5, 1.0 - 0.55 * dt)
  e.f32(1.0);
  e.f32(0.55);
  e.get(P.dt);
  e.op(OP.f32_mul);
  e.op(OP.f32_sub);
  e.f32(0.5);
  e.op(OP.f32_max);
  e.set(L.angDrag);

  // halfDt = 0.5 * dt
  e.f32(0.5);
  e.get(P.dt);
  e.op(OP.f32_mul);
  e.set(L.halfDt);

  // negBound = -bound
  e.get(P.bound);
  e.op(OP.f32_neg);
  e.set(L.negBound);

  e.i32(0);
  e.set(L.awakeCount);
  e.i32(0);
  e.set(L.i);

  e.block();
  e.loop();
  e.get(L.i);
  e.get(P.count);
  e.op(OP.i32_ge_s);
  e.brIf(1);

  // addr = ptr + (i << 6)
  e.get(P.ptr);
  e.get(L.i);
  e.i32(6);
  e.op(OP.i32_shl);
  e.op(OP.i32_add);
  e.set(L.addr);

  // If awake > 0.5
  e.get(L.addr);
  e.loadF32(60);
  e.f32(0.5);
  e.op(OP.f32_gt);
  e.ifVoid();

  // Load state
  const ld = (off: number, loc: number) => {
    e.get(L.addr);
    e.loadF32(off);
    e.set(loc);
  };
  const st = (off: number, loc: number) => {
    e.get(L.addr);
    e.get(loc);
    e.storeF32(off);
  };
  ld(0, L.px); ld(4, L.py); ld(8, L.pz);
  ld(16, L.qx); ld(20, L.qy); ld(24, L.qz); ld(28, L.qw);
  ld(32, L.vx); ld(36, L.vy); ld(40, L.vz); ld(44, L.rad);
  ld(48, L.wx); ld(52, L.wy); ld(56, L.wz);

  // vy += gravity * dt
  e.get(L.vy);
  e.get(P.grav);
  e.get(P.dt);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.set(L.vy);

  // Apply damping
  for (const v of [L.vx, L.vy, L.vz]) {
    e.get(v);
    e.get(L.linDrag);
    e.op(OP.f32_mul);
    e.set(v);
  }
  for (const w of [L.wx, L.wy, L.wz]) {
    e.get(w);
    e.get(L.angDrag);
    e.op(OP.f32_mul);
    e.set(w);
  }

  // Integrate position
  const addMulDt = (pos: number, vel: number) => {
    e.get(pos);
    e.get(vel);
    e.get(P.dt);
    e.op(OP.f32_mul);
    e.op(OP.f32_add);
    e.set(pos);
  };
  addMulDt(L.px, L.vx);
  addMulDt(L.py, L.vy);
  addMulDt(L.pz, L.vz);

  // Floor collision: minY = rad * 0.78
  e.get(L.rad);
  e.f32(0.78);
  e.op(OP.f32_mul);
  e.set(L.minY);

  e.get(L.py);
  e.get(L.minY);
  e.op(OP.f32_lt);
  e.ifVoid();
  e.get(L.minY);
  e.set(L.py);

  // if vy < -0.45: vy = -vy * rest, else vy = 0
  e.get(L.vy);
  e.f32(-0.45);
  e.op(OP.f32_lt);
  e.ifVoid();
  e.get(L.vy);
  e.op(OP.f32_neg);
  e.get(P.rest);
  e.op(OP.f32_mul);
  e.set(L.vy);
  e.elseOp();
  e.f32(0.0);
  e.set(L.vy);
  e.end();

  // Floor friction on vx, vz & rolling angular coupling
  e.get(L.vx);
  e.get(P.fric);
  e.op(OP.f32_mul);
  e.set(L.vx);
  e.get(L.vz);
  e.get(P.fric);
  e.op(OP.f32_mul);
  e.set(L.vz);

  // wx = wx * 0.55 + vz * 0.65, wz = wz * 0.55 - vx * 0.65, wy *= 0.88
  e.get(L.wx);
  e.f32(0.55);
  e.op(OP.f32_mul);
  e.get(L.vz);
  e.f32(0.65);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.set(L.wx);

  e.get(L.wz);
  e.f32(0.55);
  e.op(OP.f32_mul);
  e.get(L.vx);
  e.f32(0.65);
  e.op(OP.f32_mul);
  e.op(OP.f32_sub);
  e.set(L.wz);

  e.get(L.wy);
  e.f32(0.88);
  e.op(OP.f32_mul);
  e.set(L.wy);
  e.end(); // end floor

  // Arena X walls
  e.get(L.px);
  e.get(P.bound);
  e.op(OP.f32_gt);
  e.ifVoid();
  e.get(P.bound);
  e.set(L.px);
  e.get(L.vx);
  e.op(OP.f32_neg);
  e.get(P.rest);
  e.op(OP.f32_mul);
  e.set(L.vx);
  e.end();

  e.get(L.px);
  e.get(L.negBound);
  e.op(OP.f32_lt);
  e.ifVoid();
  e.get(L.negBound);
  e.set(L.px);
  e.get(L.vx);
  e.op(OP.f32_neg);
  e.get(P.rest);
  e.op(OP.f32_mul);
  e.set(L.vx);
  e.end();

  // Arena Z walls
  e.get(L.pz);
  e.get(P.bound);
  e.op(OP.f32_gt);
  e.ifVoid();
  e.get(P.bound);
  e.set(L.pz);
  e.get(L.vz);
  e.op(OP.f32_neg);
  e.get(P.rest);
  e.op(OP.f32_mul);
  e.set(L.vz);
  e.end();

  e.get(L.pz);
  e.get(L.negBound);
  e.op(OP.f32_lt);
  e.ifVoid();
  e.get(L.negBound);
  e.set(L.pz);
  e.get(L.vz);
  e.op(OP.f32_neg);
  e.get(P.rest);
  e.op(OP.f32_mul);
  e.set(L.vz);
  e.end();

  // Quaternion derivative: q += 0.5 * dt * (w_quat * q)
  // nqx = qx + halfDt * (wx*qw + wy*qz - wz*qy)
  e.get(L.qx);
  e.get(L.halfDt);
  e.get(L.wx); e.get(L.qw); e.op(OP.f32_mul);
  e.get(L.wy); e.get(L.qz); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.get(L.wz); e.get(L.qy); e.op(OP.f32_mul); e.op(OP.f32_sub);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.set(L.nqx);

  // nqy = qy + halfDt * (wy*qw + wz*qx - wx*qz)
  e.get(L.qy);
  e.get(L.halfDt);
  e.get(L.wy); e.get(L.qw); e.op(OP.f32_mul);
  e.get(L.wz); e.get(L.qx); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.get(L.wx); e.get(L.qz); e.op(OP.f32_mul); e.op(OP.f32_sub);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.set(L.nqy);

  // nqz = qz + halfDt * (wz*qw + wx*qy - wy*qx)
  e.get(L.qz);
  e.get(L.halfDt);
  e.get(L.wz); e.get(L.qw); e.op(OP.f32_mul);
  e.get(L.wx); e.get(L.qy); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.get(L.wy); e.get(L.qx); e.op(OP.f32_mul); e.op(OP.f32_sub);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.set(L.nqz);

  // nqw = qw + halfDt * (-wx*qx - wy*qy - wz*qz)
  e.get(L.qw);
  e.get(L.halfDt);
  e.get(L.wx); e.get(L.qx); e.op(OP.f32_mul);
  e.get(L.wy); e.get(L.qy); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.get(L.wz); e.get(L.qz); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.op(OP.f32_neg);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.set(L.nqw);

  // Normalize quaternion
  e.f32(1.0);
  e.get(L.nqx); e.get(L.nqx); e.op(OP.f32_mul);
  e.get(L.nqy); e.get(L.nqy); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.get(L.nqz); e.get(L.nqz); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.get(L.nqw); e.get(L.nqw); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.f32(1e-8);
  e.op(OP.f32_max);
  e.op(OP.f32_sqrt);
  e.op(OP.f32_div);
  e.set(L.invQ);

  for (const [src, dst] of [[L.nqx, L.qx], [L.nqy, L.qy], [L.nqz, L.qz], [L.nqw, L.qw]]) {
    e.get(src);
    e.get(L.invQ);
    e.op(OP.f32_mul);
    e.set(dst);
  }

  // Sleep check: if py <= minY + 0.03 && (v^2 + 0.25*w^2) < 0.045 -> sleep!
  e.get(L.py);
  e.get(L.minY);
  e.f32(0.03);
  e.op(OP.f32_add);
  e.op(OP.f32_le);
  e.ifVoid();

  e.get(L.vx); e.get(L.vx); e.op(OP.f32_mul);
  e.get(L.vy); e.get(L.vy); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.get(L.vz); e.get(L.vz); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.f32(0.25);
  e.get(L.wx); e.get(L.wx); e.op(OP.f32_mul);
  e.get(L.wy); e.get(L.wy); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.get(L.wz); e.get(L.wz); e.op(OP.f32_mul); e.op(OP.f32_add);
  e.op(OP.f32_mul);
  e.op(OP.f32_add);
  e.f32(0.045);
  e.op(OP.f32_lt);
  e.ifVoid();
  e.f32(0.0); e.set(L.vx);
  e.f32(0.0); e.set(L.vy);
  e.f32(0.0); e.set(L.vz);
  e.f32(0.0); e.set(L.wx);
  e.f32(0.0); e.set(L.wy);
  e.f32(0.0); e.set(L.wz);
  e.get(L.addr);
  e.f32(0.0);
  e.storeF32(60);
  e.elseOp();
  e.get(L.awakeCount);
  e.i32(1);
  e.op(OP.i32_add);
  e.set(L.awakeCount);
  e.end();

  e.elseOp();
  e.get(L.awakeCount);
  e.i32(1);
  e.op(OP.i32_add);
  e.set(L.awakeCount);
  e.end();

  // Store updated state back to WASM linear memory
  st(0, L.px); st(4, L.py); st(8, L.pz);
  st(16, L.qx); st(20, L.qy); st(24, L.qz); st(28, L.qw);
  st(32, L.vx); st(36, L.vy); st(40, L.vz);
  st(48, L.wx); st(52, L.wy); st(56, L.wz);

  e.end(); // end if awake > 0.5

  e.get(L.i);
  e.i32(1);
  e.op(OP.i32_add);
  e.set(L.i);
  e.br(0);
  e.end(); // loop
  e.end(); // block

  e.get(L.awakeCount);
  return fnBody(
    [
      [3, VAL.i32],
      [24, VAL.f32],
    ],
    e.b,
  );
}

/**
 * Emits the compiled WebAssembly 1.0 module binary bytes (`Uint8Array`).
 */
export function buildFoundryWasmBytes(): Uint8Array {
  // Type section:
  //   0: quatToMat4(f32 x8, i32) -> void
  //   1: findBestFace(i32, i32, f32 x4, i32) -> i32
  //   2: bakeVCarveAtlas(i32 x7, f32) -> void
  //   3: stepSwarmBodies(i32, i32, f32 x5) -> i32
  const types = vec([
    fnType([VAL.f32, VAL.f32, VAL.f32, VAL.f32, VAL.f32, VAL.f32, VAL.f32, VAL.f32, VAL.i32], []),
    fnType([VAL.i32, VAL.i32, VAL.f32, VAL.f32, VAL.f32, VAL.f32, VAL.i32], [VAL.i32]),
    fnType([VAL.i32, VAL.i32, VAL.i32, VAL.i32, VAL.i32, VAL.i32, VAL.i32, VAL.f32], []),
    fnType([VAL.i32, VAL.i32, VAL.f32, VAL.f32, VAL.f32, VAL.f32, VAL.f32], [VAL.i32]),
  ]);

  const funcs = vec([[0], [1], [2], [3]]);

  // Linear memory: 192 pages initial (12.58 MB), 256 pages max (16.77 MB)
  const memory = vec([[0x01, ...uleb(192), ...uleb(256)]]);

  const exportsSec = vec([
    [...strBytes('memory'), 0x02, 0],
    [...strBytes('quatToMat4'), 0x00, 0],
    [...strBytes('findBestFace'), 0x00, 1],
    [...strBytes('bakeVCarveAtlas'), 0x00, 2],
    [...strBytes('stepSwarmBodies'), 0x00, 3],
  ]);

  const code = vec([
    buildQuatToMat4Body(),
    buildFindBestFaceBody(),
    buildBakeVCarveAtlasBody(),
    buildStepSwarmBodiesBody(),
  ]);

  const bytes: number[] = [
    0x00, 0x61, 0x73, 0x6d, // "\0asm"
    0x01, 0x00, 0x00, 0x00, // version 1
    ...section(1, types),
    ...section(3, funcs),
    ...section(5, memory),
    ...section(7, exportsSec),
    ...section(10, code),
  ];

  return new Uint8Array(bytes);
}

interface RawFoundryWasmExports {
  memory: WebAssembly.Memory;
  quatToMat4: (
    px: number,
    py: number,
    pz: number,
    qx: number,
    qy: number,
    qz: number,
    qw: number,
    scale: number,
    outPtr: number,
  ) => void;
  findBestFace: (
    faceCount: number,
    normalsPtr: number,
    qx: number,
    qy: number,
    qz: number,
    qw: number,
    apexUp: number,
  ) => number;
  bakeVCarveAtlas: (
    width: number,
    height: number,
    hPtr: number,
    iPtr: number,
    oPtr: number,
    dOutPtr: number,
    nOutPtr: number,
    normalStrength: number,
  ) => void;
  stepSwarmBodies: (
    count: number,
    ptr: number,
    dt: number,
    gravity: number,
    bound: number,
    restitution: number,
    friction: number,
  ) => number;
}

// Memory layout inside linear memory (192 pages = 12,582,912 bytes):
//   0 .. 16383           : Scratch matrices & face-normal scratch buffer
//   65536 .. 10,305,536  : Atlas pixel buffers (up to 800x640x4 = 2,048,000 bytes each)
//   10,485,760 ..        : Swarm physics bodies (up to 16,384 bodies * 64 bytes = 1,048,576 bytes)
const MAT_SCRATCH_PTR = 0; // 64 bytes
const NORMALS_SCRATCH_PTR = 256; // up to 64 faces * 12 bytes = 768 bytes
const ATLAS_BASE_PTR = 65536;
export const SWARM_BODY_FLOATS = 16; // 64 bytes per body
export const SWARM_MAX_CAPACITY = 8192;
const SWARM_BASE_PTR = 10485760;

export interface FoundryWasmKernel {
  readonly memoryBytes: number;
  readonly swarmBodies: Float32Array;
  writeModelMatrix: (
    px: number,
    py: number,
    pz: number,
    qx: number,
    qy: number,
    qz: number,
    qw: number,
    scale: number,
    dest: Float32Array,
    destOffset?: number,
  ) => void;
  findBestFaceIndex: (
    packedNormals: Float32Array,
    faceCount: number,
    qx: number,
    qy: number,
    qz: number,
    qw: number,
    apexUp: boolean,
  ) => number;
  bakeVCarveAtlas: (
    width: number,
    height: number,
    hRgba: Uint8ClampedArray | Uint8Array,
    iRgba: Uint8ClampedArray | Uint8Array,
    oRgba: Uint8ClampedArray | Uint8Array,
    normalStrength?: number,
  ) => { decalRgba: Uint8Array; normalRgba: Uint8Array };
  stepSwarmBodies: (
    count: number,
    dt: number,
    gravity: number,
    bound: number,
    restitution: number,
    friction: number,
  ) => number;
}

let cachedKernelPromise: Promise<FoundryWasmKernel> | null = null;

function isRawFoundryWasmExports(
  exports: WebAssembly.Exports,
): exports is WebAssembly.Exports & RawFoundryWasmExports {
  return (
    exports.memory instanceof WebAssembly.Memory &&
    typeof exports.quatToMat4 === 'function' &&
    typeof exports.findBestFace === 'function' &&
    typeof exports.bakeVCarveAtlas === 'function' &&
    typeof exports.stepSwarmBodies === 'function'
  );
}

export function getFoundryWasmKernel(): Promise<FoundryWasmKernel> {
  if (cachedKernelPromise) return cachedKernelPromise;

  cachedKernelPromise = (async () => {
    const wasmBytes = buildFoundryWasmBytes();
    const wasmBuffer = new ArrayBuffer(wasmBytes.byteLength);
    new Uint8Array(wasmBuffer).set(wasmBytes);
    const mod = await WebAssembly.compile(wasmBuffer);
    const instance = await WebAssembly.instantiate(mod);
    if (!isRawFoundryWasmExports(instance.exports)) {
      throw new Error('ORC Dice Foundry WASM kernel exports failed validation.');
    }
    const exportsObj = instance.exports;
    const mem = exportsObj.memory;

    const u8 = new Uint8Array(mem.buffer);
    const f32 = new Float32Array(mem.buffer);
    const swarmBodies = new Float32Array(
      mem.buffer,
      SWARM_BASE_PTR,
      SWARM_MAX_CAPACITY * SWARM_BODY_FLOATS,
    );

    return {
      memoryBytes: mem.buffer.byteLength,
      swarmBodies,

      writeModelMatrix(px, py, pz, qx, qy, qz, qw, scale, dest, destOffset = 0) {
        exportsObj.quatToMat4(px, py, pz, qx, qy, qz, qw, scale, MAT_SCRATCH_PTR);
        for (let i = 0; i < 16; i++) {
          dest[destOffset + i] = f32[i];
        }
      },

      findBestFaceIndex(packedNormals, faceCount, qx, qy, qz, qw, apexUp) {
        f32.set(packedNormals, NORMALS_SCRATCH_PTR >> 2);
        return exportsObj.findBestFace(
          faceCount,
          NORMALS_SCRATCH_PTR,
          qx,
          qy,
          qz,
          qw,
          apexUp ? 1 : 0,
        );
      },

      bakeVCarveAtlas(width, height, hRgba, iRgba, oRgba, normalStrength = 2.35) {
        const byteLen = width * height * 4;
        const hPtr = ATLAS_BASE_PTR;
        const iPtr = hPtr + byteLen;
        const oPtr = iPtr + byteLen;
        const dOutPtr = oPtr + byteLen;
        const nOutPtr = dOutPtr + byteLen;

        u8.set(hRgba, hPtr);
        u8.set(iRgba, iPtr);
        u8.set(oRgba, oPtr);

        exportsObj.bakeVCarveAtlas(width, height, hPtr, iPtr, oPtr, dOutPtr, nOutPtr, normalStrength);

        return {
          decalRgba: u8.slice(dOutPtr, dOutPtr + byteLen),
          normalRgba: u8.slice(nOutPtr, nOutPtr + byteLen),
        };
      },

      stepSwarmBodies(count, dt, gravity, bound, restitution, friction) {
        const clamped = Math.min(count, SWARM_MAX_CAPACITY);
        return exportsObj.stepSwarmBodies(clamped, SWARM_BASE_PTR, dt, gravity, bound, restitution, friction);
      },
    };
  })();

  return cachedKernelPromise;
}

