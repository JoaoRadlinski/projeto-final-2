<template>
  <div class="account-card">
    <RouterLink :to="profileLink" class="account-card__info">
      <AppAvatar
        :src="user.avatar_url"
        :name="user.name"
        size="md"
        :show-gradient="true"
      />
      <div class="account-card__text">
        <span class="account-card__username">{{ user.username }}</span>
        <span class="account-card__name">{{ user.name }}</span>
        <span v-if="user.followers_count != null" class="account-card__meta">
          {{ user.followers_count }} seguidores
        </span>
      </div>
    </RouterLink>
    <FollowButton
      v-if="!isSelf"
      :user-id="user.id"
      :is-following="isFollowing"
      @toggled="onToggled"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import AppAvatar from '@/components/shared/AppAvatar.vue'
import FollowButton from '@/components/shared/FollowButton.vue'

const props = defineProps({
  user: { type: Object, required: true },
  isFollowing: { type: Boolean, default: false },
})
const emit = defineEmits(['follow-toggled'])

const auth = useAuthStore()
const isSelf = computed(() => auth.user?.id === props.user.id)
const profileLink = computed(() =>
  isSelf.value ? '/profile' : `/profile?user=${props.user.username}`
)

function onToggled(val) {
  emit('follow-toggled', props.user.id, val)
}
</script>

<style scoped>
.account-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-lg);
  transition: background var(--transition-fast);
}
.account-card:hover {
  background: var(--color-surface-alt);
}
.account-card__info {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: inherit;
  flex: 1;
  min-width: 0;
}
.account-card__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.account-card__username {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.account-card__name {
  font-size: 12px;
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.account-card__meta {
  font-size: 11px;
  color: var(--color-text-muted);
  margin-top: 1px;
}
</style>
