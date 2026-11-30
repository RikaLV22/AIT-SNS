
<template>
  <div class="notification-settings">
    <div class="page-header">
      <h1>通知設定</h1>
      <p>受け取る通知の種類を管理できます。</p>
    </div>

    <section class="settings-section">
      <h2>アクティビティ通知</h2>
      <p class="section-description">
        あなたの投稿やアカウントに関する通知を設定できます。
      </p>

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
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import api from '../../api/axios'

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
.notification-settings {
  width: 100%;
  color: var(--text-color);
}

.page-header {
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 8px;
}

.page-header p,
.section-description {
  color: var(--muted-text-color);
  font-size: 14px;
}

.settings-section h2 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
}

.section-description {
  margin-bottom: 20px;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 0;
  border-bottom: 1px solid var(--border-color);
}

.setting-info h3 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 6px;
}

.setting-info p {
  color: var(--muted-text-color);
  font-size: 13px;
  line-height: 1.5;
}

/* スイッチ */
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

.save-message {
  margin-top: 16px;
  color: var(--muted-text-color);
  font-size: 13px;
}
</style>
