<template>
  <div class="post-detail">
    <div class="post-detail__container">
      <div v-if="loading" class="post-detail__loader">
        <div class="spinner"></div>
      </div>
      <div v-else-if="error" class="post-detail__error">
        <p>{{ error }}</p>
        <RouterLink to="/feed" class="post-detail__back-link">Voltar ao feed</RouterLink>
      </div>
      <template v-else-if="post">
        <article class="post-detail__card">
          <header class="post-detail__header">
            <RouterLink :to="authorLink" class="post-detail__author">
              <AppAvatar :src="post.user?.avatar_url" :name="post.user?.name" size="md" />
              <div class="post-detail__author-info">
                <span class="post-detail__author-name">{{ post.user?.name }}</span>
                <span class="post-detail__author-username">@{{ post.user?.username }}</span>
              </div>
            </RouterLink>
            <button
              v-if="isAuthor"
              class="post-detail__delete-btn"
              :disabled="deleting"
              @click="confirmDeletePost"
            >
              <i class="bi bi-trash"></i>
            </button>
          </header>
          <div class="post-detail__image-wrapper">
            <img :src="post.image_url" :alt="post.caption || 'Post'" class="post-detail__image" />
          </div>
          <div class="post-detail__body">
            <div class="post-detail__actions">
              <button
                class="post-detail__action-btn"
                :class="{ 'post-detail__action-btn--liked': post.is_liked }"
                :disabled="likePending"
                @click="handleLike"
              >
                <AppIcon
                  name="heart"
                  :filled="post.is_liked"
                  :color="post.is_liked ? 'var(--color-like)' : undefined"
                />
              </button>
            </div>
            <p class="post-detail__likes">
              {{ post.likes_count ?? 0 }} curtida{{ (post.likes_count ?? 0) !== 1 ? 's' : '' }}
            </p>
            <p v-if="post.caption" class="post-detail__caption">
              <RouterLink :to="authorLink" class="post-detail__caption-author">
                {{ post.user?.username }}
              </RouterLink>
              {{ post.caption }}
            </p>
            <span class="post-detail__time">{{ relativeTime }}</span>
          </div>
        </article>
        <PostCommentList
          :comments="comments"
          :total-count="post.comments_count ?? 0"
          :has-more="commentsHasMore"
          :loading="commentsLoading"
          @load-more="loadMoreComments"
          @add-comment="handleAddComment"
          @delete-comment="deleteComment"
        />
      </template>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { postsService } from '@/services/posts.service'
import { commentsService } from '@/services/comments.service'
import { likesService } from '@/services/likes.service'
import { useAuthStore } from '@/stores/auth'
import { useFeedStore } from '@/stores/feed'
import { formatRelativeTime } from '@/utils/date.js'
import AppAvatar from '@/components/shared/AppAvatar.vue'
import AppIcon from '@/components/shared/AppIcon.vue'
import PostCommentList from '@/components/feed/PostCommentList.vue'
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const feedStore = useFeedStore()
const post = ref(null)
const comments = ref([])
const loading = ref(false)
const error = ref('')
const deleting = ref(false)
const likePending = ref(false)
const commentsLoading = ref(false)
const commentsPage = ref(1)
const commentsLastPage = ref(1)
const isAuthor = computed(() => auth.user?.id === post.value?.user?.id)
const commentsHasMore = computed(() => commentsPage.value < commentsLastPage.value)
const relativeTime = computed(() => formatRelativeTime(post.value?.created_at))
const authorLink = computed(() => {
  const username = post.value?.user?.username
  return username ? `/profile?user=${username}` : '/profile'
})
async function loadPost() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await postsService.getById(route.params.postId)
    const raw = data?.data ?? data
    post.value = {
      ...raw,
      likes_count: raw.likes_count ?? 0,
      comments_count: raw.comments_count ?? 0,
      is_liked: raw.is_liked ?? false,
    }
  } catch (err) {
    error.value = err.response?.status === 404 ? 'Post não encontrado.' : 'Erro ao carregar post.'
  } finally {
    loading.value = false
  }
}
async function loadComments(page = 1) {
  commentsLoading.value = true
  try {
    const { data } = await commentsService.getByPost(route.params.postId, { page })
    const list = (data.data ?? data ?? []).map((c) => c?.data ?? c)
    if (page === 1) {
      comments.value = list
    } else {
      comments.value.push(...list)
    }
    commentsPage.value = data.current_page ?? page
    commentsLastPage.value = data.last_page ?? 1
  } catch {  }
  finally {
    commentsLoading.value = false
  }
}
function loadMoreComments() {
  loadComments(commentsPage.value + 1)
}
async function handleLike() {
  if (!post.value || likePending.value) return
  likePending.value = true
  const wasLiked = post.value.is_liked
  post.value.is_liked = !wasLiked
  post.value.likes_count += wasLiked ? -1 : 1
  try {
    if (wasLiked) {
      await likesService.unlike(post.value.id)
    } else {
      await likesService.like(post.value.id)
    }
  } catch {
    post.value.is_liked = wasLiked
    post.value.likes_count += wasLiked ? 1 : -1
  } finally {
    likePending.value = false
  }
}
async function handleAddComment(body) {
  try {
    const { data } = await commentsService.create(route.params.postId, { body })
    const comment = data?.data ?? data
    comments.value.push(comment)
    if (post.value) post.value.comments_count = (post.value.comments_count ?? 0) + 1
    const cached = feedStore.posts[post.value?.id]
    if (cached) cached.comments_count = post.value.comments_count
  } catch {  }
}
async function deleteComment(commentId) {
  if (!confirm('Excluir este comentário?')) return
  try {
    await commentsService.delete(commentId)
    comments.value = comments.value.filter((c) => c.id !== commentId)
    if (post.value) post.value.comments_count = Math.max(0, (post.value.comments_count ?? 1) - 1)
  } catch {  }
}
async function confirmDeletePost() {
  if (!confirm('Tem certeza que deseja excluir este post?')) return
  deleting.value = true
  try {
    await postsService.delete(post.value.id)
    feedStore.deletePost(post.value.id)
    router.push({ name: 'feed' })
  } catch {
    deleting.value = false
  }
}
onMounted(async () => {
  await loadPost()
  if (post.value) await loadComments()
})
</script>
<style scoped>
.post-detail {
  padding: 20px 16px;
}
.post-detail__container {
  max-width: 600px;
  margin: 0 auto;
}
.post-detail__loader {
  display: flex;
  justify-content: center;
  padding: 80px 0;
}
.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
.spinner--sm {
  width: 18px;
  height: 18px;
  border-width: 2px;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.post-detail__error {
  text-align: center;
  padding: 80px 24px;
  color: var(--color-text-muted);
}
.post-detail__back-link {
  display: inline-block;
  margin-top: 12px;
  color: var(--color-accent);
  font-weight: 600;
  text-decoration: none;
}
.post-detail__card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.post-detail__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
}
.post-detail__author {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: inherit;
}
.post-detail__author-info {
  display: flex;
  flex-direction: column;
}
.post-detail__author-name {
  font-size: 14px;
  font-weight: 600;
}
.post-detail__author-username {
  font-size: 12px;
  color: var(--color-text-muted);
}
.post-detail__delete-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: var(--color-text-muted);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  transition: all var(--transition-fast);
}
.post-detail__delete-btn:hover {
  color: var(--color-error);
  background: rgba(237,73,86,.08);
}
.post-detail__image-wrapper {
  width: 100%;
  background: var(--color-surface-alt);
}
.post-detail__image {
  width: 100%;
  display: block;
  object-fit: cover;
}
.post-detail__body {
  padding: 14px 16px;
}
.post-detail__actions {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
}
.post-detail__action-btn {
  display: flex;
  align-items: center;
  color: var(--color-text);
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px;
  font-size: 22px;
  transition: transform var(--transition-fast);
}
.post-detail__action-btn:hover {
  transform: scale(1.1);
}
.post-detail__action-btn--liked {
  animation: like-pop 0.35s ease;
}
@keyframes like-pop {
  0%   { transform: scale(1); }
  25%  { transform: scale(1.3); }
  50%  { transform: scale(0.95); }
  100% { transform: scale(1); }
}
.post-detail__likes {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}
.post-detail__caption {
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 6px;
  word-break: break-word;
}
.post-detail__caption-author {
  font-weight: 600;
  text-decoration: none;
  color: var(--color-text);
  margin-right: 4px;
}
.post-detail__caption-author:hover {
  text-decoration: underline;
}
.post-detail__time {
  font-size: 11px;
  color: var(--color-text-muted);
  text-transform: uppercase;
}
</style>