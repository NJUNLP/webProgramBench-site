export function paint(c: CanvasRenderingContext2D) {
  const ink = '#202b3d',
    muted = '#64748a',
    line = '#d4dce6',
    coral = '#bd4a35';
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  function ease(n: number) {
    const x = clamp(n);
    return x * x * (3 - 2 * x);
  }
  function group(fn: () => void, opacity = 1) {
    if (opacity <= 0) return;
    c.save();
    c.globalAlpha *= opacity;
    fn();
    c.restore();
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number | number[],
    fill?: string | null,
    edge?: string,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = 1.4;
      c.stroke();
    }
  }
  function dot(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  }
  function path(d: string, color: string, width = 2, fill?: string) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke(p);
  }
  function text(
    s: string,
    x: number,
    y: number,
    size: number,
    weight = 500,
    color = ink,
    align: CanvasTextAlign = 'left',
  ) {
    c.font = weight + ' ' + size + 'px "Inter Variable", sans-serif';
    c.textAlign = align;
    c.fillStyle = color;
    c.fillText(s, x, y);
  }
  function panel(x: number, y: number, w: number, h: number, r: number) {
    group(() => {
      c.shadowColor = '#283f631c';
      c.shadowOffsetY = 10;
      c.shadowBlur = 26;
      box(x, y, w, h, r, 'white');
    });
    box(x, y, w, h, r, 'white', line);
  }

  return { c, ink, muted, line, coral, clamp, ease, group, box, dot, path, text, panel };
}
export type Paint = ReturnType<typeof paint>;
