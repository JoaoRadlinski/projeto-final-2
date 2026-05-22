import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { feedService } from '@/services/feed.service'
import { likesService } from '@/services/likes.service'
import { commentsService } from '@/services/comments.service'
import { postsService } from '@/services/posts.service'

function normalizeList(data) {
  return data?.data ?? data?.items ?? (Array.isArray(data) ? data : [])
}

export const useFeedStore = defineStore('feed', () => {
  const posts = ref({})
  const orderedIds = ref([])
  const nextCursor = ref(null)
  const loading = ref(false)
  const error = ref('')
  const pendingLikes = ref(new Set())

  const orderedPosts = computed(() =>
    orderedIds.value.map((id) => posts.value[id]).filter(Boolean),
  )
  const hasMore = computed(() => nextCursor.value !== null)

  function upsertPosts(items) {
    for (const item of items) {
      const post = item?.data ?? item
      if (!post?.id) continue
      posts.value[post.id] = post
      if (!orderedIds.value.includes(post.id)) {
        orderedIds.value.push(post.id)
      }
    }
  }

  function prependPost(raw) {
    const post = raw?.data ?? raw
    if (!post?.id) return
    posts.value[post.id] = post
    orderedIds.value.unshift(post.id)
  }

  async function fetchFeed() {
    loading.value = true
    error.value = ''
    try {
      const { data } = await feedService.getFeed()
      posts.value = {}
      orderedIds.value = []
      upsertPosts(normalizeList(data))
      nextCursor.value = data.next_cursor ?? data.meta?.next_cursor ?? null
    } catch (err) {
      error.value = err.response?.data?.message ?? 'Erro ao carregar o feed.'
    } finally {
      loading.value = false
    }
  }

  async function loadMoreFeed() {
    if (!nextCursor.value || loading.value) return
    loading.value = true
    try {
      const { data } = await feedService.getFeed(nextCursor.value)
      upsertPosts(normalizeList(data))
      nextCursor.value = data.next_cursor ?? data.meta?.next_cursor ?? null
    } catch {
    } finally {
      loading.value = false
    }
  }

  async function toggleLike(postId) {
    if (pendingLikes.value.has(postId)) return
    const post = posts.value[postId]
    if (!post) return
    const wasLiked = post.is_liked
    post.is_liked = !wasLiked
    post.likes_count = (post.likes_count ?? 0) + (wasLiked ? -1 : 1)
    pendingLikes.value = new Set([...pendingLikes.value, postId])
    try {
      if (wasLiked) {
        await likesService.unlike(postId)
      } else {
        const { data } = await likesService.like(postId)
        if (data?.likes_count != null) post.likes_count = data.likes_count
      }
    } catch {
      post.is_liked = wasLiked
      post.likes_count = (post.likes_count ?? 0) + (wasLiked ? 1 : -1)
    } finally {
      pendingLikes.value = new Set([...pendingLikes.value].filter((id) => id !== postId))
    }
  }

  function isLikePending(postId) {
    return pendingLikes.value.has(postId)
  }

  async function addComment(postId, body) {
    const { data } = await commentsService.create(postId, { body })
    const post = posts.value[postId]
    if (post) {
      post.comments_count = (post.comments_count ?? 0) + 1
    }
    return data?.data ?? data
  }

  async function createPost(formData) {
    const { data } = await postsService.create(formData)
    const post = data?.data ?? data
    if (post?.id) prependPost(post)
    return post
  }

  async function deletePost(postId) {
    await postsService.delete(postId)
    delete posts.value[postId]
    orderedIds.value = orderedIds.value.filter((id) => id !== postId)
  }

  return {
    posts,
    orderedIds,
    nextCursor,
    loading,
    error,
    orderedPosts,
    hasMore,
    fetchFeed,
    loadMoreFeed,
    toggleLike,
    isLikePending,
    addComment,
    createPost,
    deletePost,
  }
})
