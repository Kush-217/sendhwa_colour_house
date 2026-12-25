/**
 * Pure JavaScript ISO/IEC 18004 QR Code Generator (SVG output)
 * Supports Byte Mode (UTF-8), Versions 1-10, Error Correction Level M.
 * Zero external dependencies — works offline and on file://.
 */
(function (global) {
  'use strict';

  // GF(256) with primitive polynomial 0x11D
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const factor = res[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return res.slice(data.length);
  }

  // ISO/IEC 18004 EC Level M table for versions 1-10
  // [totalDataBytes, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
  const VERSION_M = {
    1: [16, 10, 1, 16, 0, 0],
    2: [28, 16, 1, 28, 0, 0],
    3: [44, 26, 1, 44, 0, 0],
    4: [64, 18, 2, 32, 0, 0],
    5: [86, 24, 2, 43, 0, 0],
    6: [108, 16, 4, 27, 0, 0],
    7: [124, 18, 4, 31, 0, 0],
    8: [154, 22, 2, 38, 2, 39],
    9: [182, 22, 3, 36, 2, 37],
    10: [216, 26, 4, 43, 1, 44],
  };

  const ALIGN_POS = {
    1: [],
    2: [6, 18],
    3: [6, 22],
    4: [6, 26],
    5: [6, 30],
    6: [6, 34],
    7: [6, 22, 38],
    8: [6, 24, 42],
    9: [6, 26, 46],
    10: [6, 28, 50],
  };

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c >= 0xd800 && c < 0xdc00 && i + 1 < str.length) {
        const c2 = str.charCodeAt(++i);
        const cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
        out.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      } else {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return out;
  }

  function pickVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const cap = VERSION_M[v][0];
      const lenBits = v <= 9 ? 8 : 16;
      const totalBits = 4 + lenBits + byteLen * 8;
      if (totalBits <= cap * 8) return v;
    }
    throw new Error('QR payload exceeds version 10 capacity.');
  }

  function buildCodewords(bytes, version) {
    const [totalData, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] = VERSION_M[version];
    const bits = [];
    const pushBits = (val, count) => {
      for (let i = count - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    // Byte mode indicator (0100) + char count
    pushBits(0b0100, 4);
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);

    // Terminator (up to 4 zero bits)
    const maxBits = totalData * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);

    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);

    // Convert to bytes
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }

    // Pad alternating 0xEC, 0x11
    let padToggle = true;
    while (data.length < totalData) {
      data.push(padToggle ? 0xec : 0x11);
      padToggle = !padToggle;
    }

    // Split into blocks & compute Reed-Solomon EC
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < g1Blocks; i++) {
      const slice = new Uint8Array(data.slice(offset, offset + g1Data));
      offset += g1Data;
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, ecPerBlock));
    }
    for (let i = 0; i < g2Blocks; i++) {
      const slice = new Uint8Array(data.slice(offset, offset + g2Data));
      offset += g2Data;
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, ecPerBlock));
    }

    // Interleave data codewords
    const finalBytes = [];
    const maxDataLen = Math.max(g1Data, g2Data);
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) {
        if (i < blk.length) finalBytes.push(blk[i]);
      }
    }
    // Interleave EC codewords
    for (let i = 0; i < ecPerBlock; i++) {
      for (const blk of ecBlocks) {
        finalBytes.push(blk[i]);
      }
    }
    return finalBytes;
  }

  function bchFormatInfo(ecBits, mask) {
    const data = (ecBits << 3) | mask;
    let d = data << 10;
    const gen = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((d >> i) & 1) d ^= gen << (i - 10);
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function bchVersionInfo(version) {
    let d = version << 12;
    const gen = 0x1f25;
    for (let i = 17; i >= 12; i--) {
      if ((d >> i) & 1) d ^= gen << (i - 12);
    }
    return (version << 12) | d;
  }

  function maskCondition(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function createEmptyMatrix(version) {
    const size = 17 + version * 4;
    const modules = Array.from({ length: size }, () => new Uint8Array(size));
    const reserved = Array.from({ length: size }, () => new Uint8Array(size));

    const setMod = (r, c, val, isRes = true) => {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      modules[r][c] = val ? 1 : 0;
      if (isRes) reserved[r][c] = 1;
    };

    const placeFinder = (tr, tc) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = tr + r;
          const cc = tc + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setMod(rr, cc, inOuter && (onBorder || inCenter), true);
        }
      }
    };

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Alignment patterns
    const coords = ALIGN_POS[version];
    for (let i = 0; i < coords.length; i++) {
      for (let j = 0; j < coords.length; j++) {
        const cr = coords[i];
        const cc = coords[j];
        if (reserved[cr][cc]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setMod(cr + dr, cc + dc, dark, true);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!reserved[6][i]) setMod(6, i, i % 2 === 0, true);
      if (!reserved[i][6]) setMod(i, 6, i % 2 === 0, true);
    }

    // Dark module
    setMod(size - 8, 8, 1, true);

    // Reserve format info cells
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        reserved[8][i] = 1;
        reserved[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][size - 1 - i] = 1;
    }
    for (let i = 0; i < 7; i++) {
      reserved[size - 1 - i][8] = 1;
    }

    // Reserve & place version info for V7+
    if (version >= 7) {
      const vInfo = bchVersionInfo(version);
      for (let i = 0; i < 18; i++) {
        const bit = (vInfo >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setMod(r, c, bit, true);
        setMod(c, r, bit, true);
      }
    }

    return { size, modules, reserved };
  }

  function applyFormatInfo(modules, size, mask) {
    // EC Level M => 00
    const bits = bchFormatInfo(0b00, mask);
    // Top-left horizontal & vertical
    for (let i = 0; i <= 5; i++) modules[8][i] = (bits >> (14 - i)) & 1;
    modules[8][7] = (bits >> 8) & 1;
    modules[8][8] = (bits >> 7) & 1;
    modules[7][8] = (bits >> 6) & 1;
    for (let i = 0; i <= 5; i++) modules[5 - i][8] = (bits >> (5 - i)) & 1;

    // Top-right horizontal (bits 7..0) & bottom-left vertical (bits 14..8)
    for (let i = 0; i < 8; i++) {
      modules[8][size - 8 + i] = (bits >> (7 - i)) & 1;
    }
    for (let i = 0; i < 7; i++) {
      modules[size - 1 - i][8] = (bits >> (14 - i)) & 1;
    }
  }

  function penaltyScore(modules, size) {
    let score = 0;

    // Rule 1: 5+ consecutive same-color modules in rows/cols
    for (let r = 0; r < size; r++) {
      let runLen = 1;
      for (let c = 1; c < size; c++) {
        if (modules[r][c] === modules[r][c - 1]) {
          runLen++;
        } else {
          if (runLen >= 5) score += runLen - 2;
          runLen = 1;
        }
      }
      if (runLen >= 5) score += runLen - 2;
    }
    for (let c = 0; c < size; c++) {
      let runLen = 1;
      for (let r = 1; r < size; r++) {
        if (modules[r][c] === modules[r - 1][c]) {
          runLen++;
        } else {
          if (runLen >= 5) score += runLen - 2;
          runLen = 1;
        }
      }
      if (runLen >= 5) score += runLen - 2;
    }

    // Rule 2: 2x2 blocks of same color
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // Rule 3: Finder-like pattern 10111010000 or 00001011101
    const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c <= size - 11; c++) {
        let m1 = true, m2 = true, m3 = true, m4 = true;
        for (let k = 0; k < 11; k++) {
          if (modules[r][c + k] !== p1[k]) m1 = false;
          if (modules[r][c + k] !== p2[k]) m2 = false;
          if (modules[c + k][r] !== p1[k]) m3 = false;
          if (modules[c + k][r] !== p2[k]) m4 = false;
        }
        if (m1 || m2) score += 40;
        if (m3 || m4) score += 40;
      }
    }

    // Rule 4: Balance of dark modules
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) dark += modules[r][c];
    }
    const percent = (dark * 100) / (size * size);
    const k = Math.floor(Math.abs(percent - 50) / 5);
    score += k * 10;

    return score;
  }

  function generateMatrix(text) {
    const bytes = utf8Bytes(String(text));
    const version = pickVersion(bytes.length);
    const codewords = buildCodewords(bytes, version);
    const { size, modules: base, reserved } = createEmptyMatrix(version);

    // Place data bits in zig-zag order
    const dataBits = [];
    for (const cw of codewords) {
      for (let i = 7; i >= 0; i--) dataBits.push((cw >> i) & 1);
    }

    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!reserved[r][c]) {
            base[r][c] = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }

    // Evaluate all 8 mask patterns
    let bestMask = 0;
    let bestScore = Infinity;
    let bestModules = null;

    for (let mask = 0; mask < 8; mask++) {
      const m = base.map((row) => new Uint8Array(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!reserved[r][c] && maskCondition(mask, r, c)) {
            m[r][c] ^= 1;
          }
        }
      }
      applyFormatInfo(m, size, mask);
      const s = penaltyScore(m, size);
      if (s < bestScore) {
        bestScore = s;
        bestMask = mask;
        bestModules = m;
      }
    }

    return { version, size, mask: bestMask, modules: bestModules };
  }

  function toSVG(text, opts = {}) {
    const fg = opts.fg || '#141413';
    const bg = opts.bg || '#FFFFFF';
    const margin = opts.margin != null ? opts.margin : 3;
    const sizePx = opts.size || 220;
    const { size, modules } = generateMatrix(text);
    const total = size + margin * 2;

    const rects = [];
    for (let r = 0; r < size; r++) {
      let runStart = -1;
      for (let c = 0; c <= size; c++) {
        const isDark = c < size && modules[r][c] === 1;
        if (isDark && runStart === -1) {
          runStart = c;
        } else if (!isDark && runStart !== -1) {
          rects.push(`<rect x="${runStart + margin}" y="${r + margin}" width="${c - runStart}" height="1"/>`);
          runStart = -1;
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges" role="img" aria-label="Payment QR Code">` +
      `<rect width="${total}" height="${total}" fill="${bg}"/>` +
      `<g fill="${fg}">${rects.join('')}</g>` +
      `</svg>`;
  }

  global.LuxuryQR = { generateMatrix, toSVG, bchFormatInfo, bchVersionInfo };
})(typeof window !== 'undefined' ? window : globalThis);
