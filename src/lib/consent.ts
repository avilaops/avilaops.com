export interface ConsentChoice {
  analytics: boolean;
  marketing: boolean;
}

interface MeasurementOptions {
  enabled: boolean;
  push: (event: Record<string, unknown>) => void;
  start: () => void;
  clear: (choice: ConsentChoice) => void;
}

/** A CMP fornece a escolha. O GTM aplica os estados pelas APIs nativas. */
export function createConsentController(options: MeasurementOptions) {
  let previous: ConsentChoice | undefined;
  let started = false;
  return {
    apply(value: Partial<ConsentChoice>) {
      if (!options.enabled) return;
      const choice = {
        analytics: value.analytics === true,
        marketing: value.marketing === true,
      };
      if (previous?.analytics === choice.analytics && previous.marketing === choice.marketing) return;
      previous = choice;
      options.push({
        event: 'avila_consent_update',
        avila_consent_analytics: choice.analytics,
        avila_consent_marketing: choice.marketing,
      });
      if (!choice.analytics || !choice.marketing) options.clear(choice);
      if (choice.analytics && !started) {
        started = true;
        options.start();
      }
    },
  };
}
