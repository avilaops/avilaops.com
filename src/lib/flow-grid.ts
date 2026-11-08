import { flowIconMarkup, type FlowIcon } from './flow-icons';
export type GridMode = 'mobile' | 'tablet' | 'desktop';
interface GridFlow {
  topic: string;
  decision: number | null;
  steps: { id: string; label: string; icon: FlowIcon }[];
  edges: { from: number; to: number; label: string }[];
}
const NS = 'http://www.w3.org/2000/svg';
function element<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  text?: string,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key, value]) =>
    node.setAttribute(key, String(value)),
  );
  if (text !== undefined) node.textContent = text;
  return node;
}
export function decorateFlowGrid(
  svg: SVGSVGElement,
  flow: GridFlow,
  mode: GridMode,
) {
  const branch = flow.decision !== null;
  const mobile = mode === 'mobile';
  const width = mobile ? 360 : mode === 'tablet' ? 504 : 736;
  const cardWidth = mobile ? (branch ? 146 : 286) : 192;
  const cardHeight = mobile ? (branch ? 92 : 78) : 116;
  const centers = mobile
    ? branch
      ? [
          [180, 66],
          [180, 190],
          [94, 314],
          [266, 314],
          [180, 438],
        ]
      : [
          [180, 62],
          [180, 166],
          [180, 270],
          [180, 374],
          [180, 478],
        ]
    : mode === 'tablet'
      ? [
          [126, 86],
          [378, 86],
          [378, 258],
          [126, 258],
          [252, 430],
        ]
      : branch
        ? [
            [126, 92],
            [368, 92],
            [610, 92],
            [368, 280],
            [610, 280],
          ]
        : [
            [126, 92],
            [368, 92],
            [610, 92],
            [488, 280],
            [246, 280],
          ];
  const height = mobile ? (branch ? 510 : 540) : mode === 'tablet' ? 512 : 370;
  const nodes = svg.querySelector<SVGGElement>('.nodes')!;
  const edges = svg.querySelector<SVGGElement>('.edgePaths')!;
  if (!nodes || !edges) throw new Error('Unexpected Mermaid SVG structure');
  const defs = element('defs');
  svg
    .querySelectorAll(
      'marker, linearGradient, radialGradient, filter, clipPath',
    )
    .forEach((definition) => defs.append(definition));
  svg.append(defs);
  const layer = element('g', { class: 'bf-grid-layer' });
  layer.append(edges, nodes);
  svg.querySelectorAll(':scope > g').forEach((group) => group.remove());
  svg.append(layer);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  svg.style.removeProperty('max-width');
  svg.dataset.gridMode = mode;
  nodes.removeAttribute('transform');
  edges.removeAttribute('transform');
  flow.steps.forEach((step, i) => {
    const node = [...nodes.querySelectorAll<SVGGElement>('.node')].find(
      (node) => node.id.includes(`flowchart-${step.id}-`),
    );
    if (!node) throw new Error('Missing Mermaid node ' + step.id);
    const [x, y] = centers[i];
    node.setAttribute('transform', `translate(${x},${y})`);
    node.dataset.bfCard = String(i);
    node.classList.remove('hub');
    node.classList.toggle('bf-card-hub', i === 2);
    node.replaceChildren();
    const left = -cardWidth / 2,
      top = -cardHeight / 2;
    node.append(
      element('rect', {
        class: 'bf-node-halo',
        x: left - 5,
        y: top - 5,
        width: cardWidth + 10,
        height: cardHeight + 10,
        rx: 20,
      }),
    );
    node.append(
      element('rect', {
        class: 'bf-card',
        x: left,
        y: top,
        width: cardWidth,
        height: cardHeight,
        rx: 15,
      }),
    );
    const compact = mobile && !branch;
    const iconSize = compact ? 40 : 36;
    const ix = left + 16,
      iy = compact ? -20 : top + 13;
    node.append(
      element('rect', {
        class: 'bf-icon-tile',
        x: ix,
        y: iy,
        width: iconSize,
        height: iconSize,
        rx: 11,
      }),
    );
    const icon = element('svg', {
      x: ix + 8,
      y: iy + 8,
      width: iconSize - 16,
      height: iconSize - 16,
      viewBox: '0 0 24 24',
      class: 'bf-card-icon',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.6,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    });
    icon.innerHTML = flowIconMarkup(step.icon);
    node.append(icon);
    const label = element(
      'text',
      {
        class: 'bf-card-label',
        x: compact ? left + 72 : left + 16,
        y: compact ? 5 : top + cardHeight - 20,
      },
      step.label,
    );
    const available = compact ? cardWidth - 102 : cardWidth - 32;
    node.append(label);
    const measured = label.getComputedTextLength();
    if (measured > available)
      label.style.setProperty(
        'font-size',
        `${Math.max(10.5, (14 * available) / measured)}px`,
        'important',
      );
    node.append(
      element(
        'text',
        {
          class: 'bf-card-order',
          x: left + cardWidth - 17,
          y: top + 24,
          'text-anchor': 'end',
        },
        String(i + 1).padStart(2, '0'),
      ),
    );
  });
  const originalPaths = [
    ...edges.querySelectorAll<SVGPathElement>('path.flowchart-link'),
  ];
  flow.edges.forEach((edge, i) => {
    const path = originalPaths[i];
    if (!path) throw new Error('Missing Mermaid edge');
    const [sx, sy] = centers[edge.from],
      [tx, ty] = centers[edge.to];
    let d: string, lx: number, ly: number;
    if (sy === ty) {
      const sign = Math.sign(tx - sx);
      const start = sx + sign * (cardWidth / 2 + 2),
        end = tx - sign * (cardWidth / 2 + 10);
      d = `M ${start} ${sy} L ${end} ${ty}`;
      lx = (start + end) / 2;
      ly = sy - 12;
    } else {
      const start = sy + cardHeight / 2 + 2,
        end = ty - cardHeight / 2 - 10,
        mid = (start + end) / 2;
      d = `M ${sx} ${start} C ${sx} ${mid} ${tx} ${mid} ${tx} ${end}`;
      lx = (sx + tx) / 2;
      ly = mid + 3;
    }
    path.setAttribute('d', d);
    path.removeAttribute('transform');
    const route = element('g', {
      class: 'bf-route',
      'data-bf-from': edge.from,
      'data-bf-to': edge.to,
    });
    route.append(path);
    const particle = element('circle', {
      class: 'bf-particle',
      r: 2.8,
      'aria-hidden': 'true',
    });
    particle.append(
      element('animateMotion', {
        path: d,
        dur: '1.7s',
        repeatCount: 'indefinite',
        begin: `${i * 0.18}s`,
      }),
    );
    route.append(particle);
    if (edge.label) {
      route.append(
        element('rect', {
          class: 'bf-route-label-bg',
          x: lx - 25,
          y: ly - 13,
          width: 50,
          height: 19,
          rx: 6,
        }),
      );
      route.append(
        element(
          'text',
          { class: 'bf-route-label', x: lx, y: ly, 'text-anchor': 'middle' },
          edge.label,
        ),
      );
    }
    edges.append(route);
  });
}
