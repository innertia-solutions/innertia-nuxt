// Feature flags coming from /status → features.flags (innertia-laravel Innertia\Features).

export type FeatureFlags = Record<string, boolean> | null | undefined

export function isFeatureOn(flags: FeatureFlags, name: string): boolean {
  return flags?.[name] === true
}

/** Drops navigation items whose `feature` flag is off; items without `feature` stay. */
export function filterByFeature<T extends { feature?: string }>(items: T[], flags: FeatureFlags): T[] {
  return items.filter((item) => !item.feature || isFeatureOn(flags, item.feature))
}
