import { ref } from 'vue'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE_MB = 5

export function useImageUpload() {
  const file = ref(null)
  const previewUrl = ref('')
  const error = ref('')

  function revokePreview() {
    if (previewUrl.value) {
      URL.revokeObjectURL(previewUrl.value)
      previewUrl.value = ''
    }
  }

  function selectFile(picked) {
    revokePreview()
    error.value = ''

    if (!picked) return

    if (!ACCEPTED_TYPES.includes(picked.type)) {
      error.value = 'Formato inválido. Use JPEG, PNG ou WebP.'
      return
    }

    if (picked.size > MAX_SIZE_MB * 1024 * 1024) {
      error.value = `Arquivo muito grande. Máximo ${MAX_SIZE_MB} MB.`
      return
    }

    file.value = picked
    previewUrl.value = URL.createObjectURL(picked)
  }

  function onFileSelect(event) {
    selectFile(event.target.files?.[0] ?? null)
  }

  function onDrop(event) {
    event.preventDefault()
    selectFile(event.dataTransfer?.files?.[0] ?? null)
  }

  function clear() {
    revokePreview()
    file.value = null
    error.value = ''
  }

  return { file, previewUrl, error, onFileSelect, onDrop, clear }
}
