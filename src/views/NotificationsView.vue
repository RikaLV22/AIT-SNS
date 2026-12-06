<template>
  <div class="notifications-page">
    <SidePanel />

    <main class="notifications-content">
      <!-- ヘッダー -->
      <header class="notifications-header">
        <button class="back-button" @click="goTimeline">
          ←
        </button>

        <div>
          <h1>通知</h1>
          <span class="notification-count">
            未読 {{ unreadCount }} 件
          </span>
        </div>
      </header>
      

      <!-- 通知一覧 -->
      <section class="notification-list">
        <div v-if="loading" class="empty-message">
          通知を読み込んでいます...
        </div>

        <div v-else-if="errorMessage" class="empty-message">
          <p>{{ errorMessage }}</p>
          <button class="retry-button" @click="fetchNotifications">
            再読み込み
          </button>
        </div>

        <div
          v-else-if="notifications.length === 0"
          class="empty-message"
        >
          <div class="empty-icon">🔔</div>
          <h2>通知はありません</h2>
          <p>新しい通知が届くと、ここに表示されます。</p>
        </div>

        <article
          v-for="notification in notifications"
          :key="notification.id"
          class="notification-item"
          :class="{ unread: !notification.read }"
        >
          <div class="notification-icon">
            {{ getNotificationIcon(notification.notification_type) }}
          </div>

          <div class="notification-body">
            <div class="notification-header">
              <button
                class="actor-name"
                @click="goProfile(notification.actor.id)"
              >
                {{ notification.actor.name }}
              </button>

              <span class="notification-date">
                {{ formatDate(notification.created_at) }}
              </span>
            </div>

            <p class="notification-message">
              {{ notification.message }}
            </p>

            <div class="notification-actions">
              <button
                v-if="!notification.read"
                class="action-button"
                @click="markAsRead(notification)"
              >
                既読にする
              </button>

              <button
                v-if="notification.tweet_id"
                class="action-button"
                @click="goTimeline"
              >
                タイムラインを見る
              </button>

              <button
                class="delete-button"
                @click="deleteNotification(notification.id)"
              >
                削除
              </button>
            </div>
          </div>

          <div
            v-if="!notification.read"
            class="unread-indicator"
          ></div>
        </article>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue"
import { useRouter } from "vue-router"
import SidePanel from "@/components/SidePanel.vue"
import api from "@/api/axios"
import createCable from "@/cable"

const router = useRouter()

const notifications = ref([])
const loading = ref(false)
const errorMessage = ref("")

// 未読件数
const unreadCount = computed(() => {
  return notifications.value.filter(
    notification => !notification.read
  ).length
})

// 通知一覧を取得
const fetchNotifications = async (silent = false) => {
  if (!silent) {
    loading.value = true
  }

  errorMessage.value = ""

  try {
    const response = await api.get("/me/notifications")
    notifications.value = response.data

  } catch (error) {
    console.error("通知取得エラー:", error)

    if (!silent) {
      errorMessage.value =
        error.response?.data?.error ||
        "通知の取得に失敗しました"
    }

  } finally {
    if (!silent) {
      loading.value = false
    }
  }
}

// 通知を既読にする
const markAsRead = async (notification) => {
  if (notification.read) return

  try {
    await api.patch(
      `/me/notifications/${notification.id}/read`
    )

    notification.read = true

    // SidePanelの未読件数も更新
    window.dispatchEvent(new Event("notifications-updated"))

  } catch (error) {
    console.error("既読処理エラー:", error)
    alert("通知を既読にできませんでした")
  }
}

// 通知を削除
const deleteNotification = async (id) => {
  const confirmed = window.confirm(
    "この通知を削除しますか？"
  )

  if (!confirmed) return

  try {
    await api.delete(`/me/notifications/${id}`)

    notifications.value = notifications.value.filter(
      notification => notification.id !== id
    )

    // SidePanelの未読件数も更新
    window.dispatchEvent(new Event("notifications-updated"))

  } catch (error) {
    console.error("通知削除エラー:", error)
    alert("通知を削除できませんでした")
  }
}

// 通知の種類ごとのアイコン
const getNotificationIcon = (type) => {
  const icons = {
    like: "♥",
    repost: "🔁",
    reply: "💬",
    follow: "👤",
    follow_request: "📩",
    follow_accepted: "✓"
  }

  return icons[type] || "🔔"
}

// 日付表示
const formatDate = (date) => {
  if (!date) return ""

  return new Date(date).toLocaleString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  })
}

// プロフィールへ移動
const goProfile = (userId) => {
  router.push(`/users/${userId}`)
}

// タイムラインへ移動
const goTimeline = () => {
  router.push("/timeline")
}

// ActionCable
let cable = null
let notificationSubscription = null

onMounted(() => {
  // 最初に通知一覧を取得
  fetchNotifications()

  // WebSocket接続
  cable = createCable()

  if (!cable) return

  // 通知チャンネルを購読
  notificationSubscription = cable.subscriptions.create(
    { channel: "NotificationChannel" },
    {
      connected() {
        console.log("通知ページ：通知チャンネル接続成功")
      },

      received(data) {
        console.log("新しい通知を受信:", data)

        // 通知を受信したら最新一覧を取得
        fetchNotifications(true)
      }
    }
  )
})

// 画面を離れたときに接続を解除
onUnmounted(() => {
  if (notificationSubscription) {
    notificationSubscription.unsubscribe()
  }

  if (cable) {
    cable.disconnect()
  }
})
</script>

<style scoped>

/* ページ全体 */
.notifications-page {
  min-height: 100vh;
  background: var(--bg-color);
  color: var(--text-color);
}

/* メインコンテンツ */
.notifications-content {
  margin-left: var(--sidebar-width);
  width: calc(100% - var(--sidebar-width));
  min-height: 100vh;
  border-left: 1px solid var(--border-color);
  box-sizing: border-box;
}

/* ヘッダー */
.notifications-header {
  position: sticky;
  top: 0;
  z-index: 100;

  min-height: 70px;
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 0 20px;

  background: var(--bg-color);
  border-bottom: 1px solid var(--border-color);
}

.notifications-header h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
}

.notification-count {
  font-size: 13px;
  color: var(--muted-text-color);
}

/* 戻るボタン */
.back-button {
  width: 40px;
  height: 40px;
  flex-shrink: 0;

  border: none;
  border-radius: 50%;

  background: transparent;
  color: var(--text-color);

  font-size: 25px;
  cursor: pointer;
}

.back-button:hover {
  background: var(--border-color);
}

/* 通知一覧 */
.notification-list {
  min-height: 300px;
  width: 100%;
  box-sizing: border-box;
}

.notification-item {
  position: relative;

  display: flex;
  align-items: flex-start;
  gap: 16px;

  padding: 22px 25px;

  border-bottom: 1px solid var(--border-color);

  transition: background 0.2s;
}

.notification-item:hover {
  background: var(--panel-bg);
}

/* 未読通知 */
.notification-item.unread {
  background: color-mix(
    in srgb,
    var(--accent-color) 9%,
    var(--bg-color)
  );
}

/* 通知アイコン */
.notification-icon {
  flex-shrink: 0;

  width: 42px;
  height: 42px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 50%;

  background: var(--panel-bg);
  color: var(--text-color);

  font-size: 19px;
}

/* 通知本文 */
.notification-body {
  flex: 1;
  min-width: 0;
}

.notification-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.actor-name {
  padding: 0;
  border: none;
  background: transparent;

  color: var(--text-color);

  font-weight: bold;
  cursor: pointer;
}

.actor-name:hover {
  text-decoration: underline;
}

.notification-date {
  color: var(--muted-text-color);
  font-size: 12px;
}

.notification-message {
  margin: 10px 0;

  color: var(--text-color);

  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

/* 操作ボタン */
.notification-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.action-button,
.delete-button,
.retry-button {
  padding: 7px 14px;

  border: 1px solid var(--border-color);
  border-radius: 999px;

  background: var(--panel-bg);
  color: var(--text-color);

  font-size: 12px;
  cursor: pointer;
  transition: 0.2s;
}

.action-button:hover,
.retry-button:hover {
  border-color: var(--accent-color);
}

.delete-button {
  color: #e57373;
}

.delete-button:hover {
  background: rgba(239, 68, 68, 0.1);
  border-color: #e57373;
}

/* 未読マーク */
.unread-indicator {
  position: absolute;
  top: 28px;
  right: 15px;

  width: 8px;
  height: 8px;

  border-radius: 50%;
  background: var(--accent-color);
}

/* 通知がない場合 */
.empty-message {
  padding: 70px 30px;
  text-align: center;
  color: var(--muted-text-color);
  overflow-wrap: anywhere;
}

.empty-message h2 {
  color: var(--text-color);
  font-size: 20px;
}

.empty-message p {
  font-size: 14px;
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 15px;
}

/* タブレット */
@media (max-width: 900px) {
  .notifications-header {
    padding: 0 16px;
  }

  .notification-item {
    padding: 20px 18px;
  }
}

/* スマートフォン */
@media (max-width: 600px) {
  .notifications-header {
    min-height: 64px;
    gap: 10px;
    padding: 0 12px;
  }

  .notifications-header h1 {
    font-size: 18px;
  }

  .notification-count {
    font-size: 11px;
  }

  .back-button {
    width: 36px;
    height: 36px;
    font-size: 23px;
  }

  .notification-item {
    padding: 18px 12px;
    gap: 10px;
  }

  .notification-icon {
    width: 36px;
    height: 36px;
    font-size: 16px;
  }

  .notification-header {
    gap: 6px;
  }

  .actor-name {
    font-size: 13px;
  }

  .notification-date {
    font-size: 11px;
  }

  .notification-message {
    font-size: 13px;
  }

  .notification-actions {
    gap: 7px;
  }

  .action-button,
  .delete-button,
  .retry-button {
    padding: 7px 10px;
    font-size: 11px;
  }

  .unread-indicator {
    top: 22px;
    right: 8px;
    width: 7px;
    height: 7px;
  }

  .empty-message {
    padding: 55px 18px;
  }

  .empty-message h2 {
    font-size: 18px;
  }

  .empty-message p {
    font-size: 13px;
  }
}

</style>