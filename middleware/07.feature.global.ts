// definePageMeta({ feature: 'tests' }) → with the flag off, redirect to the context home
// (first path segment, e.g. /backoffice) or to meta.featureRedirect. Runs after
// 04.app-status, which loads /status into the store.
import { isFeatureOn } from '../utils/feature-flags'

export default defineNuxtRouteMiddleware((to) => {
  const name = to.meta.feature as string | undefined
  if (!name) return

  if (isFeatureOn(useFeatureFlags().value, name)) return

  const home = (to.meta.featureRedirect as string | undefined) || `/${to.path.split('/')[1] ?? ''}`
  return navigateTo(home, { replace: true })
})
