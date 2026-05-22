import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ROUTE_NAMES } from '@/router/routeNames'

const routes = [
  {
    path: '/',
    redirect: { name: ROUTE_NAMES.FEED },
  },
  {
    path: '/',
    component: () => import('@/layouts/AuthLayout.vue'),
    meta: { requiresGuest: true },
    children: [
      {
        path: 'login',
        name: ROUTE_NAMES.LOGIN,
        component: () => import('@/views/auth/LoginView.vue'),
      },
      {
        path: 'register',
        name: ROUTE_NAMES.REGISTER,
        component: () => import('@/views/auth/RegisterView.vue'),
      },
    ],
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'feed',
        name: ROUTE_NAMES.FEED,
        component: () => import('@/views/FeedView.vue'),
      },
      {
        path: 'discover',
        name: ROUTE_NAMES.DISCOVER,
        component: () => import('@/views/DiscoverView.vue'),
      },
      {
        path: 'create',
        name: ROUTE_NAMES.CREATE,
        component: () => import('@/views/CreatePostView.vue'),
      },
      {
        path: 'profile',
        name: ROUTE_NAMES.PROFILE,
        component: () => import('@/views/ProfileView.vue'),
      },
      {
        path: 'profile/edit',
        name: ROUTE_NAMES.PROFILE_EDIT,
        component: () => import('@/views/EditProfileView.vue'),
      },
      {
        path: 'profile/list/:type',
        name: ROUTE_NAMES.PROFILE_LIST,
        component: () => import('@/views/ConnectionListView.vue'),
        props: true,
      },
      {
        path: 'posts/:postId',
        name: ROUTE_NAMES.POST_DETAIL,
        component: () => import('@/views/PostDetailView.vue'),
        props: true,
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: ROUTE_NAMES.NOT_FOUND,
    component: () => import('@/views/NotFoundView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: ROUTE_NAMES.LOGIN, query: { redirect: to.fullPath } }
  }

  if (to.meta.requiresGuest && auth.isAuthenticated) {
    return { name: ROUTE_NAMES.FEED }
  }

  if (auth.isAuthenticated && !auth.user) {
    try {
      await auth.fetchMe()
    } catch {
      auth.clearSession()
      return { name: ROUTE_NAMES.LOGIN }
    }
  }
})

export default router
