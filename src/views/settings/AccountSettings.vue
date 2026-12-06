
<template>
  <div class="account-settings-page">
    <SidePanel />

    <main class="account-settings">

      <header class="settings-header">
        <button
          class="back-button"
          @click="$router.push('/settings')"
        >
          ← 設定に戻る
        </button>
        <h1>アカウント設定</h1>
        <p>
          メールアドレスやパスワードなど、アカウント情報を管理できます。
        </p>
      </header>

      <!-- メールアドレス変更 -->
      <section class="settings-section">
        <h2>メールアドレス変更</h2>
        <p class="section-description">
          新しいメールアドレスを入力してください。
          変更確認メールを送信します。
        </p>

        <form @submit.prevent="changeEmail">
          <div class="form-group">
            <label for="new-email">新しいメールアドレス</label>
            <input
              id="new-email"
              v-model="emailForm.email"
              type="email"
              placeholder="新しいメールアドレス"
              required
            />
            <small>
              愛知工業大学の対象メールアドレスのみ登録できます。
            </small>
          </div>

          <div class="form-group">
            <label for="email-password">現在のパスワード</label>
            <input
              id="email-password"
              v-model="emailForm.current_password"
              type="password"
              placeholder="現在のパスワード"
              required
            />
          </div>

          <p v-if="emailMessage" class="success-message">
            {{ emailMessage }}
          </p>
          <p v-if="emailError" class="error-message">
            {{ emailError }}
          </p>

          <button type="submit" :disabled="emailLoading">
            {{ emailLoading ? '送信中...' : '確認メールを送信' }}
          </button>
        </form>
      </section>

      <!-- パスワード変更 -->
      <section class="settings-section">
        <h2>パスワード変更</h2>
        <p class="section-description">
          セキュリティ保護のため、現在のパスワードを確認してから変更します。
        </p>

        <form @submit.prevent="changePassword">
          <div class="form-group">
            <label for="current-password">現在のパスワード</label>
            <input
              id="current-password"
              v-model="passwordForm.current_password"
              type="password"
              placeholder="現在のパスワード"
              required
            />
          </div>

          <div class="form-group">
            <label for="new-password">新しいパスワード</label>
            <input
              id="new-password"
              v-model="passwordForm.new_password"
              type="password"
              placeholder="新しいパスワード"
              required
            />
          </div>

          <div class="form-group">
            <label for="confirm-password">新しいパスワード（確認）</label>
            <input
              id="confirm-password"
              v-model="passwordForm.new_password_confirmation"
              type="password"
              placeholder="もう一度入力してください"
              required
            />
          </div>

          <p v-if="passwordMessage" class="success-message">
            {{ passwordMessage }}
          </p>
          <p v-if="passwordError" class="error-message">
            {{ passwordError }}
          </p>

          <button type="submit" :disabled="passwordLoading">
            {{ passwordLoading ? '変更中...' : 'パスワードを変更' }}
          </button>
        </form>
      </section>

      <!-- アカウント削除 -->
      <section class="settings-section danger-section">
        <h2>アカウント削除</h2>
        <p class="section-description">
          アカウントを削除すると、通常のログインや利用ができなくなります。
          この操作は慎重に行ってください。
        </p>

        <form @submit.prevent="deleteAccount">
          <div class="form-group">
            <label for="delete-password">現在のパスワード</label>
            <input
              id="delete-password"
              v-model="deleteForm.current_password"
              type="password"
              placeholder="現在のパスワード"
              required
            />
          </div>

          <div class="form-group">
            <label for="delete-confirmation">
              確認のため「退会する」と入力してください
            </label>
            <input
              id="delete-confirmation"
              v-model="deleteForm.confirmation"
              type="text"
              placeholder="退会する"
              required
            />
          </div>

          <p v-if="deleteError" class="error-message">
            {{ deleteError }}
          </p>

          <button
            type="submit"
            class="delete-button"
            :disabled="deleteLoading"
          >
            {{ deleteLoading ? '削除中...' : 'アカウントを削除' }}
          </button>
        </form>
      </section>

    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api from '../../api/axios'
import SidePanel from '@/components/SidePanel.vue'

// メールアドレス変更用
const emailForm = ref({
  email: '',
  current_password: ''
})

const emailMessage = ref('')
const emailError = ref('')
const emailLoading = ref(false)

// パスワード変更用
const passwordForm = ref({
  current_password: '',
  new_password: '',
  new_password_confirmation: ''
})

const passwordMessage = ref('')
const passwordError = ref('')
const passwordLoading = ref(false)

// アカウント削除用
const deleteForm = ref({
  current_password: '',
  confirmation: ''
})

const deleteError = ref('')
const deleteLoading = ref(false)

// メールアドレス変更
const changeEmail = async () => {
  emailMessage.value = ''
  emailError.value = ''
  emailLoading.value = true

  try {
    const response = await api.post('/me/email_change', {
      user: emailForm.value
    })

    emailMessage.value = response.data.message

    emailForm.value = {
      email: '',
      current_password: ''
    }
  } catch (error) {
    emailError.value =
      error.response?.data?.error ||
      error.response?.data?.errors?.join('、') ||
      'メールアドレスの変更申請に失敗しました'
  } finally {
    emailLoading.value = false
  }
}

// パスワード変更
const changePassword = async () => {
  passwordMessage.value = ''
  passwordError.value = ''
  passwordLoading.value = true

  try {
    const response = await api.post('/me/change_password', {
      user: passwordForm.value
    })

    passwordMessage.value = response.data.message

    passwordForm.value = {
      current_password: '',
      new_password: '',
      new_password_confirmation: ''
    }
  } catch (error) {
    passwordError.value =
      error.response?.data?.error ||
      error.response?.data?.errors?.join('、') ||
      'パスワードの変更に失敗しました'
  } finally {
    passwordLoading.value = false
  }
}

// アカウント削除
const deleteAccount = async () => {
  deleteError.value = ''

  if (!window.confirm('本当にアカウントを削除しますか？')) {
    return
  }

  deleteLoading.value = true

  try {
    await api.post('/me/delete_account', {
      user: deleteForm.value
    })

    // ログイン情報を削除
    localStorage.removeItem('token')

    // ログイン画面へ移動
    window.location.href = '/login'

  } catch (error) {
    deleteError.value =
      error.response?.data?.error ||
      error.response?.data?.errors?.join('、') ||
      'アカウントの削除に失敗しました'
  } finally {
    deleteLoading.value = false
  }
}
</script>

<style scoped>
/* =========================
   ページ全体
========================= */

.account-settings-page {
  min-height: 100vh;
  background: var(--bg-color);
  color: var(--text-color);
}
.back-button {
    display: inline-flex;
    align-items: center;
    gap: 6px;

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

@media (max-width: 599px) {
    .back-button {
        margin-bottom: 18px;
        padding: 8px 12px;
        font-size: 12px;
    }
}

/* =========================
   メインコンテンツ
========================= */

.account-settings {
  margin-left: var(--sidebar-width);
  width: calc(100% - var(--sidebar-width));
  min-height: 100vh;

  padding: 35px 40px 50px;
  box-sizing: border-box;

  transition:
    margin-left 0.25s ease,
    width 0.25s ease,
    padding 0.25s ease;
}

/* =========================
   ヘッダー
========================= */

.settings-header {
  max-width: 850px;
  margin: 0 auto 30px;
}

.settings-header h1 {
  margin: 0 0 8px;
  font-size: 24px;
}

.settings-header p,
.section-description {
  color: var(--muted-text-color);
  font-size: 14px;
  line-height: 1.7;
}

/* =========================
   各設定セクション
========================= */

.settings-section {
  width: 100%;
  max-width: 850px;

  margin: 0 auto;
  padding: 24px 0;

  border-top: 1px solid var(--border-color);
}

.settings-section h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

.section-description {
  margin-bottom: 20px;
}

/* =========================
   フォーム
========================= */

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
}

.form-group input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;

  padding: 12px 14px;

  border: 1px solid var(--border-color);
  border-radius: 8px;

  background: var(--panel-bg);
  color: var(--text-color);

  font-size: 14px;
  outline: none;
}

.form-group input:focus {
  border-color: var(--accent-color);
}

.form-group small {
  color: var(--muted-text-color);
  font-size: 12px;
  line-height: 1.5;
}

/* =========================
   ボタン
========================= */

.settings-section button {
  max-width: 100%;
  padding: 11px 20px;

  border: none;
  border-radius: 8px;

  background: var(--accent-color);
  color: white;

  font-size: 14px;
  font-weight: 600;

  cursor: pointer;
  transition: opacity 0.2s;
}

.settings-section button:hover:not(:disabled) {
  opacity: 0.85;
}

.settings-section button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* =========================
   メッセージ
========================= */

.success-message {
  margin-bottom: 14px;
  color: #22a06b;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.error-message {
  margin-bottom: 14px;
  color: #e5484d;
  font-size: 13px;
  overflow-wrap: anywhere;
}

/* =========================
   アカウント削除
========================= */

.danger-section {
  margin-top: 10px;
}

.danger-section h2 {
  color: #e5484d;
}

.settings-section .delete-button {
  background: #d9363e;
}

.settings-section .delete-button:hover:not(:disabled) {
  background: #b92b32;
}

/* =========================
   少し狭いPC
   900px〜1199px
========================= */

@media (min-width: 900px) and (max-width: 1199px) {
  .account-settings {
    padding: 30px 30px 40px;
  }
}

/* =========================
   ウィンドウ分割・タブレット
   600px〜899px
========================= */

@media (min-width: 600px) and (max-width: 899px) {
  .account-settings {
    padding: 25px 24px 35px;
  }

  .settings-header {
    margin-bottom: 24px;
  }

  .settings-header h1 {
    font-size: 21px;
  }

  .settings-section {
    padding: 20px 0;
  }

  .settings-section h2 {
    font-size: 17px;
  }

  .section-description {
    font-size: 13px;
  }
}

/* =========================
   スマートフォン
   599px以下
========================= */

@media (max-width: 599px) {
  .account-settings {
    padding: 22px 16px 30px;
  }

  .settings-header {
    margin-bottom: 22px;
  }

  .settings-header h1 {
    font-size: 19px;
  }

  .settings-header p,
  .section-description {
    font-size: 12px;
  }

  .settings-section {
    padding: 18px 0;
  }

  .settings-section h2 {
    font-size: 16px;
  }

  .section-description {
    margin-bottom: 16px;
  }

  .form-group {
    gap: 7px;
    margin-bottom: 15px;
  }

  .form-group label {
    font-size: 13px;
  }

  .form-group input {
    padding: 11px 12px;
    font-size: 13px;
  }

  .settings-section button {
    width: 100%;
    padding: 12px 14px;
    font-size: 13px;
  }
}
</style>
