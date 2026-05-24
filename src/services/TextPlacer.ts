interface Point {
  x: number;
  y: number;
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class TextPlacer {
  /**
   * Fits text inside a polygon or ellipse mask.
   * For now, we implement a basic "inscribed rectangle" approach for ellipses.
   */
  static getOptimalBounds(mask: Point[] | Rect, type: 'ellipse' | 'rect' | 'polygon' = 'rect'): Rect {
    if (type === 'rect') return mask as Rect;

    if (type === 'ellipse') {
      const r = mask as Rect;
      // For an ellipse with width W and height H, the largest inscribed rectangle
      // has width W/sqrt(2) and height H/sqrt(2).
      const factor = 1 / Math.sqrt(2);
      const w = r.width * factor;
      const h = r.height * factor;
      return {
        x: r.x + (r.width - w) / 2,
        y: r.y + (r.height - h) / 2,
        width: w,
        height: h
      };
    }

    // For polygons, we could use a more complex "largest empty rectangle" algorithm.
    // Default to bounding box for now but with padding.
    const r = mask as Rect;
    return {
      x: r.x + r.width * 0.1,
      y: r.y + r.height * 0.1,
      width: r.width * 0.8,
      height: r.height * 0.8
    };
  }

  /**
   * Wraps text to fit a specific width.
   */
  static wrapText(text: string, maxWidth: number, fontSize: number): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      // Rough estimation of text width
      const width = (currentLine.length + word.length + 1) * (fontSize * 0.6);
      if (width < maxWidth) {
        currentLine += " " + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);
    return lines;
  }
}
