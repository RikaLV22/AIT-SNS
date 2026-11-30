
<template>
  <div class="privacy-settings">

    <!-- ページヘッダー -->
    <header class="page-header">
      <h1>プライバシー・セキュリティ</h1>
      <p>アカウントの公開範囲を管理できます。</p>
    </header>

    <!-- アカウントの公開範囲 -->
    <section class="settings-section">

      <h2>プライバシー</h2>

      <div class="setting-item">

        <div class="setting-info">
          <h3>アカウントを非公開にする</h3>
          <p>
            アカウントを非公開にすると、承認したフォロワーだけが
            投稿を閲覧できるようになります。
          </p>
        </div>

        <!-- ON / OFF スイッチ -->
        <label class="switch">
          <input
            type="checkbox"
            v-model="privateAccount"
            :disabled="loading || saving"
            @change="savePrivacySettings"
          >
          <span class="slider"></span>
        </label>

      </div>

      <p class="privacy-status" v-if="!privateAccount">
        現在、アカウントは公開されています。
      </p>

      <p class="privacy-status" v-else>
        非公開設定が有効になっています。
      </p>

    </section>

    <!-- 保存状態 -->
    <p v-if="message" class="message">
      {{ message }}
    </p>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../api/axios'

// 非公開設定
const privateAccount = ref(false)

// 読み込み・保存状態
const loading = ref(true)
const saving = ref(false)

// メッセージ
const message = ref('')

// 現在のプライバシー設定を取得
const fetchPrivacySettings = async () => {
  try {
    const response = await api.get('/me/privacy_settings')

    privateAccount.value = response.data.private_account

  } catch (error) {
    console.error('プライバシー設定の取得に失敗しました:', error)
    message.value = '設定の取得に失敗しました。'

  } finally {
    loading.value = false
  }
}

// プライバシー設定を保存
const savePrivacySettings = async () => {
  saving.value = true
  message.value = ''

  try {
    await api.patch('/me/privacy_settings', {
      privacy_settings: {
        private_account: privateAccount.value
      }
    })

    message.value = 'プライバシー設定を保存しました。'

  } catch (error) {
    console.error('プライバシー設定の保存に失敗しました:', error)

    // 保存に失敗した場合は元の設定を再取得
    await fetchPrivacySettings()

    message.value = '設定の保存に失敗しました。'

  } finally {
    saving.value = false
  }
}

// ページ表示時に設定を取得
onMounted(() => {
  fetchPrivacySettings()
})
</script>

<style scoped>
.privacy-settings {
  width: 100%;
  color: var(--text-color);
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 24px;
  margin-bottom: 8px;
}

.page-header p {
  color: var(--muted-text-color);
  font-size: 14px;
}

.settings-section {
  margin-bottom: 30px;
}

.settings-section h2 {
  font-size: 18px;
  margin-bottom: 15px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 20px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
}

.setting-info {
  flex: 1;
}

.setting-info h3 {
  font-size: 15px;
  margin-bottom: 8px;
}

.setting-info p {
  font-size: 13px;
  line-height: 1.6;
  color: var(--muted-text-color);
}

/* スイッチ */
.switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 26px;
  flex-shrink: 0;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  inset: 0;
  cursor: pointer;
  background-color: #888;
  border-radius: 30px;
  transition: 0.3s;
}

.slider::before {
  content: "";
  position: absolute;
  width: 20px;
  height: 20px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  border-radius: 50%;
  transition: 0.3s;
}

.switch input:checked + .slider {
  background-color: var(--accent-color);
}

.switch input:checked + .slider::before {
  transform: translateX(22px);
}

.switch input:disabled + .slider {
  opacity: 0.5;
  cursor: not-allowed;
}

.privacy-status {
  margin-top: 12px;
  font-size: 13px;
  color: var(--muted-text-color);
}

.message {
  margin-top: 15px;
  font-size: 13px;
  color: var(--muted-text-color);
}
</style>
