import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import TimeLine from '../views/TimeLine.vue'
import LoginView from '../views/LoginView.vue'
import UserRegister from '../views/UserRegister.vue'
import ProfileView from '../views/ProfileView.vue'
import ConfirmView from '../views/ConfirmView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },

    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },

    {
      path: '/timeline',
      name: 'timeline',
      component: TimeLine,
      meta: { requiresAuth: true }
    },

    {
      path: '/register',
      name: 'register',
      component: UserRegister,
    },

    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      meta: { requiresAuth: true }
    },

    {
      path: '/confirm',
      name: 'confirm',
      component: ConfirmView
    }
  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')

  // ログインが必要なページ
  if (to.meta.requiresAuth && !token) {
    return '/login'
  }

  // ログイン済みならログイン画面には戻さない
  if (to.path === '/login' && token) {
    return '/timeline'
  }
})

export default router