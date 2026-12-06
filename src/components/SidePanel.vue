
<template>
    <aside class="side-panel">

        <!-- ロゴ -->
        <h1 class="logo">
            <span class="logo-main">AIT</span>
            <span class="logo-sub">- COMMUNITY -</span>
        </h1>

        <!-- メニュー -->
        <nav class="menu">

            <!-- プロフィール -->
            <button
                class="menu-button"
                @click="goProfile"
                title="プロフィール"
            >
                <UserRound class="menu-icon" />
                <span class="menu-label">プロフィール</span>
            </button>

            <!-- 通知 -->
            <button
                class="menu-button"
                @click="goNotifications"
                title="通知"
            >
                <Bell class="menu-icon" />

                <span class="menu-label">通知</span>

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
                title="フォローリクエスト"
            >
                <UserRoundPlus class="menu-icon" />
                <span class="menu-label">フォローリクエスト</span>
            </button>

            <!-- ヘルプ -->
            <button
                class="menu-button"
                @click="goHelp"
                title="ヘルプ"
            >
                <CircleHelp class="menu-icon" />
                <span class="menu-label">ヘルプ</span>
            </button>

            <!-- 設定 -->
            <button
                class="menu-button"
                @click="goSettings"
                title="設定"
            >
                <Settings class="menu-icon" />
                <span class="menu-label">設定</span>
            </button>

        </nav>

        <!-- ログアウト -->
        <button
            class="logout-button"
            @click="logout"
            title="ログアウト"
        >
            <LogOut class="menu-icon" />
            <span class="menu-label">ログアウト</span>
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
    UserRoundPlus,
    UserRound,
    LogOut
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

// ページ移動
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

// ログアウト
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

    window.addEventListener(
        "notifications-updated",
        fetchUnreadCount
    )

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

    window.removeEventListener(
        "notifications-updated",
        fetchUnreadCount
    )
})

</script>

<style scoped>


/* =========================
   サイドパネル本体
========================= */

.side-panel {
    position: fixed;
    top: 0;
    left: 0;

    width: var(--sidebar-width);
    height: 100vh;

    display: flex;
    flex-direction: column;
    align-items: stretch;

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
        width 0.25s ease,
        padding 0.25s ease,
        background 0.3s ease,
        border-color 0.3s ease;
}

/* =========================
   ロゴ
========================= */

.logo {
    font-family: 'Roboto Condensed', sans-serif;
    margin: 0 0 45px 0;
    line-height: 0.85;
    white-space: nowrap;

    transform: scaleX(1.12);
    transform-origin: left center;

    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
    transition: 0.25s ease;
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

/* =========================
   メニュー
========================= */

.menu {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.menu-button {
    position: relative;

    width: 100%;
    height: 60px;
    min-width: 0;

    padding: 0 20px;
    box-sizing: border-box;

    display: flex;
    align-items: center;
    justify-content: flex-start;

    border: 1px solid var(--border-color);
    border-radius: 12px;

    background: var(--panel-bg);
    color: var(--text-color);

    font-size: 17px;
    font-weight: 600;
    text-align: left;
    white-space: nowrap;

    cursor: pointer;

    transition:
        background 0.2s ease,
        border-color 0.2s ease,
        transform 0.2s ease;
}

.menu-button:hover {
    border-color: var(--accent-color);

    box-shadow: 0 0 0 3px color-mix(
        in srgb,
        var(--accent-color) 15%,
        transparent
    );

    transform: translateX(4px);
}

.menu-button:active {
    transform: scale(0.98);
}

.menu-label {
    overflow: hidden;
    text-overflow: ellipsis;
    transition: opacity 0.2s ease;
}

/* =========================
   アイコン
========================= */

.menu-icon {
    width: 21px;
    height: 21px;
    flex-shrink: 0;
    margin-right: 10px;
    stroke-width: 2;
}

/* =========================
   未読通知バッジ
========================= */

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

/* =========================
   ログアウト
========================= */

.logout-button {
    margin-top: auto;

    width: 100%;
    min-height: 60px;

    padding: 0 20px;
    box-sizing: border-box;

    display: flex;
    align-items: center;
    justify-content: flex-start;

    border: 1px solid rgba(239, 68, 68, 0.5);
    border-radius: 12px;

    background: rgba(239, 68, 68, 0.12);
    color: #fca5a5;

    font-size: 17px;
    font-weight: 700;
    text-align: left;
    white-space: nowrap;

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

/* =========================
   少し狭いPC
   900px〜1199px
========================= */

@media (min-width: 900px) and (max-width: 1199px) {

    .side-panel {
        padding: 30px 18px;
    }

    .logo {
        transform: scale(0.82);
        transform-origin: left center;
        margin-bottom: 32px;
    }

    .menu {
        gap: 12px;
    }

    .menu-button {
        height: 54px;
        padding: 0 12px;
        font-size: 15px;
    }

    .menu-icon {
        width: 20px;
        height: 20px;
        margin-right: 8px;
    }

    .logout-button {
        min-height: 54px;
        padding: 0 12px;
        font-size: 15px;
    }
}

/* =========================
   ウィンドウ分割・タブレット
   600px〜899px
========================= */

@media (min-width: 600px) and (max-width: 899px) {

    .side-panel {
        padding: 24px 8px;
        align-items: center;
    }

    .logo {
        width: 100%;
        margin-bottom: 32px;
        text-align: center;
        transform: none;
    }

    .logo-main {
        font-size: 30px;
        letter-spacing: -2px;
    }

    .logo-sub {
        display: none;
    }

    .menu {
        width: 100%;
        align-items: center;
        gap: 12px;
    }

    .menu-button {
        width: 50px;
        height: 50px;
        padding: 0;
        justify-content: center;
        border-radius: 13px;
    }

    .menu-label {
        display: none;
    }

    .menu-icon {
        width: 22px;
        height: 22px;
        margin: 0;
    }

    .unread-badge {
        position: absolute;
        top: -5px;
        right: -5px;

        min-width: 18px;
        height: 18px;
        padding: 0 4px;

        font-size: 10px;
    }

    .logout-button {
        width: 50px;
        min-height: 50px;
        padding: 0;
        justify-content: center;
        border-radius: 13px;
    }

    .menu-button:hover {
        transform: scale(1.04);
    }
}

/* =========================
   スマートフォン
   599px以下
========================= */

@media (max-width: 599px) {

    .side-panel {
        padding: 18px 5px;
        align-items: center;
    }

    .logo {
        width: 100%;
        margin-bottom: 25px;
        text-align: center;
        transform: none;
    }

    .logo-main {
        font-size: 25px;
        letter-spacing: -2px;
    }

    .logo-sub {
        display: none;
    }

    .menu {
        width: 100%;
        align-items: center;
        gap: 10px;
    }

    .menu-button {
        width: 44px;
        height: 44px;
        padding: 0;
        justify-content: center;
        border-radius: 11px;
    }

    .menu-label {
        display: none;
    }

    .menu-icon {
        width: 20px;
        height: 20px;
        margin: 0;
    }

    .unread-badge {
        position: absolute;
        top: -4px;
        right: -4px;

        min-width: 17px;
        height: 17px;
        padding: 0 3px;

        font-size: 9px;
    }

    .logout-button {
        width: 44px;
        min-height: 44px;
        padding: 0;
        justify-content: center;
        border-radius: 11px;
    }

    .menu-button:hover {
        transform: scale(1.04);
    }
}

/* =========================
   高さが小さい画面
========================= */

@media (max-height: 650px) {

    .side-panel {
        padding-top: 18px;
        padding-bottom: 18px;
    }

    .logo {
        margin-bottom: 22px;
    }

    .menu {
        gap: 8px;
    }

    .menu-button {
        height: 46px;
    }

    .logout-button {
        min-height: 46px;
    }
}


</style>
