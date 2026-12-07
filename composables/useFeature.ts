// useFeature('tests') → computed<boolean>. Reads /status features.flags: useAppStore in
// app mode, the tenant config elsewhere. A missing flag is off.
import { computed } from 'vue'
import { isFeatureOn, type FeatureFlags } from '../utils/feature-flags'
// isFeatureOn / filterByFeature are auto-imported from utils/ (Nuxt scans layer utils/).

export function useFeatureFlags() {
  return computed<Record<string, boolean>>(() => {
    const features = useInnertiaMode().isApp()
      ? (useAppStore().features as any)
      : (useTenantStore().config?.features as any)
    return (features?.flags as FeatureFlags) ?? {}
  })
}

export function useFeature(name: string) {
  const flags = useFeatureFlags()
  return computed(() => isFeatureOn(flags.value, name))
}
