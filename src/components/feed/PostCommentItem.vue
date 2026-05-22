<template>
  <div class="comment-item">
    <AppAvatar :src="comment.user?.avatar_url" :name="comment.user?.name" size="sm" />
    <div class="comment-item__body">
      <p class="comment-item__text">
        <RouterLink :to="authorLink" class="comment-item__author">
          {{ comment.user?.username }}
        </RouterLink>
        {{ comment.body }}
      </p>
      <div class="comment-item__meta">
        <span class="comment-item__time">{{ relativeTime }}</span>
        <button
          v-if="isOwn"
          class="comment-item__delete"
          @click="$emit('delete', comment.id)"
        >
          Excluir
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { formatRelativeTime } from '@/utils/date.js'
import AppAvatar from '@/components/shared/AppAvatar.vue'

const props = defineProps({
  comment: { type: Object, required: true },
})
defineEmits(['delete'])

const auth = useAuthStore()
const isOwn = computed(() => auth.user?.id === props.comment.user?.id)
const relativeTime = computed(() => formatRelativeTime(props.comment.created_at))
const authorLink = computed(() => {
  const u = props.comment.user
  if (!u) return '/profile'
  return auth.user?.id === u.id ? '/profile' : `/profile?user=${u.username}`
})
</script>

<style scoped>
.comment-item {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border);
}
.comment-item:last-of-type { border-bottom: none; }
.comment-item__body { flex: 1; min-width: 0; }
.comment-item__text {
  font-size: 13px;
  line-height: 1.5;
  word-break: break-word;
}
.comment-item__author {
  font-weight: 600;
  text-decoration: none;
  color: var(--color-text);
  margin-right: 4px;
}
.comment-item__author:hover { text-decoration: underline; }
.comment-item__meta {
  display: flex;
  gap: 12px;
  margin-top: 4px;
}
.comment-item__time {
  font-size: 11px;
  color: var(--color-text-muted);
}
.comment-item__delete {
  font-size: 11px;
  color: var(--color-error);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  font-weight: 500;
}
.comment-item__delete:hover { text-decoration: underline; }
</style>
