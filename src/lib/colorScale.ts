const palette = ['#f3eff9', '#d8c8eb', '#b291d1', '#9174bc', '#6b4fa3'];
export const gradient = 'linear-gradient(to right,' + palette.join(',') + ')';

export function shade(share: number) {
  const level = share * (palette.length - 1);
  const i = Math.min(Math.floor(level), palette.length - 2);
  return `color-mix(in srgb, ${palette[i]}, ${palette[i + 1]} ${(level - i) * 100}%)`;
}
