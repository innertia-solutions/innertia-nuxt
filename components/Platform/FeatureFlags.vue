<script setup>
// Consola /platform: interruptores de feature flags (Innertia\Features, guardados en BD).
// El producto monta \Innertia\Features\Routes::platformSettings('') en su grupo owner.
// GET {endpoint} → { data: [{ name, label, description, default, scope, enabled }] }
// PUT {endpoint}/{name} { enabled }
const props = defineProps({
  endpoint: { type: String, default: 'platform/features' },
})

const api = useApi()
const toast = useToast()

const flags = ref([])
const loading = ref(true)
const loadError = ref('')
const saving = ref(null)

function errorText(e) {
  return e?.data?.message || e?.message || 'No se pudo completar la operación.'
}

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await api.get(props.endpoint)
    if (!res) throw new Error('Tu sesión expiró.')
    flags.value = res.data ?? []
  } catch (e) {
    loadError.value = errorText(e)
  } finally {
    loading.value = false
  }
}

// Recarga /status para que el resto de la app vea el cambio sin recargar la página.
async function refreshStatus() {
  if (!useInnertiaMode().isApp()) return
  try {
    const status = await api.get('status')
    if (status) useAppStore().setStatus(status)
  } catch {
    // El cambio ya se guardó; el resto de la app lo verá al recargar.
  }
}

// Optimista: se refleja al instante y se revierte si el servidor falla.
async function toggle(flag) {
  if (saving.value) return
  const previous = flags.value
  const next = !flag.enabled
  flags.value = flags.value.map((f) => (f.name === flag.name ? { ...f, enabled: next } : f))
  saving.value = flag.name
  try {
    const res = await api.put(`${props.endpoint}/${flag.name}`, { enabled: next })
    if (!res) throw new Error('Tu sesión expiró.')
    flags.value = res.data ?? flags.value
    await refreshStatus()
    toast.success(`${flag.label}: ${next ? 'activado' : 'desactivado'}.`)
  } catch (e) {
    flags.value = previous
    toast.error(errorText(e))
  } finally {
    saving.value = null
  }
}

onMounted(load)
</script>

<template>
  <div class="rounded-card border border-card-line bg-card">
    <div class="border-b border-card-line px-5 py-4">
      <h3 class="text-sm font-semibold text-foreground">Funcionalidades</h3>
      <p class="mt-0.5 text-xs text-muted-foreground">Activa o desactiva módulos para todos los usuarios.</p>
    </div>

    <div v-if="loading" class="px-5 py-6 text-sm text-muted-foreground">Cargando…</div>

    <div v-else-if="loadError" class="flex items-center justify-between gap-3 px-5 py-6" role="alert">
      <p class="text-sm text-red-600">{{ loadError }}</p>
      <App.Button text="Reintentar" size="sm" @click="load" />
    </div>

    <p v-else-if="!flags.length" class="px-5 py-6 text-sm text-muted-foreground">Este producto no declara funcionalidades.</p>

    <div v-else class="divide-y divide-card-line">
      <div v-for="flag in flags" :key="flag.name" class="flex items-start justify-between gap-6 px-5 py-4">
        <div class="space-y-1">
          <p class="text-sm font-medium text-foreground">{{ flag.label }}</p>
          <p v-if="flag.description" class="text-sm text-muted-foreground">{{ flag.description }}</p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="!!flag.enabled"
          :disabled="saving !== null"
          class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-hidden focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
          :class="flag.enabled ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'"
          @click="toggle(flag)"
        >
          <span class="sr-only">{{ flag.label }}</span>
          <span
            class="inline-block size-5 rounded-full bg-white shadow transition-transform"
            :class="flag.enabled ? 'translate-x-5' : 'translate-x-0.5'"
          />
        </button>
      </div>
    </div>
  </div>
</template>
