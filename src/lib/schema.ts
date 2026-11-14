interface SchemaSite {
  origin: string;
  organizationImage: string;
}

/** Normalize migrated site entities without changing other organizations or source data. */
export function normalizeSiteSchema(value: unknown, site: SchemaSite): unknown {
  const origin = new URL(site.origin).origin;
  const organization = `${origin}/#organizacao`;
  const previousOrganization = `${origin}/#organization`;
  const previousLogos = new Set([
    `${origin}/logo.png`,
    `${origin}/avila-ops-logo.webp`,
  ]);

  function normalize(input: unknown): unknown {
    if (input === previousOrganization) return organization;
    if (Array.isArray(input)) return input.map(normalize);
    if (!input || typeof input !== 'object') return input;
    const result: Record<string, unknown> = Object.fromEntries(
      Object.entries(input).map(([key, item]) => [key, normalize(item)]),
    );

    // Migrated service descriptions used the business type even though they
    // describe a service supplied by an organization, not a separate address.
    if (
      result['@type'] === 'ProfessionalService' &&
      !result.address &&
      ('provider' in result || 'serviceType' in result)
    ) result['@type'] = 'Service';

    const ownOrganization = result['@type'] === 'Organization' && (
      result['@id'] === organization || (
        !result['@id'] && [origin, `${origin}/`].includes(String(result.url))
      )
    );
    if (ownOrganization) {
      result['@id'] = organization;
      if (!result.image) result.image = site.organizationImage;
      if (previousLogos.has(String(result.logo))) result.logo = site.organizationImage;
    }
    return result;
  }

  return normalize(value);
}
