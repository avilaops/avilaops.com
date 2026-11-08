import { decorateFlowGrid, type GridMode } from './flow-grid';
import { flowIconMarkup, type FlowIcon } from './flow-icons';
interface Flow {
  topic: string;
  title: string;
  intro: string;
  decision: number | null;
  staticLabel: string;
  staticDescription: string;
  steps: { id: string; label: string; description: string; icon: FlowIcon }[];
  edges: { from: number; to: number; label: string }[];
}
let renderer: Promise<(typeof import('mermaid'))['default']> | undefined;
function loadRenderer() {
  return (renderer ||= import('mermaid').then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      htmlLabels: false,
      layout: 'dagre',
      fontFamily: 'Manrope Variable, sans-serif',
      flowchart: { htmlLabels: false },
      themeVariables: {
        primaryColor: '#fff',
        primaryTextColor: '#123250',
        primaryBorderColor: '#d1deee',
        lineColor: '#8ba2bf',
        fontSize: '15px',
      },
    });
    return mermaid;
  }));
}
let instance = 0;
export function mountBusinessFlows() {
  for (const root of document.querySelectorAll<HTMLElement>(
    '[data-business-flow]:not([data-bf-mounted])',
  )) {
    root.dataset.bfMounted = 'true';
    const flow: Flow = JSON.parse(
      root.querySelector('[data-bf-data]')!.textContent!,
    );
    const graph = root.querySelector<HTMLElement>('[data-bf-graph]')!;
    const fallback = root.querySelector<HTMLElement>('[data-bf-fallback]')!;
    const readable = root.querySelector<HTMLElement>('[data-bf-readable]')!;
    const inspector = root.querySelector<HTMLElement>('[data-bf-controls]')!;
    const canvas = root.querySelector<HTMLElement>('.bf-canvas')!;
    const label = root.querySelector<HTMLElement>('[data-bf-label]')!;
    const description = root.querySelector<HTMLElement>(
      '[data-bf-description]',
    )!;
    const detailIcon = root.querySelector<HTMLElement>(
      '[data-bf-detail-icon]',
    )!;
    const counter = root.querySelector<HTMLElement>('[data-bf-counter]')!;
    const progress = [
      ...root.querySelectorAll<HTMLElement>('[data-bf-progress]'),
    ];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const id = `business-flow-${++instance}`;
    let ticket = 0,
      current = 0,
      visible = false,
      hovered =
        matchMedia('(hover: hover)').matches && canvas.matches(':hover'),
      focused = false,
      held = false;
    let mode: GridMode | undefined,
      baseSvg = '';
    let timer: ReturnType<typeof setTimeout> | undefined;
    function highlight(index: number) {
      current = index;
      root.dataset.bfActive = String(index);
      graph.querySelectorAll<SVGGElement>('[data-bf-card]').forEach((node) => {
        const step = Number(node.dataset.bfCard);
        node.classList.toggle(
          'bf-node-active',
          !motion.matches && step === index,
        );
        node.classList.toggle(
          'bf-node-complete',
          motion.matches || step < index,
        );
      });
      graph.querySelectorAll<SVGGElement>('.bf-route').forEach((route) => {
        const to = Number(route.dataset.bfTo),
          from = Number(route.dataset.bfFrom);
        route.classList.toggle(
          'bf-route-active',
          !motion.matches && (to === index || from === index),
        );
        route.classList.toggle(
          'bf-route-complete',
          motion.matches || to < index,
        );
      });
      progress.forEach((segment, i) => {
        segment.dataset.state =
          motion.matches || i < index
            ? 'complete'
            : i === index
              ? 'active'
              : 'pending';
      });
      label.textContent = motion.matches
        ? flow.staticLabel
        : flow.steps[index].label;
      description.textContent = motion.matches
        ? flow.staticDescription
        : flow.steps[index].description;
      counter.textContent = `${String(motion.matches ? flow.steps.length : index + 1).padStart(2, '0')} / ${String(flow.steps.length).padStart(2, '0')}`;
      detailIcon.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${flowIconMarkup(flow.steps[index].icon)}</svg>`;
    }
    function syncPlayback() {
      const svg = graph.querySelector('svg');
      const paused =
        motion.matches ||
        !visible ||
        hovered ||
        focused ||
        held ||
        document.hidden ||
        !root.isConnected;
      root.classList.toggle('bf-paused', paused);
      root.classList.toggle('bf-static', motion.matches);
      root.classList.toggle('bf-autoplay', !paused);
      if (paused) {
        clearTimeout(timer);
        timer = undefined;
        svg?.pauseAnimations();
        return;
      }
      svg?.unpauseAnimations();
      if (!svg || timer !== undefined) return;
      timer = setTimeout(
        () => {
          timer = undefined;
          highlight((current + 1) % flow.steps.length);
          syncPlayback();
        },
        current === flow.steps.length - 1 ? 2600 : 1700,
      );
    }
    canvas.addEventListener('mouseenter', () => {
      hovered = matchMedia('(hover: hover)').matches;
      syncPlayback();
    });
    canvas.addEventListener('mouseleave', () => {
      hovered = false;
      syncPlayback();
    });
    canvas.addEventListener('focusin', () => {
      focused =
        canvas.matches(':focus-visible') ||
        !!canvas.querySelector(':focus-visible');
      syncPlayback();
    });
    canvas.addEventListener('focusout', () => {
      focused = false;
      syncPlayback();
    });
    canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse') {
        held = true;
        syncPlayback();
      }
    });
    const release = () => {
      if (held) {
        held = false;
        syncPlayback();
      }
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', () => {
      highlight(current);
      syncPlayback();
    });
    async function render() {
      const next: GridMode =
        root.clientWidth < 440
          ? 'mobile'
          : root.clientWidth < 680
            ? 'tablet'
            : 'desktop';
      if (mode === next) return;
      mode = next;
      const version = ++ticket;
      clearTimeout(timer);
      timer = undefined;
      graph.setAttribute('aria-busy', 'true');
      try {
        const mermaid = await loadRenderer();
        await document.fonts.ready;
        if (version !== ticket) return;
        if (!baseSvg) {
          const nodes = flow.steps
            .map((step, i) =>
              i === flow.decision
                ? `${step.id}{"${step.label}"}`
                : `${step.id}["${step.label}"]`,
            )
            .join('\n');
          const edges = flow.edges
            .map(
              (edge) =>
                `${flow.steps[edge.from].id} -->${edge.label ? `|"${edge.label}"|` : ''} ${flow.steps[edge.to].id}`,
            )
            .join('\n');
          baseSvg = (
            await mermaid.render(
              `${id}-${version}`,
              `flowchart LR\naccTitle: ${flow.title}\naccDescr: ${flow.intro}\n${nodes}\n${edges}\nclassDef hub fill:#0054FE,color:#fff,stroke:#0054FE\nclass N2 hub`,
            )
          ).svg;
        }
        if (version !== ticket) return;
        graph.innerHTML = baseSvg;
        const svg = graph.querySelector('svg')!;
        decorateFlowGrid(svg, flow, next);
        // Sample the new SVG timeline before a paused state freezes its particles.
        svg.setCurrentTime(0.001);
        fallback.hidden = true;
        readable.hidden = false;
        inspector.hidden = false;
        root.classList.add('bf-ready');
        highlight(current);
        syncPlayback();
      } catch {
        if (version !== ticket) return;
        mode = undefined;
        graph.replaceChildren();
        fallback.hidden = false;
        readable.hidden = true;
        inspector.hidden = true;
      } finally {
        if (version === ticket) graph.setAttribute('aria-busy', 'false');
      }
    }
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const resize = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => void render(), 160);
    });
    const visibility = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.08 },
    );
    visibility.observe(graph);
    const lazy = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          lazy.disconnect();
          resize.observe(root);
          void render();
        }
      },
      { rootMargin: '200px' },
    );
    lazy.observe(root);
  }
}
