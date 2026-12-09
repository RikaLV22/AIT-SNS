
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')

const router = useRouter()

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

    <h1>ログイン</h1>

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
</template>

<style scoped>
.login-container {
  width: 100%;
  max-width: 460px;
  margin: 0 auto;
  text-align: center;
}

/* ロゴ・キャッチコピー */
.brand-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 35px;
}

.brand-icon {
  width: 90px;
  height: 90px;
  object-fit: contain;
  display: block;
  margin-bottom: 12px;
}

.brand-message {
  margin: 0;
  color: var(--muted-text-color);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 1px;
}

/* ログイン見出し */
.login-container h1 {
  margin-bottom: 24px;
  color: var(--text-color);
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 2px;
  text-shadow: none;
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

/* マウスを合わせたとき */
input:hover {
  border-color: #3b82f6;
  box-shadow:
    0 0 8px rgba(59, 130, 246, 0.7),
    0 0 20px rgba(59, 130, 246, 0.6),
    0 0 35px rgba(59, 130, 246, 0.4),
    0 0 50px rgba(59, 130, 246, 0.25);
}

/* クリックして入力するとき */
input:focus {
  outline: none;
  background: white;
  border: 2px solid #2563eb;
  box-shadow:
    0 0 8px rgba(37, 99, 235, 0.9),
    0 0 20px rgba(37, 99, 235, 0.8),
    0 0 40px rgba(37, 99, 235, 0.65),
    0 0 60px rgba(37, 99, 235, 0.4),
    0 0 80px rgba(37, 99, 235, 0.2);
}

/* ログインボタン */
button {
  width: 100%;
  max-width: 420px;
  height: 60px;
  display: block;
  margin: 16px auto 0;
  border: 1px solid rgba(255,255,255,0.25);
  border-radius: 999px;
  background: linear-gradient(
    135deg,
    #38bdf8,
    #3b82f6,
    #6366f1
  );
  color: white;
  font-size: 21px;
  font-weight: 800;
  letter-spacing: 2px;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow:
    0 8px 24px rgba(59,130,246,0.35),
    inset 0 1px 1px rgba(255,255,255,0.3);
}

/* ホバー */
button:hover {
  transform: translateY(-3px);
  background: linear-gradient(
    135deg,
    #0ea5e9,
    #2563eb,
    #4f46e5
  );
  box-shadow:
    0 12px 30px rgba(59,130,246,0.5),
    inset 0 1px 1px rgba(255,255,255,0.3);
}

/* クリック */
button:active {
  transform: translateY(0) scale(0.97);
  box-shadow:
    0 3px 10px rgba(59,130,246,0.3);
}

/* 新規登録リンク */
.register-link {
  margin-top: 22px;
  text-align: center;
  color: var(--muted-text-color);
  font-size: 15px;
}

.register-link span {
  margin-left: 5px;
  color: #38bdf8;
  font-weight: 700;
  cursor: pointer;
}

.register-link span:hover {
  text-decoration: underline;
}

/* スマートフォン */
@media (max-width: 600px) {
  .login-container {
    max-width: 100%;
  }

  .brand-icon {
    width: 72px;
    height: 72px;
  }

  .brand-message {
    font-size: 14px;
  }

  .brand-area {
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

  .login-container h1 {
    font-size: 26px;
  }

  .register-link {
    font-size: 13px;
  }
}
</style>
