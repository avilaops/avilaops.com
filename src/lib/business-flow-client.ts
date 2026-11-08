interface Step {
  id: string;
  label: string;
  description: string;
}
interface Flow {
  topic: string;
  title: string;
  intro: string;
  steps: Step[];
  decision: number | null;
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
      flowchart: {
        htmlLabels: false,
        curve: 'basis',
        nodeSpacing: 30,
        rankSpacing: 45,
        padding: 20,
      },
      themeVariables: {
        primaryColor: '#ffffff',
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
    const controls = root.querySelector<HTMLElement>('[data-bf-controls]')!;
    const choices = [
      ...root.querySelectorAll<HTMLButtonElement>('[data-bf-step]'),
    ];
    const label = root.querySelector<HTMLElement>('[data-bf-label]')!;
    const description = root.querySelector<HTMLElement>(
      '[data-bf-description]',
    )!;
    const play = root.querySelector<HTMLButtonElement>('[data-bf-play]')!;
    const playLabel = root.querySelector<HTMLElement>('[data-bf-play-label]')!;
    const status = root.querySelector<HTMLElement>('[data-bf-status]')!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const id = `business-flow-${++instance}`;
    let ticket = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let current = 0;
    let running = false;
    let direction = '';
    const cache = new Map<string, string>();
    function stop() {
      clearTimeout(timer);
      running = false;
      play.removeAttribute('aria-disabled');
      root.classList.remove('bf-running');
    }
    function highlight(index: number) {
      current = index;
      choices.forEach((button, i) =>
        button.setAttribute('aria-pressed', String(i === index)),
      );
      for (const node of graph.querySelectorAll<SVGGElement>('.node')) {
        node.classList.toggle(
          'bf-node-active',
          node.id.includes(`flowchart-${flow.steps[index].id}-`),
        );
      }
      label.textContent = flow.steps[index].label;
      description.textContent = flow.steps[index].description;
    }
    choices.forEach((button, i) =>
      button.addEventListener('click', () => {
        stop();
        status.textContent = '';
        highlight(i);
      }),
    );
    function complete() {
      stop();
      highlight(flow.steps.length - 1);
      status.textContent = status.dataset.complete!;
      playLabel.textContent = play.dataset.again!;
    }
    play.addEventListener('click', () => {
      if (running) return;
      stop();
      status.textContent = '';
      if (motion.matches) {
        complete();
        return;
      }
      running = true;
      root.classList.add('bf-running');
      play.setAttribute('aria-disabled', 'true');
      let index = 0;
      const advance = () => {
        highlight(index++);
        timer = setTimeout(index < flow.steps.length ? advance : complete, 650);
      };
      advance();
    });
    motion.addEventListener('change', () => {
      if (running) complete();
    });
    async function render() {
      const nextDirection = root.clientWidth < 680 ? 'TD' : 'LR';
      if (direction === nextDirection) return;
      direction = nextDirection;
      const version = ++ticket;
      stop();
      graph.setAttribute('aria-busy', 'true');
      try {
        const mermaid = await loadRenderer();
        await document.fonts.ready;
        if (version !== ticket) return;
        let svg = cache.get(nextDirection);
        if (!svg) {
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
          const source = `flowchart ${nextDirection}\naccTitle: ${flow.title}\naccDescr: ${flow.intro}\n${nodes}\n${edges}\nclassDef hub fill:#0054FE,color:#ffffff,stroke:#0054FE,stroke-width:2px\nclass N2 hub`;
          svg = (await mermaid.render(`${id}-${version}`, source)).svg;
          cache.set(nextDirection, svg);
        }
        if (version !== ticket) return;
        graph.innerHTML = svg;
        fallback.hidden = true;
        controls.hidden = false;
        root.classList.add('bf-ready');
        highlight(current);
      } catch {
        if (version !== ticket) return;
        direction = '';
        graph.replaceChildren();
        fallback.hidden = false;
        controls.hidden = true;
      } finally {
        if (version === ticket) graph.setAttribute('aria-busy', 'false');
      }
    }
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const resize = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => void render(), 160);
    });
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          resize.observe(root);
          void render();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(root);
  }
}
