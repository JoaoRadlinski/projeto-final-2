<template>
  <div class="app-layout">
    <aside class="sidebar">
      <div class="sidebar__inner">
        <RouterLink to="/feed" class="sidebar__logo" aria-label="InstaClone">
          <span class="sidebar__logo-icon">
            <i class="bi bi-instagram"></i>
          </span>
          <span class="sidebar__logo-text">InstaClone</span>
        </RouterLink>
        <nav class="sidebar__nav">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="sidebar__item"
            active-class="sidebar__item--active"
          >
            <span class="sidebar__icon"><i :class="['bi', item.icon]"></i></span>
            <span class="sidebar__label">{{ item.label }}</span>
          </RouterLink>
        </nav>
        <button class="sidebar__item sidebar__item--theme" @click="toggleTheme" :title="isDark ? 'Modo claro' : 'Modo escuro'">
          <span class="sidebar__icon">
            <i :class="['bi', isDark ? 'bi-moon-stars' : 'bi-sun']"></i>
          </span>
          <span class="sidebar__label">{{ isDark ? 'Modo claro' : 'Modo escuro' }}</span>
        </button>
        <button class="sidebar__item sidebar__item--logout" @click="handleLogout">
          <span class="sidebar__icon"><i class="bi bi-box-arrow-right"></i></span>
          <span class="sidebar__label">Sair</span>
        </button>
      </div>
    </aside>
    <main class="app-layout__main">
      <RouterView v-slot="{ Component }">
        <component :is="Component" />
      </RouterView>
    </main>
    <nav class="bottom-nav">
      <RouterLink to="/feed"      class="bottom-nav__item" active-class="bottom-nav__item--active">
        <i class="bi bi-house-door"></i>
      </RouterLink>
      <RouterLink to="/discover"  class="bottom-nav__item" active-class="bottom-nav__item--active">
        <i class="bi bi-compass"></i>
      </RouterLink>
      <RouterLink to="/create"    class="bottom-nav__item bottom-nav__item--create" active-class="bottom-nav__item--active">
        <i class="bi bi-plus-square"></i>
      </RouterLink>
      <RouterLink to="/profile"   class="bottom-nav__item" active-class="bottom-nav__item--active">
        <i class="bi bi-person"></i>
      </RouterLink>
    </nav>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useFollowsStore } from '@/stores/follows.js'
import { followsService } from '@/services/follows.service.js'
import { ROUTE_NAMES } from '@/router/routeNames.js'

const router = useRouter()
const auth = useAuthStore()
const followsStore = useFollowsStore()
const isDark = ref(false)
onMounted(async () => {
  isDark.value = document.documentElement.getAttribute('data-theme') === 'dark'
  if (auth.user?.id) {
    try {
      const { data } = await followsService.getFollowing(auth.user.id)
      const list = data?.data ?? data ?? []
      const ids = list.map((u) => u?.data?.id ?? u?.id).filter(Boolean)
      followsStore.setFollowingIds(ids)
    } catch { }
  }
})
function toggleTheme() {
  isDark.value = !isDark.value
  const theme = isDark.value ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('instaclone.theme', theme)
}
const navItems = [
  { to: '/feed', label: 'Home', icon: 'bi-house-door' },
  { to: '/discover', label: 'Buscar', icon: 'bi-compass' },
  { to: '/create', label: 'Criar', icon: 'bi-plus-square' },
  { to: '/profile', label: 'Perfil', icon: 'bi-person' },
]
async function handleLogout() {
  await auth.logout()
  router.push({ name: ROUTE_NAMES.LOGIN })
}
</script>
<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: var(--color-bg);
}
.app-layout__main {
  flex: 1;
  min-width: 0;
  padding-bottom: var(--navbar-height-mobile);
}
@media (min-width: 768px) {
  .app-layout__main {
    margin-left: 72px;
    padding-bottom: 0;
    transition: margin-left 0.2s ease;
  }
}
.sidebar {
  display: none;
}
@media (min-width: 768px) {
  .sidebar {
    display: flex;
    position: fixed;
    left: 0;
    top: 0;
    height: 100vh;
    z-index: 200;
    width: 72px;
    overflow: hidden;
    background: var(--color-surface);
    border-right: 1px solid var(--color-border);
    transition: width 0.22s ease;
  }
  .sidebar:hover {
    width: 244px;
    box-shadow: 2px 0 16px rgba(0, 0, 0, 0.1);
  }
}
.sidebar__inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 244px;
  padding: 12px 0 20px;
}
.sidebar__logo {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 24px;
  margin-bottom: 8px;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
}
.sidebar__logo-icon {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}
.sidebar__logo-text {
  font-size: 22px;
  font-family: 'Billabong', 'Grand Hotel', cursive;
  letter-spacing: 1px;
  color: var(--color-text);
  opacity: 0;
  max-width: 0;
  overflow: hidden;
  transition: opacity 0.15s ease 0.04s, max-width 0.2s ease;
}
.sidebar:hover .sidebar__logo-text {
  opacity: 1;
  max-width: 160px;
}
.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  padding: 0 12px;
}
.sidebar__item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px;
  border-radius: 12px;
  color: var(--color-text);
  font-size: 15px;
  font-weight: 400;
  white-space: nowrap;
  overflow: hidden;
  transition: background 0.15s ease;
  cursor: pointer;
  width: 100%;
  text-align: left;
}
.sidebar__item:hover {
  background: var(--color-surface-alt);
}
.sidebar__item--active {
  font-weight: 700;
}
.sidebar__item--active .sidebar__icon i {
  font-weight: 900;
}
.sidebar__item--theme {
  margin: 0 12px;
  padding: 12px;
  border-radius: 12px;
  color: var(--color-text-muted);
  font-size: 15px;
  width: auto;
}
.sidebar__item--logout {
  margin: 4px 12px 0;
  padding: 12px;
  border-radius: 12px;
  color: var(--color-text-muted);
  font-size: 15px;
  width: auto;
}
.sidebar__icon {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}
.sidebar__label {
  opacity: 0;
  max-width: 0;
  overflow: hidden;
  transition: opacity 0.15s ease 0.04s, max-width 0.2s ease;
}
.sidebar:hover .sidebar__label {
  opacity: 1;
  max-width: 150px;
}
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: var(--navbar-height-mobile);
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-around;
  z-index: 100;
}
.bottom-nav__item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  color: var(--color-text);
  font-size: 24px;
  opacity: 0.5;
  transition: opacity 0.15s ease;
  border-radius: 8px;
}
.bottom-nav__item--active {
  opacity: 1;
}
.bottom-nav__item--create {
  opacity: 0.7;
  border: 1.5px solid var(--color-border);
  padding: 6px 10px;
  border-radius: 10px;
}
.bottom-nav__item--create.bottom-nav__item--active {
  border-color: var(--color-text);
  opacity: 1;
}
@media (min-width: 768px) {
  .bottom-nav { display: none; }
}
</style>
