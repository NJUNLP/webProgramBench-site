import type { Example } from './cases';
import { paint } from './paint';
import { windows } from './windows';

export function scene(canvas: HTMLCanvasElement, slugs: string[], validated: number) {
  const p = paint(canvas.getContext('2d')!);
  const { c, muted, line, ease, group, box, dot, path, text, panel } = p;
  const draw = windows(p);
  const tiles = slugs.map((slug) => {
    const img = new Image();
    img.src = import.meta.env.BASE_URL + '/sites/' + slug + '.jpg';
    return img;
  });
  const layers = [
    ['Interface', 'Browser UI', '#266bb1', '#e7f2ff', 'M-13-10H13V10H-13ZM-13-3H13M-8-6.5h1M-3-6.5h1'],
    ['Service', 'HTTP request', '#b36b22', '#fff1db', 'M-13-5H12L6-11M13 5H-12L-6 11'],
    [
      'Persistence',
      'Database row',
      '#18796e',
      '#ddf3ed',
      'M-11-8a11 4 0 1 0 22 0a11 4 0 1 0-22 0V8a11 4 0 0 0 22 0V-8M-11 0a11 4 0 0 0 22 0',
    ],
  ] as const;
  function checks(t: number, example: Example) {
    layers.forEach(([name, detail, color, light, icon], i) => {
      const counts = example.scores[i];
      const x = 120 + 200 * i;
      const start = 4.05 + i * 0.84;
      const progress = ease((t - start) / 0.68);
      const score = ease((t - start - 0.58) / 0.86);
      const complete = counts.passed === counts.total;
      const resultColor = complete ? '#097461' : '#b74730';
      const dx = x - 320;
      const wire =
        'M320 284V296Q320 305 ' +
        (320 + dx * 0.06) +
        ' 305H' +
        (x - dx * 0.06) +
        'Q' +
        x +
        ' 305 ' +
        x +
        ' 315V331';
      path(wire, '#a899c7', 1.8);
      if (progress > 0)
        group(() => {
          const length = Math.abs(dx) + 46;
          c.setLineDash([progress * length, 500]);
          path(wire, color, 2.5);
        });
      group(() => {
        c.translate(x, 0);
        panel(-91, 331, 182, 117, 13);
        box(-76, 347, 36, 36, 9, light);
        group(() => {
          c.translate(-58, 365);
          c.scale(0.86, 0.86);
          path(icon, color, 2.6);
        });
        text(name, -31, 371, 17, 660);
        group(() => text(detail, 0, 418, 16, 500, muted, 'center'), 1 - ease(score * 3));
        group(
          () => {
            box(-73, 398, 146, 8, 4, '#ecf0f6');
            box(-73, 398, Math.max(1, (146 * score * counts.passed) / counts.total), 8, 4, color);
          },
          Math.sin(score * Math.PI),
        );
        group(
          () => {
            dot(-46, 414, 12, resultColor);
            path(complete ? 'M-52 414l4 4 8-9' : 'M-50 410l8 8m0-8-8 8', 'white', 2.5);
            text(counts.passed + ' / ' + counts.total, 12, 422, 22, 700, resultColor, 'center');
          },
          ease((score - 0.65) / 0.35),
        );
      });
    });
  }

  function browser(t: number, example: Example) {
    panel(77, 33, 486, 250, 16);
    box(78, 34, 484, 39, [15, 15, 0, 0], '#f5f7fa');
    ['#f08775', '#efc36d', '#76bc9e'].forEach((color, i) => dot(97 + i * 15, 54, 4.6, color));
    text(example.source, 145, 59, 13, 550, muted);
    const titleStart = 145 + c.measureText(example.source).width + 16;
    c.font = '710 17px "Inter Variable", sans-serif';
    text(example.name, Math.max(titleStart, 320 - c.measureText(example.name).width / 2), 60, 17, 710);
    text(example.id, 546, 59, 13, 550, muted, 'right');
    path('M78 73H562', line, 1.3);
    c.translate(78, 73);
    box(0, 0, 484, 209, [0, 0, 15, 15]);
    c.clip();
    draw[example.slug](t);
  }

  // Both directions share the same camera. At full zoom-out every site
  // occupies the same cell, regardless of which window comes next.
  function mosaic(zoom: number, focus: number, t: number) {
    tiles.forEach((photo, i) => {
      const x = ((i % 5) - (focus % 5)) * 120,
        y = (Math.floor(i / 5) - Math.floor(focus / 5)) * 49;
      group(
        () => {
          box(x - 56, y - 21, 112, 42, 5, 'white');
          if (photo.naturalWidth) {
            group(() => {
              c.clip();
              c.drawImage(photo, x - 56, y - 21, 112, 42);
            });
          } else text(slugs[i], x, y + 4, 11, 550, muted, 'center');
          box(x - 56, y - 21, 112, 42, 5, null, '#d0d7e0');
        },
        i === focus ? ease((zoom - 0.8) / 0.18) : ease((zoom - 0.19) / 0.48),
      );
    });
    const highlight = t < 0 ? ease((t + enter) / hold) : ease((duration - enter - t) / hold);
    group(() => box(-58, -23, 116, 46, 7, null, '#2368a2'), highlight * ease((zoom - 0.78) / 0.15));
    group(
      () => {
        const x = -((focus % 5) - 2) * 120,
          y = 42 - (88 + Math.floor(focus / 5) * 49);
        text(tiles.length + ' websites', x - 294, y, 26, 720);
        text(validated.toLocaleString('en-US') + ' validated tests', x + 295, y, 19, 550, muted, 'right');
      },
      ease((zoom - 0.86) / 0.14),
    );
  }
  const grid = new Path2D();
  for (let x = 0; x < 640; x += 19)
    for (let y = 0; y < 480; y += 19) {
      grid.moveTo(x + 1, y);
      grid.arc(x, y, 1, 0, 2 * Math.PI);
    }
  return (example: Example, seconds: number) => {
    const { focus } = example;
    const t = seconds - enter;
    const zoom = ease((t - inspect) / travel) + 1 - ease((t + travel) / travel);
    c.setTransform(canvas.width / 640, 0, 0, canvas.height / 480, 0, 0);
    c.clearRect(0, 0, 640, 480);
    c.fillStyle = '#74489c30';
    c.fill(grid);
    const scale = Math.pow(112 / 486, zoom);
    c.translate(320 + ((focus % 5) - 2) * 120 * zoom, 158 + (88 + Math.floor(focus / 5) * 49 - 158) * zoom);
    c.scale(scale, scale);
    if (zoom > 0)
      group(() => {
        c.scale(486 / 112, 486 / 112);
        mosaic(zoom, focus, t);
      });
    group(
      () => {
        c.translate(-320, -158);
        const collapse = ease(zoom / 0.21);
        group(() => {
          c.translate(0, -100 * collapse);
          checks(t, example);
        }, 1 - collapse);
        if (zoom > 0.19) {
          const crop = 34 * ease((zoom - 0.19) / 0.6);
          box(77, 33 + crop, 486, 250 - 2 * crop, 16);
          c.clip();
        }
        browser(Math.max(0, t), example);
      },
      1 - ease((zoom - 0.8) / 0.18),
    );
  };
}

// Times in seconds. Switch examples halfway through the overview.
const hold = 0.75,
  travel = 1.8,
  inspect = 8.7;
export const enter = hold + travel;
export const duration = 2 * enter + inspect;
