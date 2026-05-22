<template>
  <i :class="iconClass" :style="iconStyle" aria-hidden="true"></i>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name:   { type: String, required: true },
  filled: { type: Boolean, default: false },
  size:   { type: [String, Number], default: null },
  color:  { type: String, default: null },
})

const iconClass = computed(() => {
  const suffix = props.filled && !props.name.endsWith('-fill') ? '-fill' : ''
  return ['bi', `bi-${props.name}${suffix}`]
})

const iconStyle = computed(() => ({
  ...(props.size ? { fontSize: typeof props.size === 'number' ? `${props.size}px` : props.size } : {}),
  ...(props.color ? { color: props.color } : {}),
}))
</script>
