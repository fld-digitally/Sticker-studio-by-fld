/**
 * Meijster's 2D Euclidean Distance Transform & Morphological Offset
 * Fast O(W * H) linear time exact distance field computation
 */

export interface DistanceFieldResult {
  dist: Float32Array;
  width: number;
  height: number;
  mask: Uint8Array;
}

/**
 * Computes the Euclidean distance from every pixel to the nearest foreground pixel (alpha > threshold).
 * Returns a Float32Array of distances in pixels.
 */
export function computeDistanceField(
  imageData: ImageData,
  alphaThreshold: number = 20,
  fillHoles: boolean = false
): DistanceFieldResult {
  const { width, height, data } = imageData;
  const n = width * height;
  const mask = new Uint8Array(n);

  // 1. Binary foreground mask from alpha channel
  for (let i = 0; i < n; i++) {
    mask[i] = data[i * 4 + 3] >= alphaThreshold ? 1 : 0;
  }

  // 2. Hole filling (if requested)
  if (fillHoles) {
    fillInteriorHoles(mask, width, height);
  }

  // Meijster's separable distance transform
  // First pass: 1D transform along columns
  const INF = 1e9;
  const g = new Float32Array(n);

  for (let x = 0; x < width; x++) {
    let d = INF;
    // Top-to-bottom
    for (let y = 0; y < height; y++) {
      const idx = y * width + x;
      if (mask[idx] === 1) {
        d = 0;
      } else {
        d = d === INF ? INF : d + 1;
      }
      g[idx] = d === INF ? INF : d * d;
    }
    // Bottom-to-top
    d = INF;
    for (let y = height - 1; y >= 0; y--) {
      const idx = y * width + x;
      if (mask[idx] === 1) {
        d = 0;
      } else {
        d = d === INF ? INF : d + 1;
      }
      const d2 = d === INF ? INF : d * d;
      if (d2 < g[idx]) {
        g[idx] = d2;
      }
    }
  }

  // Second pass: 1D parabolic envelope along rows
  const dist = new Float32Array(n);
  const s = new Int32Array(width);
  const t = new Int32Array(width);

  const f = (x: number, i: number, yIdx: number) => {
    const val = g[yIdx + i];
    return val === INF ? INF : (x - i) * (x - i) + val;
  };

  const sep = (i: number, u: number, yIdx: number) => {
    const gi = g[yIdx + i];
    const gu = g[yIdx + u];
    return Math.floor((u * u - i * i + gu - gi) / (2 * (u - i)));
  };

  for (let y = 0; y < height; y++) {
    const yIdx = y * width;
    let q = 0;
    s[0] = 0;
    t[0] = 0;

    for (let u = 1; u < width; u++) {
      while (q >= 0 && f(t[q], s[q], yIdx) > f(t[q], u, yIdx)) {
        q--;
      }
      if (q < 0) {
        q = 0;
        s[0] = u;
        t[0] = 0;
      } else {
        const w = 1 + sep(s[q], u, yIdx);
        if (w < width) {
          q++;
          s[q] = u;
          t[q] = w;
        }
      }
    }

    for (let u = width - 1; u >= 0; u--) {
      const d2 = f(u, s[q], yIdx);
      dist[yIdx + u] = d2 === INF ? INF : Math.sqrt(d2);
      if (u === t[q] && q > 0) {
        q--;
      }
    }
  }

  return { dist, width, height, mask };
}

/**
 * Flood fill from image perimeter to identify all pixels reachable from outside.
 * Any non-foreground pixel not reached is an interior hole, and is filled with 1.
 */
function fillInteriorHoles(mask: Uint8Array, width: Uint8Array['length'], height: number) {
  const n = width * height;
  const visited = new Uint8Array(n);
  const queueX = new Int32Array(n);
  const queueY = new Int32Array(n);
  let head = 0;
  let tail = 0;

  // Add all boundary pixels that are background to the flood queue
  for (let x = 0; x < width; x++) {
    // Top row
    if (mask[x] === 0 && !visited[x]) {
      visited[x] = 1;
      queueX[tail] = x;
      queueY[tail] = 0;
      tail++;
    }
    // Bottom row
    const bottomIdx = (height - 1) * width + x;
    if (mask[bottomIdx] === 0 && !visited[bottomIdx]) {
      visited[bottomIdx] = 1;
      queueX[tail] = x;
      queueY[tail] = height - 1;
      tail++;
    }
  }

  for (let y = 0; y < height; y++) {
    // Left column
    const leftIdx = y * width;
    if (mask[leftIdx] === 0 && !visited[leftIdx]) {
      visited[leftIdx] = 1;
      queueX[tail] = 0;
      queueY[tail] = y;
      tail++;
    }
    // Right column
    const rightIdx = y * width + (width - 1);
    if (mask[rightIdx] === 0 && !visited[rightIdx]) {
      visited[rightIdx] = 1;
      queueX[tail] = width - 1;
      queueY[tail] = y;
      tail++;
    }
  }

  // BFS flood fill 4-way
  const dx = [1, -1, 0, 0];
  const dy = [0, 0, 1, -1];

  while (head < tail) {
    const cx = queueX[head];
    const cy = queueY[head];
    head++;

    for (let i = 0; i < 4; i++) {
      const nx = cx + dx[i];
      const ny = cy + dy[i];

      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nIdx = ny * width + nx;
        if (mask[nIdx] === 0 && visited[nIdx] === 0) {
          visited[nIdx] = 1;
          queueX[tail] = nx;
          queueY[tail] = ny;
          tail++;
        }
      }
    }
  }

  // Any background pixel that wasn't reached from the perimeter is an interior hole!
  for (let i = 0; i < n; i++) {
    if (mask[i] === 0 && visited[i] === 0) {
      mask[i] = 1;
    }
  }
}

/**
 * Parse hex color to RGB tuple
 */
export function hexToRgb(hex: string): [number, number, number] {
  let c = hex.replace('#', '').trim();
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  const num = parseInt(c, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}
