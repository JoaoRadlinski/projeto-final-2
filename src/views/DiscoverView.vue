<template>
  <div class="discover-view">
    <div class="discover-header">
      <h1 class="discover-header__title">Explorar</h1>
      <div class="search-bar" :class="{ 'search-bar--active': searchFocused }">
        <span class="search-bar__icon">
          <i class="bi bi-search"></i>
        </span>
        <input
          ref="inputRef"
          v-model="query"
          type="text"
          class="search-bar__input"
          placeholder="Buscar por nome ou @usuário…"
          autocomplete="off"
          @focus="searchFocused = true"
          @blur="searchFocused = false"
          @input="onInput"
        />
        <button
          v-if="query"
          class="search-bar__clear"
          @click="clear"
          aria-label="Limpar busca"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>
    </div>
    <div class="discover-body">
      <div v-if="loading" class="state-empty">
        <div class="spinner"></div>
        <p>{{ query ? 'Buscando…' : 'Carregando pessoas…' }}</p>
      </div>
      <div v-else-if="query && displayList.length === 0" class="state-empty">
        <div class="state-empty__icon">
          <i class="bi bi-search"></i>
        </div>
        <p class="state-empty__title">Nenhum resultado para</p>
        <p class="state-empty__term">"{{ query }}"</p>
      </div>
      <div v-else-if="!query && displayList.length === 0 && !loading" class="state-empty">
        <div class="state-empty__icon">
          <i class="bi bi-people"></i>
        </div>
        <p class="state-empty__title">Você já segue todo mundo!</p>
      </div>
      <template v-else>
        <div class="list-header">
          <span v-if="query" class="list-header__label">
            Resultados para <strong>"{{ query }}"</strong>
            <em>({{ displayList.length }})</em>
          </span>
          <span v-else class="list-header__label">
            Pessoas para conhecer
            <em>({{ displayList.length }})</em>
          </span>
        </div>
        <div class="user-list">
          <AccountCard
            v-for="user in displayList"
            :key="user.id"
            :user="user"
            :is-following="followsStore.isFollowing(user.id)"
          />
        </div>
      </template>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { usersService } from '@/services/users.service.js'
import { followsService } from '@/services/follows.service.js'
import { useAuthStore } from '@/stores/auth.js'
import { useFollowsStore } from '@/stores/follows.js'
import AccountCard from '@/components/profile/AccountCard.vue'

const auth = useAuthStore()
const followsStore = useFollowsStore()
const query = ref('')
const searchFocused = ref(false)
const loading = ref(false)
const allSuggestions = ref([])
const searchResults = ref([])
let searchTimeout = null
const unfollowedUsers = computed(() =>
  allSuggestions.value.filter((u) => !followsStore.isFollowing(u.id))
)
const displayList = computed(() => {
  if (!query.value.trim()) return unfollowedUsers.value
  return searchResults.value.filter((u) => u.id !== auth.user?.id)
})
onMounted(async () => {
  loading.value = true
  try {
    const [sugResp, followResp] = await Promise.allSettled([
      usersService.suggestions(),
      auth.user ? followsService.getFollowing(auth.user.id) : Promise.resolve(null),
    ])
    if (sugResp.status === 'fulfilled') {
      const raw = sugResp.value.data?.data ?? sugResp.value.data ?? []
      allSuggestions.value = Array.isArray(raw)
        ? raw.filter((u) => u.id !== auth.user?.id)
        : []
    }
    if (followResp.status === 'fulfilled' && followResp.value) {
      const raw = followResp.value.data?.data ?? followResp.value.data ?? []
      const ids = Array.isArray(raw) ? raw.map((u) => u?.data?.id ?? u?.id).filter(Boolean) : []
      followsStore.setFollowingIds(ids)
    }
  } catch {
    allSuggestions.value = []
  } finally {
    loading.value = false
  }
})
function onInput() {
  clearTimeout(searchTimeout)
  searchResults.value = []
  if (!query.value.trim()) return
  loading.value = true
  searchTimeout = setTimeout(async () => {
    try {
      const { data } = await usersService.search(query.value.trim())
      searchResults.value = data?.data ?? data ?? []
    } catch {
      searchResults.value = []
    } finally {
      loading.value = false
    }
  }, 380)
}
function clear() {
  query.value = ''
  searchResults.value = []
}
</script>
<style scoped>
.discover-view {
  max-width: 620px;
  margin: 0 auto;
  padding-bottom: 40px;
}
.discover-header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--color-bg);
  padding: 20px 20px 12px;
  border-bottom: 1px solid var(--color-border);
}
.discover-header__title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 14px;
  color: var(--color-text);
}
.search-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--color-surface-alt);
  border: 1.5px solid var(--color-border);
  border-radius: 14px;
  padding: 10px 16px;
  transition: border-color var(--transition-fast), background var(--transition-fast),
    box-shadow var(--transition-fast);
}
.search-bar--active {
  border-color: var(--color-accent);
  background: var(--color-surface);
  box-shadow: 0 0 0 3px rgba(225, 48, 108, 0.08);
}
.search-bar__icon {
  display: flex;
  align-items: center;
  color: var(--color-text-muted);
  flex-shrink: 0;
  transition: color var(--transition-fast);
}
.search-bar--active .search-bar__icon {
  color: var(--color-accent);
}
.search-bar__input {
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: 14px;
  color: var(--color-text);
  min-width: 0;
}
.search-bar__input::placeholder {
  color: var(--color-text-muted);
}
.search-bar__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
  padding: 2px;
  border-radius: 50%;
  transition: color var(--transition-fast), background var(--transition-fast);
  flex-shrink: 0;
}
.search-bar__clear:hover {
  color: var(--color-text);
  background: var(--color-surface-alt);
}
.discover-body {
  padding: 12px 8px 0;
}
.list-header {
  padding: 8px 12px 4px;
}
.list-header__label {
  font-size: 12px;
  color: var(--color-text-muted);
  font-weight: 500;
}
.list-header__label strong {
  color: var(--color-text);
  font-weight: 600;
}
.list-header__label em {
  font-style: normal;
  color: var(--color-text-muted);
  margin-left: 4px;
}
.user-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 4px;
}
.state-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 64px 24px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 14px;
}
.state-empty__icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--color-surface-alt);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
  font-size: 32px;
  margin-bottom: 4px;
}
.state-empty__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
}
.state-empty__term {
  font-size: 13px;
  color: var(--color-text-muted);
}
.spinner {
  width: 28px;
  height: 28px;
  border: 2.5px solid var(--color-border);
  border-top-color: var(--color-accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>