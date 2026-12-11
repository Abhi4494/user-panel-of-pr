/**
 * Downloads a rendered Recharts chart as SVG or PNG (the "Download SVG / PNG" items of the .NET ApexCharts menu).
 * The chart is drawn with CSS variables and classes, which a standalone file cannot resolve, so every element's computed
 * colours / fonts are copied onto the copy before it is saved.
 */
const STYLE_PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-opacity', 'fill-opacity', 'opacity', 'font-size', 'font-family', 'font-weight', 'visibility', 'display'];

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The chart's main <svg> inside `container`, copied with inline styles, plus its size. */
function standaloneSvg(container: HTMLElement): { markup: string; width: number; height: number } | null {
  const svg = container.querySelector<SVGSVGElement>('svg.recharts-surface');
  if (!svg) return null;
  const { width, height } = svg.getBoundingClientRect();
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const originals = [svg, ...Array.from(svg.querySelectorAll('*'))];
  const copies = [copy, ...Array.from(copy.querySelectorAll('*'))];
  originals.forEach((el, i) => {
    const target = copies[i] as SVGElement | undefined;
    if (!target) return;
    const computed = getComputedStyle(el);
    target.setAttribute('style', STYLE_PROPS.map((p) => `${p}:${computed.getPropertyValue(p)}`).join(';'));
  });
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(Math.round(width)));
  copy.setAttribute('height', String(Math.round(height)));
  // White background so the file is readable outside the page (dark mode included).
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('width', '100%');
  bg.setAttribute('height', '100%');
  bg.setAttribute('fill', '#ffffff');
  copy.insertBefore(bg, copy.firstChild);
  return { markup: new XMLSerializer().serializeToString(copy), width, height };
}

export function downloadChartSvg(container: HTMLElement, filename: string): boolean {
  const svg = standaloneSvg(container);
  if (!svg) return false;
  save(new Blob([svg.markup], { type: 'image/svg+xml;charset=utf-8' }), filename);
  return true;
}

export async function downloadChartPng(container: HTMLElement, filename: string): Promise<boolean> {
  const svg = standaloneSvg(container);
  if (!svg) return false;
  const scale = 2; // sharper image
  const image = new Image();
  const url = URL.createObjectURL(new Blob([svg.markup], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Could not draw the chart'));
      image.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(svg.width * scale);
    canvas.height = Math.round(svg.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return false;
    save(blob, filename);
    return true;
  } finally {
    URL.revokeObjectURL(url);
  }
}
