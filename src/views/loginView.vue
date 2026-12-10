
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')

const router = useRouter()

// ホーム画面に埋め込まれているか判定
defineProps({
  embedded: {
    type: Boolean,
    default: false
  }
})

// 新規登録画面へ移動
const goRegister = () => {
  router.push('/register')
}

// ログイン処理
const login = async () => {
  try {
    const response = await fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value
      })
    })

    const data = await response.json()

    if (!response.ok) {
      alert('ログイン失敗')
      return
    }

    localStorage.setItem('token', data.token)

    console.log('保存完了')

    // ログイン成功後、タイムラインへ移動
    router.push('/timeline')

  } catch (err) {
    console.error(err)
    alert('エラーが発生しました')
  }
}
</script>

<template>
  <div
    class="login-page"
    :class="{ 'embedded-login': embedded }"
  >
    <div class="login-container">

      <!-- ロゴ・キャッチコピー -->
      <div class="brand-area">
        <img
          src="/application_icon.png"
          alt="AIT COMMUNITY"
          class="brand-icon"
        />

        <p class="brand-message">
          いま何が起こっているかチェック
        </p>
      </div>

      <!-- ログイン見出し -->
      <p class="login-message">
        AIT Communityにログイン
      </p>

      <!-- メールアドレス -->
      <input
        v-model="email"
        type="email"
        placeholder="メールアドレス（愛知工業大学のメールアドレス）"
      />

      <!-- パスワード -->
      <input
        v-model="password"
        type="password"
        placeholder="パスワード"
        @keyup.enter="login"
      />

      <!-- ログインボタン -->
      <button @click="login">
        ログイン
      </button>

      <!-- 新規登録 -->
      <p class="register-link">
        アカウントをお持ちでないですか？
        <span @click="goRegister">
          新規登録
        </span>
      </p>

    </div>
  </div>
</template>

<style scoped>

/* ログイン画面全体 */
.login-page {
  min-height: 100vh;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  padding: 30px 20px;
  background-color: #ffffff !important;
  color-scheme: light;
}

/* ホーム画面に埋め込む場合 */
.login-page.embedded-login {
  min-height: 0;
  height: 100%;
  padding: 0;
}

/* ログインフォーム */
.login-container {
  width: 100%;
  max-width: 460px;
  margin: 0;
  padding: 40px 30px;
  box-sizing: border-box;
  text-align: center;
  border: 1px solid rgba(128, 128, 128, 0.2);
  border-radius: 24px;
  background-color: #ffffff !important;
}

/* ロゴ・キャッチコピー */
.brand-area {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 14px;
  transform: translateY(20px);
  margin-bottom: 35px;
}

.brand-icon {
  width: 55px;
  height: 55px;
  object-fit: contain;
  display: block;
  margin: 0;
  flex-shrink: 0;
}

.brand-message {
  margin: 0;
  color: #1f2937;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 1px;
}

/* ログイン見出し */
.login-message {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  letter-spacing: 2px;
  text-align: center;
  margin: 0 0 30px;
}

/* 入力欄 */
input {
  width: 100%;
  max-width: 420px;
  height: 60px;
  display: block;
  margin: 12px auto;
  padding: 0 22px;
  box-sizing: border-box;
  border-radius: 16px;
  border: 1px solid #d4d7de;
  background: linear-gradient(180deg, #ffffff, #f7f8fb);
  font-size: 18px;
  color: #262626;
  transition: 0.2s;
  box-shadow:
    inset 0 1px 2px rgba(255,255,255,0.9),
    0 2px 10px rgba(0,0,0,0.03);
}

/* プレースホルダー */
input::placeholder {
  color: #8e8e93;
  font-size: 14px;
}

/* マウスを合わせたとき・入力中 */
input:hover,
input:focus {
  outline: none;
  background: #ffffff;
  border: 1px solid #3b82f6;
  box-shadow: 0 0 4px rgba(59, 130, 246, 0.2);
}

/* ログインボタン */
button {
  width: 100%;
  max-width: 420px;
  height: 60px;
  display: block;
  margin: 16px auto 0;
  border: none;
  border-radius: 999px;
  background: #1877F2;
  color: white;
  font-size: 21px;
  font-weight: 800;
  letter-spacing: 2px;
  cursor: pointer;
  transition: background 0.2s ease;
  box-shadow: none;
}

/* ホバー */
button:hover {
  background: #0056B3;
}

/* クリック */
button:active {
  transform: translateY(0) scale(0.97);
  box-shadow: 0 3px 10px rgba(59,130,246,0.3);
}

/* 新規登録リンク */
.register-link {
  margin-top: 22px;
  text-align: center;
  color: #1f2937;
  font-size: 15px;
}

.register-link span {
  margin-left: 5px;
  color: var(--muted-text-color);
  font-weight: 500;
  cursor: pointer;
}

.register-link span:hover {
  text-decoration: underline;
  color: #374151;
}

/* スマートフォン */
@media (max-width: 600px) {

  .login-container {
    max-width: 100%;
  }

  .brand-icon {
    width: 42px;
    height: 42px;
  }

  .brand-message {
    font-size: 13px;
  }

  .brand-area {
    gap: 10px;
    margin-bottom: 28px;
  }

  input,
  button {
    max-width: 100%;
    height: 56px;
  }

  input {
    font-size: 16px;
    padding: 0 16px;
  }

  input::placeholder {
    font-size: 12px;
  }

  button {
    font-size: 19px;
  }

  .login-message {
    font-size: 18px;
  }

  .register-link {
    font-size: 13px;
  }
}

</style>
