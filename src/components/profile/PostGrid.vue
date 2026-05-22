<template>
  <div class="post-grid">
    <RouterLink v-for="post in posts" :key="post.id" :to="`/posts/${post.id}`" class="post-grid__item">
      <img :src="post.image_url" :alt="post.caption || 'Post'" class="post-grid__img" loading="lazy" />
      <div class="post-grid__overlay">
        <span class="post-grid__stat">
          <i class="bi bi-heart-fill"></i>
          {{ post.likes_count ?? 0 }}
        </span>
        <span class="post-grid__stat">
          <i class="bi bi-chat-fill"></i>
          {{ post.comments_count ?? 0 }}
        </span>
      </div>
    </RouterLink>
    <div v-if="posts.length === 0 && !loading" class="post-grid__empty">
      <i class="bi bi-instagram post-grid__empty-icon"></i>
      <p>Nenhuma publicação ainda</p>
    </div>
  </div>
</template>
<script setup>
defineProps({
  posts:   { type: Array,   default: () => [] },
  loading: { type: Boolean, default: false },
})
</script>
<style scoped>
.post-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px; }
.post-grid__item { position: relative; aspect-ratio: 1; overflow: hidden; background: var(--color-surface-alt); }
.post-grid__img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.3s ease; }
.post-grid__overlay {
  position: absolute; inset: 0; background: rgba(0,0,0,0.35);
  display: flex; align-items: center; justify-content: center; gap: 20px;
  opacity: 0; transition: opacity 0.2s ease;
}
.post-grid__item:hover .post-grid__overlay { opacity: 1; }
.post-grid__item:hover .post-grid__img { transform: scale(1.04); }
.post-grid__stat { display: flex; align-items: center; gap: 6px; color: #fff; font-size: 14px; font-weight: 700; }
.post-grid__empty {
  grid-column: 1 / -1; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 12px;
  padding: 60px 0; color: var(--color-text-muted); font-size: 14px;
}
.post-grid__empty-icon { font-size: 40px; }
</style>
