<template>
  <section class="comment-list">
    <h2 class="comment-list__title">
      Comentários ({{ totalCount }})
    </h2>
    <div v-if="comments.length === 0 && !loading" class="comment-list__empty">
      Nenhum comentário ainda. Seja o primeiro!
    </div>
    <PostCommentItem
      v-for="comment in comments"
      :key="comment.id"
      :comment="comment"
      @delete="$emit('delete-comment', $event)"
    />
    <button
      v-if="hasMore"
      class="comment-list__load-more"
      :disabled="loading"
      @click="$emit('load-more')"
    >
      <span v-if="loading" class="comment-list__spinner"></span>
      <span v-else>Carregar mais</span>
    </button>
    <div class="comment-list__form">
      <PostCommentForm @submitted="$emit('add-comment', $event)" />
    </div>
  </section>
</template>
<script setup>
import PostCommentItem from '@/components/feed/PostCommentItem.vue'
import PostCommentForm from '@/components/feed/PostCommentForm.vue'

defineProps({
  comments: { type: Array, default: () => [] },
  totalCount: { type: Number, default: 0 },
  hasMore: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
})
defineEmits(['load-more', 'add-comment', 'delete-comment'])
</script>
<style scoped>
.comment-list__title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 16px;
}
.comment-list__empty {
  font-size: 14px;
  color: var(--color-text-muted);
  text-align: center;
  padding: 24px 0;
}
.comment-list__load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 10px;
  margin: 12px 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-accent);
  background: none;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}
.comment-list__load-more:hover:not(:disabled) { border-color: var(--color-accent); }
.comment-list__load-more:disabled { opacity: 0.5; cursor: not-allowed; }
.comment-list__spinner {
  display: inline-block;
  width: 18px;
  height: 18px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-accent);
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.comment-list__form {
  margin-top: 16px;
  padding-top: 8px;
}
</style>
