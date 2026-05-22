<template>
  <form class="comment-form" @submit.prevent="submit">
    <input
      v-model="text"
      class="comment-form__input"
      type="text"
      placeholder="Adicionar comentário…"
      maxlength="500"
    />
    <button
      class="comment-form__btn"
      type="submit"
      :disabled="!text.trim()"
    >
      Publicar
    </button>
  </form>
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['submitted'])
const text = ref('')

function submit() {
  const body = text.value.trim()
  if (!body) return
  emit('submitted', body)
  text.value = ''
}
</script>

<style scoped>
.comment-form {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}
.comment-form__input {
  flex: 1;
  padding: 9px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: 20px;
  font-size: 13px;
  font-family: inherit;
  background: var(--color-surface);
  color: var(--color-text);
  outline: none;
  transition: border-color var(--transition-fast);
}
.comment-form__input:focus { border-color: var(--color-accent); }
.comment-form__input:disabled { opacity: 0.55; cursor: not-allowed; }
.comment-form__btn {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-accent);
  background: none;
  border: none;
  cursor: pointer;
  white-space: nowrap;
  padding: 4px 0;
  transition: opacity var(--transition-fast);
}
.comment-form__btn:disabled { opacity: 0.4; cursor: not-allowed; }
.comment-form__btn:hover:not(:disabled) { opacity: 0.7; }
</style>
