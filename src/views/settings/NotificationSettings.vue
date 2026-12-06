
<template>
  <div class="notification-settings-page">
    <SidePanel />

    <main class="notification-settings">

      <!-- 設定一覧へ戻る -->
      <button
        class="back-button"
        @click="router.push('/settings')"
      >
        ← 設定に戻る
      </button>

      <header class="page-header">
        <h1>通知設定</h1>
        <p>受け取る通知の種類を管理できます。</p>
      </header>

      <section class="settings-section">
        <h2>アクティビティ通知</h2>
        <p class="section-description">
          あなたの投稿やアカウントに関する通知を設定できます。
        </p>

        <!-- いいね -->
        <div class="setting-item">
          <div class="setting-info">
            <h3>いいね</h3>
            <p>あなたの投稿にいいねが付いたとき</p>
          </div>

          <label class="switch">
            <input
              type="checkbox"
              v-model="notifications.like"
              @change="saveNotificationSettings"
              :disabled="!isLoaded || isSaving"
            />
            <span class="slider"></span>
          </label>
        </div>

        <!-- リポスト -->
        <div class="setting-item">
          <div class="setting-info">
            <h3>リポスト</h3>
            <p>あなたの投稿がリポストされたとき</p>
          </div>

          <label class="switch">
            <input
              type="checkbox"
              v-model="notifications.repost"
              @change="saveNotificationSettings"
              :disabled="!isLoaded || isSaving"
            />
            <span class="slider"></span>
          </label>
        </div>

        <!-- 返信 -->
        <div class="setting-item">
          <div class="setting-info">
            <h3>返信</h3>
            <p>あなたの投稿に返信があったとき</p>
          </div>

          <label class="switch">
            <input
              type="checkbox"
              v-model="notifications.reply"
              @change="saveNotificationSettings"
              :disabled="!isLoaded || isSaving"
            />
            <span class="slider"></span>
          </label>
        </div>

        <!-- 新しいフォロワー -->
        <div class="setting-item">
          <div class="setting-info">
            <h3>新しいフォロワー</h3>
            <p>新しいユーザーにフォローされたとき</p>
          </div>

          <label class="switch">
            <input
              type="checkbox"
              v-model="notifications.follow"
              @change="saveNotificationSettings"
              :disabled="!isLoaded || isSaving"
            />
            <span class="slider"></span>
          </label>
        </div>

        <p v-if="saveMessage" class="save-message">
          {{ saveMessage }}
        </p>
      </section>

    </main>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../api/axios'
import SidePanel from '@/components/SidePanel.vue'

const router = useRouter()

// 通知設定の状態
const notifications = reactive({
  like: true,
  repost: true,
  reply: true,
  follow: true
})

// 読み込み・保存状態
const isLoaded = ref(false)
const isSaving = ref(false)
const saveMessage = ref('')

// ページを開いたときに通知設定を取得
const fetchNotificationSettings = async () => {
  try {
    const response = await api.get('/me/notification_settings')

    notifications.like = response.data.notify_like
    notifications.repost = response.data.notify_repost
    notifications.reply = response.data.notify_reply
    notifications.follow = response.data.notify_follow

    isLoaded.value = true
  } catch (error) {
    console.error('通知設定の取得に失敗しました:', error)
    saveMessage.value = '通知設定を取得できませんでした。'
  }
}

// 通知設定を保存
const saveNotificationSettings = async () => {
  if (isSaving.value) return

  isSaving.value = true
  saveMessage.value = ''

  try {
    await api.patch('/me/notification_settings', {
      notification_settings: {
        notify_like: notifications.like,
        notify_repost: notifications.repost,
        notify_reply: notifications.reply,
        notify_follow: notifications.follow
      }
    })

    saveMessage.value = '通知設定を保存しました。'
  } catch (error) {
    console.error('通知設定の保存に失敗しました:', error)
    saveMessage.value = '通知設定の保存に失敗しました。'
  } finally {
    isSaving.value = false
  }
}

// コンポーネント表示時に実行
onMounted(() => {
  fetchNotificationSettings()
})
</script>

<style scoped>
/* =========================
   ページ全体
========================= */

.notification-settings-page {
  min-height: 100vh;
  background: var(--bg-color);
  color: var(--text-color);
}

/* =========================
   メインコンテンツ
========================= */

.notification-settings {
  margin-left: var(--sidebar-width);
  width: calc(100% - var(--sidebar-width));
  min-height: 100vh;

  padding: 35px 40px 50px;
  box-sizing: border-box;

  border-left: 1px solid var(--border-color);

  transition:
    margin-left 0.25s ease,
    width 0.25s ease,
    padding 0.25s ease;
}

/* =========================
   戻るボタン
========================= */

.back-button {
  display: inline-flex;
  align-items: center;

  margin-bottom: 24px;
  padding: 9px 14px;

  border: 1px solid var(--border-color);
  border-radius: 8px;

  background: var(--panel-bg);
  color: var(--text-color);

  font-size: 14px;
  cursor: pointer;
  transition: 0.2s;
}

.back-button:hover {
  background: var(--border-color);
}

/* =========================
   ヘッダー
========================= */

.page-header {
  max-width: 900px;
  margin: 0 auto 32px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px;
}

.page-header p,
.section-description {
  color: var(--muted-text-color);
  font-size: 14px;
  line-height: 1.7;
}

/* =========================
   設定セクション
========================= */

.settings-section {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}

.settings-section h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px;
}

.section-description {
  margin-bottom: 20px;
}

/* =========================
   各通知項目
========================= */

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  padding: 20px 0;
  border-bottom: 1px solid var(--border-color);
}

.setting-info {
  flex: 1;
  min-width: 0;
}

.setting-info h3 {
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 6px;
}

.setting-info p {
  color: var(--muted-text-color);
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
}

/* =========================
   ON/OFFスイッチ
========================= */

.switch {
  position: relative;
  display: inline-block;

  width: 46px;
  height: 26px;

  flex-shrink: 0;
}

.switch input {
  position: absolute;
  opacity: 0;

  width: 46px;
  height: 26px;

  margin: 0;
  cursor: pointer;
  z-index: 2;
}

.switch input:disabled {
  cursor: not-allowed;
}

.slider {
  position: absolute;
  inset: 0;

  cursor: pointer;
  background: var(--border-color);
  border-radius: 30px;

  transition: 0.25s;
}

.slider::before {
  content: "";

  position: absolute;
  width: 20px;
  height: 20px;

  left: 3px;
  top: 3px;

  background: white;
  border-radius: 50%;

  transition: 0.25s;
}

.switch input:checked + .slider {
  background: var(--accent-color);
}

.switch input:checked + .slider::before {
  transform: translateX(20px);
}

.switch input:focus-visible + .slider {
  outline: 2px solid var(--accent-color);
  outline-offset: 3px;
}

/* =========================
   保存メッセージ
========================= */

.save-message {
  margin-top: 16px;
  color: var(--muted-text-color);
  font-size: 13px;
}

/* =========================
   少し狭いPC
   900px〜1199px
========================= */

@media (min-width: 900px) and (max-width: 1199px) {
  .notification-settings {
    padding: 30px;
  }
}

/* =========================
   ウィンドウ分割・タブレット
   600px〜899px
========================= */

@media (min-width: 600px) and (max-width: 899px) {
  .notification-settings {
    padding: 25px 24px;
  }

  .page-header {
    margin-bottom: 26px;
  }

  .page-header h1 {
    font-size: 21px;
  }

  .settings-section h2 {
    font-size: 17px;
  }

  .setting-item {
    padding: 17px 0;
  }

  .setting-info h3 {
    font-size: 14px;
  }

  .setting-info p {
    font-size: 12px;
  }
}

/* =========================
   スマートフォン
   599px以下
========================= */

@media (max-width: 599px) {
  .notification-settings {
    padding: 22px 16px 30px;
  }

  .back-button {
    margin-bottom: 18px;
    padding: 8px 12px;
    font-size: 12px;
  }

  .page-header {
    margin-bottom: 24px;
  }

  .page-header h1 {
    font-size: 19px;
  }

  .page-header p,
  .section-description {
    font-size: 12px;
  }

  .settings-section h2 {
    font-size: 16px;
  }

  .section-description {
    margin-bottom: 14px;
  }

  .setting-item {
    gap: 10px;
    padding: 16px 0;
  }

  .setting-info h3 {
    font-size: 13px;
  }

  .setting-info p {
    font-size: 11px;
  }

  .switch {
    width: 42px;
    height: 24px;
  }

  .switch input {
    width: 42px;
    height: 24px;
  }

  .slider::before {
    width: 18px;
    height: 18px;
  }

  .switch input:checked + .slider::before {
    transform: translateX(18px);
  }

  .save-message {
    font-size: 12px;
  }
}
</style>
