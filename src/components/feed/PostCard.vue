<template>
  <article class="post-card">
    <header class="post-card__header">
      <RouterLink :to="authorLink" class="post-card__author">
        <AppAvatar :src="post.user?.avatar_url" :name="post.user?.name" size="md" :show-gradient="true" />
        <div class="post-card__author-info">
          <span class="post-card__username">{{ post.user?.username }}</span>
        </div>
      </RouterLink>
      <button class="post-card__more-btn" aria-label="Mais opções" @click="toggleMenu">
        <i class="bi bi-three-dots-vertical"></i>
      </button>
      <Transition name="menu-fade">
        <div v-if="menuOpen && isAuthor" class="post-card__menu">
          <button class="post-card__menu-item post-card__menu-item--danger" @click="handleDelete">
            Excluir publicação
          </button>
        </div>
      </Transition>
    </header>

    <div class="post-card__image-wrapper" @dblclick="handleDoubleTap">
      <img
        :src="post.image_url"
        :alt="post.caption || 'Post'"
        class="post-card__image"
        loading="lazy"
      />
      <Transition name="heart-burst">
        <div v-if="showHeartOverlay" class="post-card__heart-overlay" aria-hidden="true">
          <i class="bi bi-heart-fill post-card__heart-burst-icon"></i>
        </div>
      </Transition>
    </div>

    <div class="post-card__body">
      <div class="post-card__actions">
        <div class="post-card__actions-left">
          <button
            class="post-card__action-btn"
            :class="{ 'post-card__action-btn--liked': post.is_liked }"
            :disabled="feedStore.isLikePending(post.id)"
            :aria-label="post.is_liked ? 'Descurtir' : 'Curtir'"
            @click="handleLike"
          >
            <AppIcon
              name="heart"
              :filled="post.is_liked"
              :color="post.is_liked ? 'var(--color-like)' : undefined"
            />
          </button>
          <RouterLink :to="`/posts/${post.id}`" class="post-card__action-btn" aria-label="Comentar">
            <i class="bi bi-chat"></i>
          </RouterLink>
        </div>
        <button
          class="post-card__action-btn post-card__action-btn--bookmark"
          :class="{ 'post-card__action-btn--saved': isSaved }"
          :aria-label="isSaved ? 'Remover dos salvos' : 'Salvar'"
          @click="isSaved = !isSaved"
        >
          <i :class="isSaved ? 'bi bi-bookmark-fill' : 'bi bi-bookmark'"></i>
        </button>
      </div>

      <p class="post-card__likes">
        {{ post.likes_count ?? 0 }} curtida{{ (post.likes_count ?? 0) !== 1 ? 's' : '' }}
      </p>
      <p v-if="post.caption" class="post-card__caption">
        <RouterLink :to="authorLink" class="post-card__caption-author">{{ post.user?.username }}</RouterLink>
        {{ post.caption }}
      </p>
      <RouterLink
        v-if="(post.comments_count ?? 0) > 0"
        :to="`/posts/${post.id}`"
        class="post-card__comments-link"
      >
        Ver {{ post.comments_count }} comentário{{ post.comments_count !== 1 ? 's' : '' }}
      </RouterLink>
      <CommentInput @submitted="handleComment" />
      <span class="post-card__time">{{ relativeTime }}</span>
    </div>
  </article>
</template>

<script setup>
import { ref, computed } from 'vue'
import { formatRelativeTime } from '@/utils/date.js'
import { useFeedStore } from '@/stores/feed.js'
import { useAuthStore } from '@/stores/auth.js'
import AppAvatar from '@/components/shared/AppAvatar.vue'
import AppIcon from '@/components/shared/AppIcon.vue'
import CommentInput from '@/components/feed/CommentInput.vue'

const props = defineProps({
  post: { type: Object, required: true },
})

const feedStore = useFeedStore()
const auth = useAuthStore()
const relativeTime = computed(() => formatRelativeTime(props.post.created_at))
const authorLink = computed(() => {
  const u = props.post.user?.username
  return u ? `/profile?user=${u}` : '/profile'
})
const isAuthor = computed(() => auth.user?.id === props.post.user?.id)
const menuOpen = ref(false)

function toggleMenu() { menuOpen.value = !menuOpen.value }

async function handleDelete() {
  menuOpen.value = false
  if (!confirm('Excluir esta publicação?')) return
  try {
    await feedStore.deletePost(props.post.id)
  } catch { }
}

function handleLike() {
  feedStore.toggleLike(props.post.id)
}

const showHeartOverlay = ref(false)

function handleDoubleTap() {
  showHeartOverlay.value = true
  setTimeout(() => { showHeartOverlay.value = false }, 900)
  if (!props.post.is_liked) handleLike()
}

const isSaved = ref(false)

async function handleComment(body) {
  try {
    await feedStore.addComment(props.post.id, body)
  } catch { }
}
</script>

<style scoped>
.post-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 0;
  overflow: hidden;
  margin-bottom: 12px;
  position: relative;
}
@media (max-width: 767px) {
  .post-card { border-radius: 0; border-left: none; border-right: none; }
}
.post-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  position: relative;
}
.post-card__author {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--color-text);
  flex: 1;
  min-width: 0;
}
.post-card__author-info { display: flex; flex-direction: column; min-width: 0; }
.post-card__username { font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.post-card__more-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: var(--color-text);
  font-size: 18px;
  flex-shrink: 0;
  transition: background var(--transition-fast);
}
.post-card__more-btn:hover { background: var(--color-surface-alt); }
.post-card__menu {
  position: absolute;
  top: 44px;
  right: 12px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  box-shadow: var(--shadow-md);
  z-index: 50;
  min-width: 180px;
  overflow: hidden;
}
.post-card__menu-item {
  display: block;
  width: 100%;
  padding: 12px 16px;
  text-align: left;
  font-size: 14px;
  font-weight: 500;
  transition: background var(--transition-fast);
}
.post-card__menu-item:hover { background: var(--color-surface-alt); }
.post-card__menu-item--danger { color: var(--color-error); font-weight: 700; }
.menu-fade-enter-active, .menu-fade-leave-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.menu-fade-enter-from, .menu-fade-leave-to { opacity: 0; transform: translateY(-6px); }
.post-card__image-wrapper {
  width: 100%;
  background: var(--color-surface-alt);
  position: relative;
  cursor: pointer;
  user-select: none;
}
.post-card__image {
  width: 100%;
  display: block;
  object-fit: cover;
  max-height: 585px;
}
.post-card__heart-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
.post-card__heart-burst-icon {
  font-size: 90px;
  color: white;
}
.heart-burst-enter-active { animation: heart-burst 0.9s ease forwards; }
.heart-burst-leave-active { transition: opacity 0.15s ease; }
.heart-burst-leave-to { opacity: 0; }
@keyframes heart-burst {
  0%   { transform: scale(0.3); opacity: 0; }
  20%  { transform: scale(1.2); opacity: 1; }
  40%  { transform: scale(0.95); }
  60%  { transform: scale(1.05); opacity: 1; }
  100% { transform: scale(1);   opacity: 0; }
}
.post-card__body { padding: 8px 12px 12px; }
.post-card__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.post-card__actions-left { display: flex; align-items: center; gap: 8px; }
.post-card__action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: var(--color-text);
  font-size: 22px;
  padding: 4px;
  transition: transform var(--transition-fast), opacity var(--transition-fast);
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: none;
  border-radius: 50%;
}
.post-card__action-btn:hover { transform: scale(1.1); }
.post-card__action-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.post-card__action-btn--liked { animation: like-pop 0.35s ease; }
@keyframes like-pop {
  0%   { transform: scale(1); }
  25%  { transform: scale(1.35); }
  50%  { transform: scale(0.9); }
  100% { transform: scale(1); }
}
.post-card__action-btn--bookmark { margin-left: auto; }
.post-card__likes { font-size: 13.5px; font-weight: 700; margin-bottom: 4px; }
.post-card__caption {
  font-size: 13.5px;
  color: var(--color-text);
  line-height: 1.5;
  margin-bottom: 4px;
  word-break: break-word;
}
.post-card__caption-author {
  font-weight: 700;
  color: var(--color-text);
  text-decoration: none;
  margin-right: 4px;
}
.post-card__caption-author:hover { text-decoration: underline; }
.post-card__comments-link {
  display: block;
  font-size: 13px;
  color: var(--color-text-muted);
  text-decoration: none;
  margin-bottom: 6px;
}
.post-card__comments-link:hover { color: var(--color-text); }
.post-card__time {
  display: block;
  font-size: 10px;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-top: 8px;
}
</style>
