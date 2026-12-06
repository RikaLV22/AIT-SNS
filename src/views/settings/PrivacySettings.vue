
<template>
  <div class="privacy-settings-page">
    <SidePanel />

    <main class="privacy-settings">

      <!-- 設定一覧へ戻る -->
      <button
        class="back-button"
        @click="router.push('/settings')"
      >
        ← 設定に戻る
      </button>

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

    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../api/axios'
import SidePanel from '@/components/SidePanel.vue'

const router = useRouter()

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
/* =========================
   ページ全体
========================= */

.privacy-settings-page {
  min-height: 100vh;
  background: var(--bg-color);
  color: var(--text-color);
}

/* =========================
   メインコンテンツ
========================= */

.privacy-settings {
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
  margin: 0 auto 30px;
}

.page-header h1 {
  font-size: 24px;
  margin: 0 0 8px;
}

.page-header p {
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
  margin: 0 auto 30px;
}

.settings-section h2 {
  font-size: 18px;
  margin: 0 0 15px;
}

/* =========================
   設定項目
========================= */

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
  min-width: 0;
}

.setting-info h3 {
  font-size: 15px;
  margin: 0 0 8px;
}

.setting-info p {
  font-size: 13px;
  line-height: 1.6;
  color: var(--muted-text-color);
  margin: 0;
  overflow-wrap: anywhere;
}

/* =========================
   ON / OFF スイッチ
========================= */

.switch {
  position: relative;
  display: inline-block;

  width: 48px;
  height: 26px;

  flex-shrink: 0;
}

.switch input {
  position: absolute;
  opacity: 0;

  width: 48px;
  height: 26px;

  margin: 0;
  cursor: pointer;
  z-index: 2;
}

.slider {
  position: absolute;
  inset: 0;

  cursor: pointer;
  background-color: var(--border-color);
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

.switch input:focus-visible + .slider {
  outline: 2px solid var(--accent-color);
  outline-offset: 3px;
}

/* =========================
   公開状態・保存メッセージ
========================= */

.privacy-status {
  margin-top: 12px;
  font-size: 13px;
  color: var(--muted-text-color);
}

.message {
  max-width: 900px;
  margin: 15px auto 0;
  font-size: 13px;
  color: var(--muted-text-color);
}

/* =========================
   少し狭いPC
   900px〜1199px
========================= */

@media (min-width: 900px) and (max-width: 1199px) {
  .privacy-settings {
    padding: 30px;
  }
}

/* =========================
   ウィンドウ分割・タブレット
   600px〜899px
========================= */

@media (min-width: 600px) and (max-width: 899px) {
  .privacy-settings {
    padding: 25px 24px;
  }

  .page-header {
    margin-bottom: 25px;
  }

  .page-header h1 {
    font-size: 21px;
  }

  .settings-section h2 {
    font-size: 17px;
  }

  .setting-item {
    gap: 14px;
    padding: 18px 0;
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
  .privacy-settings {
    padding: 22px 16px 30px;
  }

  .back-button {
    margin-bottom: 18px;
    padding: 8px 12px;
    font-size: 12px;
  }

  .page-header {
    margin-bottom: 22px;
  }

  .page-header h1 {
    font-size: 19px;
  }

  .page-header p {
    font-size: 12px;
  }

  .settings-section h2 {
    font-size: 16px;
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

  .privacy-status,
  .message {
    font-size: 12px;
  }
}
</style>
