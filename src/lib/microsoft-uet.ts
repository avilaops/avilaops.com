export const MICROSOFT_UET_ID = '343286282';

interface UetOptions {
  enabled: boolean;
  push: (...args: unknown[]) => void;
  load: () => void;
}

/** Basic consent mode: do not download Microsoft's tag before marketing consent. */
export function createMicrosoftUet(options: UetOptions) {
  let started = false;
  let previous: boolean | undefined;
  if (options.enabled) options.push('consent', 'default', { ad_storage: 'denied' });
  return {
    apply(marketing: boolean) {
      if (!options.enabled || previous === marketing) return;
      previous = marketing;
      options.push('consent', 'update', { ad_storage: marketing ? 'granted' : 'denied' });
      if (marketing && !started) {
        started = true;
        options.load();
      }
    },
  };
}
