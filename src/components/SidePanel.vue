
<template>
    <aside class="side-panel">

        <h1 class="logo">
            <span class="logo-main">AIT</span>
            <span class="logo-sub">- COMMUNITY -</span>
        </h1>

        <nav class="menu">

            <button
                class="menu-button"
                @click="goProfile"
            >
                プロフィール
            </button>

            <!-- 通知 -->
            <button
                class="menu-button"
                @click="goNotifications"
            >
                <Bell class="menu-icon" />

                <span>通知</span>

                <span
                    v-if="unreadCount > 0"
                    class="unread-badge"
                >
                    {{ unreadCount > 99 ? "99+" : unreadCount }}
                </span>
            </button>

            <!-- フォローリクエスト -->
            <button
                class="menu-button"
                @click="goFollowRequests"
            >
                <UserRoundPlus class="menu-icon" />
                フォローリクエスト
            </button>

            <button
                class="menu-button"
                @click="goHelp"
            >
                <CircleHelp class="menu-icon" />
                ヘルプ
            </button>

            <button
                class="menu-button"
                @click="goSettings"
            >
                <Settings class="menu-icon" />
                設定
            </button>

        </nav>

        <button
            class="logout-button"
            @click="logout"
        >
            ログアウト
        </button>

    </aside>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue"
import { useRouter } from "vue-router"
import api from "@/api/axios"
import createCable from "@/cable"

import {
    Bell,
    CircleHelp,
    Settings,
    UserRoundPlus
} from "lucide-vue-next"

const router = useRouter()

// 未読通知数
const unreadCount = ref(0)

// Action Cable
let cable = null
let notificationSubscription = null

// 未読通知数を取得
const fetchUnreadCount = async () => {
    try {
        const response = await api.get("/me/notifications")

        unreadCount.value = response.data.filter(
            notification => !notification.read
        ).length

    } catch (error) {
        console.error("未読通知数取得エラー:", error)
    }
}

// 通知ページへ移動
const goNotifications = () => {
    router.push("/notifications")
}

const goProfile = () => {
    router.push("/profile")
}

const goFollowRequests = () => {
    router.push("/settings/follow-requests")
}

const goHelp = () => {
    router.push("/help")
}

const goSettings = () => {
    router.push("/settings")
}

const logout = () => {
    notificationSubscription?.unsubscribe()
    cable?.disconnect()

    localStorage.removeItem("token")
    router.push("/login")
}

// 初期化
onMounted(() => {

    // 最初に未読件数を取得
    fetchUnreadCount()
    window.addEventListener("notifications-updated", fetchUnreadCount)

    // Action Cable接続
    cable = createCable()

    if (!cable) return

    // 通知チャンネルを購読
    notificationSubscription = cable.subscriptions.create(
        {
            channel: "NotificationChannel"
        },
        {
            connected() {
                console.log("サイドパネル通知チャンネル接続成功")
            },

            disconnected() {
                console.log("サイドパネル通知チャンネル切断")
            },

            received(data) {
                console.log("サイドパネル通知受信:", data)

                // 新しい通知が届いたら未読数を再取得
                fetchUnreadCount()
            }
        }
    )
})

// 画面を離れるときに切断
onUnmounted(() => {
    notificationSubscription?.unsubscribe()
    cable?.disconnect()
    window.removeEventListener("notifications-updated", fetchUnreadCount)
})

</script>

<style scoped>

.side-panel {
    position: fixed;
    top: 0;
    left: 0;

    width: 300px;
    height: 100vh;

    display: flex;
    flex-direction: column;

    padding: 40px 30px;
    box-sizing: border-box;

    background: linear-gradient(
        180deg,
        var(--bg-color),
        var(--panel-bg)
    );

    border-right: 1px solid var(--border-color);

    z-index: 1000;

    transition:
        background 0.3s ease,
        border-color 0.3s ease;
}

/* ロゴ */

.logo {
    font-family: 'Roboto Condensed', sans-serif;

    margin: 0 0 45px 0;

    line-height: 0.85;
    white-space: nowrap;

    transform: scaleX(1.12);
    transform-origin: left center;

    text-shadow:
        0 2px 12px rgba(0, 0, 0, 0.25);
}

.logo-main {
    font-size: 46px;
    font-weight: 300;
    letter-spacing: -3px;

    color: var(--text-color);
}

.logo-sub {
    margin-left: 8px;

    font-size: 30px;
    font-weight: 300;
    letter-spacing: -1px;

    color: var(--accent-color);
}

/* メニュー */

.menu {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.menu-button {
    width: 100%;
    height: 60px;

    padding: 0 20px;
    box-sizing: border-box;

    display: flex;
    align-items: center;

    border: 1px solid var(--border-color);
    border-radius: 12px;

    background: var(--panel-bg);

    color: var(--text-color);

    font-size: 17px;
    font-weight: 600;
    text-align: left;

    cursor: pointer;

    transition: 0.2s;
}

.menu-button:hover {
    border-color: var(--accent-color);

    box-shadow:
        0 0 0 3px color-mix(
            in srgb,
            var(--accent-color) 15%,
            transparent
        );

    transform: translateX(4px);
}

.menu-button:active {
    transform: scale(0.98);
}

/* 未読通知バッジ */

.unread-badge {
    margin-left: auto;

    min-width: 23px;
    height: 23px;

    padding: 0 6px;
    box-sizing: border-box;

    display: flex;
    align-items: center;
    justify-content: center;

    border-radius: 999px;

    background: #ef4444;
    color: white;

    font-size: 12px;
    font-weight: 800;
}

/* ログアウト */

.logout-button {
    margin-top: auto;

    width: 100%;
    min-height: 60px;

    padding: 0 20px;
    box-sizing: border-box;

    border: 1px solid rgba(239, 68, 68, 0.5);
    border-radius: 12px;

    background: rgba(239, 68, 68, 0.12);

    color: #fca5a5;

    font-size: 17px;
    font-weight: 700;
    text-align: left;

    cursor: pointer;

    transition: 0.2s;
}

.logout-button:hover {
    background: rgba(239, 68, 68, 0.2);
    border-color: #ef4444;
    color: #ef4444;
}

.logout-button:active {
    transform: scale(0.98);
}

/* アイコン */

.menu-icon {
    width: 20px;
    height: 20px;

    flex-shrink: 0;

    vertical-align: middle;
    margin-right: 8px;

    stroke-width: 2;
}

</style>
