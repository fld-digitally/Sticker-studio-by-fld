/**
 * Smart Background Remover & Cutout Utilities for Stickers
 * Features: Perimeter flood-fill (preserves white details inside subject),
 * interactive Magic Wand, color keying, and alpha edge smoothing.
 */

export interface ColorRGB {
  r: number;
  g: number;
  b: number;
}

/**
 * Samples perimeter pixels to guess the most dominant background color
 */
export function detectBackgroundColor(imageData: ImageData): ColorRGB {
  const { width, height, data } = imageData;
  const samplePoints: [number, number][] = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [Math.floor(width / 2), 0],
    [Math.floor(width / 2), height - 1],
    [0, Math.floor(height / 2)],
    [width - 1, Math.floor(height / 2)],
  ];

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let count = 0;

  for (const [x, y] of samplePoints) {
    const idx = (y * width + x) * 4;
    sumR += data[idx];
    sumG += data[idx + 1];
    sumB += data[idx + 2];
    count++;
  }

  return {
    r: Math.round(sumR / count),
    g: Math.round(sumG / count),
    b: Math.round(sumB / count),
  };
}

/**
 * Calculates Euclidean color distance (0 to 441)
 */
function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Removes background using perimeter flood-fill.
 * This is crucial for stickers: white backgrounds outside are removed,
 * while white teeth, eyes, or apparel INSIDE the character remain untouched!
 */
export function removeBackgroundPerimeter(
  imageData: ImageData,
  targetColor?: ColorRGB,
  tolerance: number = 35,
  feather: number = 1
): ImageData {
  const { width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(imageData.data), width, height);
  const data = output.data;
  const n = width * height;

  const bg = targetColor || detectBackgroundColor(imageData);
  const maxDist = (tolerance / 100) * 441.67; // max distance sqrt(255^2*3)

  const visited = new Uint8Array(n);
  const queueX = new Int32Array(n);
  const queueY = new Int32Array(n);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;

    const pIdx = idx * 4;
    const r = data[pIdx];
    const g = data[pIdx + 1];
    const b = data[pIdx + 2];
    const a = data[pIdx + 3];

    // Already transparent or matches background color
    if (a < 20 || colorDistance(r, g, b, bg.r, bg.g, bg.b) <= maxDist) {
      queueX[tail] = x;
      queueY[tail] = y;
      tail++;
    }
  };

  // Seed with all perimeter pixels
  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  // 4-way flood fill
  const dx = [1, -1, 0, 0];
  const dy = [0, 0, 1, -1];

  while (head < tail) {
    const cx = queueX[head];
    const cy = queueY[head];
    head++;

    const cIdx = (cy * width + cx) * 4;
    // Clear pixel alpha
    data[cIdx + 3] = 0;

    for (let i = 0; i < 4; i++) {
      const nx = cx + dx[i];
      const ny = cy + dy[i];

      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nIdx = ny * width + nx;
        if (!visited[nIdx]) {
          visited[nIdx] = 1;
          const npIdx = nIdx * 4;
          const nr = data[npIdx];
          const ng = data[npIdx + 1];
          const nb = data[npIdx + 2];
          const na = data[npIdx + 3];

          if (na < 20 || colorDistance(nr, ng, nb, bg.r, bg.g, bg.b) <= maxDist) {
            queueX[tail] = nx;
            queueY[tail] = ny;
            tail++;
          }
        }
      }
    }
  }

  // Optional feathering
  if (feather > 0) {
    smoothAlphaEdges(output, feather);
  }

  return output;
}

/**
 * Interactive Magic Wand tool:
 * Erases contiguous region of similar color starting from (clickX, clickY)
 */
export function magicWandErase(
  imageData: ImageData,
  clickX: number,
  clickY: number,
  tolerance: number = 30
): ImageData {
  const { width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(imageData.data), width, height);
  const data = output.data;

  if (clickX < 0 || clickX >= width || clickY < 0 || clickY >= height) return output;

  const targetIdx = (clickY * width + clickX) * 4;
  const targetR = data[targetIdx];
  const targetG = data[targetIdx + 1];
  const targetB = data[targetIdx + 2];
  const targetA = data[targetIdx + 3];

  if (targetA === 0) return output; // already transparent

  const maxDist = (tolerance / 100) * 441.67;
  const n = width * height;
  const visited = new Uint8Array(n);
  const queueX = new Int32Array(n);
  const queueY = new Int32Array(n);
  let head = 0;
  let tail = 0;

  queueX[tail] = clickX;
  queueY[tail] = clickY;
  tail++;
  visited[clickY * width + clickX] = 1;

  const dx = [1, -1, 0, 0];
  const dy = [0, 0, 1, -1];

  while (head < tail) {
    const cx = queueX[head];
    const cy = queueY[head];
    head++;

    const cIdx = (cy * width + cx) * 4;
    data[cIdx + 3] = 0; // Make transparent

    for (let i = 0; i < 4; i++) {
      const nx = cx + dx[i];
      const ny = cy + dy[i];

      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nIdx = ny * width + nx;
        if (!visited[nIdx]) {
          visited[nIdx] = 1;
          const npIdx = nIdx * 4;
          const nr = data[npIdx];
          const ng = data[npIdx + 1];
          const nb = data[npIdx + 2];
          const na = data[npIdx + 3];

          if (na > 0 && colorDistance(nr, ng, nb, targetR, targetG, targetB) <= maxDist) {
            queueX[tail] = nx;
            queueY[tail] = ny;
            tail++;
          }
        }
      }
    }
  }

  return output;
}

/**
 * Smooths and anti-aliases the alpha channel transition
 */
function smoothAlphaEdges(imageData: ImageData, radius: number = 1) {
  const { width, height, data } = imageData;
  const copyAlpha = new Uint8ClampedArray(width * height);

  for (let i = 0; i < width * height; i++) {
    copyAlpha[i] = data[i * 4 + 3];
  }

  const r = Math.min(3, Math.max(1, radius));

  for (let y = r; y < height - r; y++) {
    for (let x = r; x < width - r; x++) {
      const idx = y * width + x;
      const currentA = copyAlpha[idx];

      // Only soften pixels near the boundary (0 < a < 255 or next to 0)
      if (currentA > 0 && currentA < 255) {
        let sum = 0;
        let count = 0;

        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            sum += copyAlpha[(y + dy) * width + (x + dx)];
            count++;
          }
        }
        data[idx * 4 + 3] = Math.round(sum / count);
      }
    }
  }
}
