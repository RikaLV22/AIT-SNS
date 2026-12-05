
import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import TimeLine from '../views/TimeLine.vue'
import LoginView from '../views/LoginView.vue'
import UserRegister from '../views/UserRegister.vue'
import ProfileView from '../views/ProfileView.vue'
import UserProfile from '../views/UserProfile.vue'
import ConfirmView from '../views/ConfirmView.vue'
import SettingsView from '../views/SettingsView.vue'
import NotificationsView from '../views/NotificationsView.vue'

// 設定画面
import AppearanceSettings from '../views/settings/AppearanceSettings.vue'
import AccountSettings from '../views/settings/AccountSettings.vue'
import NotificationSettings from '../views/settings/NotificationSettings.vue'
import PrivacySettings from '../views/settings/PrivacySettings.vue'
import FollowRequests from '@/views/settings/FollowRequests.vue'

// ヘルプ画面
import HelpView from '../views/HelpView.vue'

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
            meta: { requiresAuth: true },
        },

        {
            path: '/register',
            name: 'register',
            component: UserRegister,
        },

        // 自分のプロフィール
        {
            path: '/profile',
            name: 'profile',
            component: ProfileView,
            meta: { requiresAuth: true },
        },

        // 他のユーザーのプロフィール
        {
            path: '/users/:id',
            name: 'user-profile',
            component: UserProfile,
            meta: { requiresAuth: true },
        },

        {
            path: '/confirm',
            name: 'confirm',
            component: ConfirmView,
        },

        // 設定メニュー
        {
            path: '/settings',
            name: 'settings',
            component: SettingsView,
            meta: { requiresAuth: true },
        },

        // 外観・テーマ設定
        {
            path: '/settings/appearance',
            name: 'settings-appearance',
            component: AppearanceSettings,
            meta: { requiresAuth: true },
        },

        // アカウント設定
        {
            path: '/settings/account',
            name: 'settings-account',
            component: AccountSettings,
            meta: { requiresAuth: true },
        },

        // 通知設定
        {
            path: '/settings/notifications',
            name: 'settings-notifications',
            component: NotificationSettings,
            meta: { requiresAuth: true },
        },

        // 通知一覧
        {
            path: '/notifications',
            name: 'notifications',
            component: NotificationsView,
            meta: { requiresAuth: true },
        },

        // プライバシー・セキュリティ設定
        {
            path: '/settings/privacy',
            name: 'settings-privacy',
            component: PrivacySettings,
            meta: { requiresAuth: true },
        },

        // フォローリクエスト
        {
            path: '/settings/follow-requests',
            name: 'FollowRequests',
            component: FollowRequests,
            meta: { requiresAuth: true }
        },

        // ヘルプ画面
        {
            path: '/help',
            name: 'help',
            component: HelpView,
            meta: { requiresAuth: true },
        },
    ],
})

// 画面遷移時の認証チェック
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
