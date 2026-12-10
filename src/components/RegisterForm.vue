
<template>
  <div class="register-container">

   <!-- ヘッダー -->
   <div class="brand-area">
   <img
      src="/application_icon.png"
      alt="AIT COMMUNITY"
      class="brand-icon"
   />
   </div>

    <!-- 見出し -->
    <div class="heading-area">
      <h2 class="title">AIT COMMUNITYに新規登録</h2>
      <p class="sub-title">
        必要な情報を入力して、アカウントを作成しましょう。
      </p>
    </div>

    <!-- 登録フォーム -->
    <div class="form-area">

      <!-- メールアドレス -->
      <div class="form-group">
        <label>メールアドレス</label>
        <input
          v-model="email"
          type="email"
          placeholder="大学のメールアドレス"
        >
        <p class="help-text">
          大学のメールアドレスを入力してください。
        </p>
      </div>

      <!-- パスワード -->
      <div class="form-group">
        <label>パスワード</label>
        <input
          v-model="password"
          type="password"
          placeholder="パスワード"
        >
      </div>

      <!-- パスワード確認 -->
      <div class="form-group">
        <label>パスワード（確認）</label>
        <input
          v-model="password_confirmation"
          type="password"
          placeholder="パスワードを再入力"
        >
      </div>

      <!-- 誕生日 -->
      <div class="form-group">
        <label>生年月日</label>

        <div class="birthday-selects">
          <select v-model="birthYear" required>
            <option value="" disabled>年</option>
            <option
              v-for="year in years"
              :key="year"
              :value="String(year)"
            >
              {{ year }}年
            </option>
          </select>

          <select v-model="birthMonth" required>
            <option value="" disabled>月</option>
            <option
              v-for="month in 12"
              :key="month"
              :value="String(month)"
            >
              {{ month }}月
            </option>
          </select>

          <select v-model="birthDay" required>
            <option value="" disabled>日</option>
            <option
              v-for="day in days"
              :key="day"
              :value="String(day)"
            >
              {{ day }}日
            </option>
          </select>
        </div>
      </div>

      <!-- 名前 -->
      <div class="form-group">
        <label>名前</label>
        <input
          v-model="name"
          type="text"
          placeholder="氏名"
        >
      </div>

      <!-- ユーザー名 -->
      <div class="form-group">
        <label>ユーザー名</label>
        <input
          v-model="username"
          type="text"
          placeholder="ユーザー名"
        >
      </div>

      <!-- 学年 -->
      <div class="form-group">
        <label>学年</label>
        <select v-model="grade" required>
          <option value="" disabled>学年を選択</option>
          <option value="1">1年</option>
          <option value="2">2年</option>
          <option value="3">3年</option>
          <option value="4">4年</option>
        </select>
      </div>

      <!-- 登録ボタン -->
      <button @click="register">
        登録する
      </button>

    </div>

    <!-- ログインリンク -->
    <p class="login-link">
      すでにアカウントをお持ちですか？
      <span @click="goLogin">ログイン</span>
    </p>

  </div>
</template>

<script setup>
import { ref, computed } from "vue"
import { useRouter } from "vue-router"
import api from "@/api/axios.js"

const name = ref("")
const username = ref("")
const email = ref("")
const password = ref("")
const password_confirmation = ref("")
const grade = ref("")

// 誕生日
const birthYear = ref("")
const birthMonth = ref("")
const birthDay = ref("")

const router = useRouter()

// 年の選択肢（今年から100年前まで）
const currentYear = new Date().getFullYear()

const years = Array.from(
  { length: 101 },
  (_, i) => currentYear - i
)

// 月の日数を計算
const days = computed(() => {
  if (!birthYear.value || !birthMonth.value) {
    return 31
  }

  return new Date(
    Number(birthYear.value),
    Number(birthMonth.value),
    0
  ).getDate()
})

// 月や年を変更したとき、存在しない日付をリセット
import { watch } from "vue"

watch([birthYear, birthMonth], () => {
  if (Number(birthDay.value) > days.value) {
    birthDay.value = ""
  }
})

// 新規登録処理
const register = async () => {
  try {
    // 誕生日をYYYY-MM-DD形式にする
    const birthday =
      birthYear.value && birthMonth.value && birthDay.value
        ? `${birthYear.value}-${birthMonth.value.padStart(2, "0")}-${birthDay.value.padStart(2, "0")}`
        : ""

    const response = await api.post(
      "http://localhost:3000/users",
      {
        user: {
          name: name.value,
          username: username.value,
          email: email.value,
          password: password.value,
          password_confirmation: password_confirmation.value,
          grade: grade.value,
          birthday: birthday,
        }
      }
    )

    alert(response.data.message)

    router.push("/login")

  } catch (error) {
    if (error.response) {
      if (error.response.data.errors) {
        alert(error.response.data.errors.join("\n"))
      } else if (error.response.data.error) {
        alert(error.response.data.error)
      }
    } else {
      alert("サーバーに接続できませんでした。")
    }

    console.error(error)
  }
}

// ログイン画面へ移動
const goLogin = () => {
  router.push("/login")
}
</script>


<style scoped>

/* 全体 */
.register-container {
  position: relative;
  isolation: isolate;

  min-height: 100vh;
  width: 100%;
  box-sizing: border-box;

  display: flex;
  flex-direction: column;
  align-items: center;

  background: #ffffff !important;
  color: #111111;
  color-scheme: light;

  padding: 45px 20px 60px;
}

/* 画面全体の背景を白に固定 */
.register-container::before {
  content: "";
  position: fixed;
  inset: 0;
  background: #ffffff;
  z-index: -1;
}

/* ヘッダー */
.brand-area {
  width: 100%;
  max-width: 608px;
  margin-bottom: 24px;
}

.brand-icon {
  width: 45px;
  height: 45px;
  object-fit: contain;
  display: block;
}

.brand-message {
  margin: 0;
  color: #1877F2;
  font-size: 23px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

/* 見出し */
.heading-area {
  width: 100%;
  max-width: 608px;
  margin-bottom: 28px;
}

.title {
  color: #111111;
  font-size: 25px;
  font-weight: 700;
  margin: 0 0 8px;
}

.sub-title {
  color: #262626;
  font-size: 15px;
  line-height: 1.5;
  margin: 0;
}

/* フォーム */
.form-area {
  width: 100%;
  max-width: 608px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.form-group {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.form-group label {
  color: #111111;
  font-size: 17px;
  font-weight: 600;
}

/* 入力欄・選択欄 */
input,
select {
  width: 100%;
  height: 65px;
  box-sizing: border-box;

  padding: 0 18px;

  border: 1px solid #d1d5db;
  border-radius: 17px;

  background: #ffffff;
  color: #262626;

  font-size: 16px;
  font-weight: 500;

  outline: none;
  transition: border-color 0.2s;
}

input::placeholder {
  color: #777b80;
}

input:focus,
select:focus {
  border-color: #1877F2;
  outline: none;
}

/* 説明文 */
.help-text {
  color: #555555;
  font-size: 13px;
  margin: 0;
}

/* 誕生日 */
.birthday-selects {
  display: flex;
  gap: 16px;
  width: 100%;
}

.birthday-selects select {
  flex: 1;
  min-width: 0;
  cursor: pointer;
  color: #777b80;
}

.birthday-selects select:valid {
  color: #262626;
}

/* 学年 */
.form-group > select {
  cursor: pointer;
}

/* 登録ボタン */
button {
  width: 100%;
  height: 58px;

  margin-top: 8px;

  border: none;
  border-radius: 12px;

  background: #1877F2;
  color: #ffffff;

  font-size: 18px;
  font-weight: 700;

  cursor: pointer;
  transition: background 0.2s;
}

button:hover {
  background: #0056B3;
}

button:active {
  transform: scale(0.98);
}

/* ログインリンク */
.login-link {
  margin-top: 30px;
  color: #4b5563;
  font-size: 14px;
  text-align: center;
}

.login-link span {
  margin-left: 5px;
  color: #1877F2;
  font-weight: 600;
  cursor: pointer;
}

.login-link span:hover {
  color: #0056B3;
  text-decoration: underline;
}

/* 選択欄のプレースホルダー */
select:invalid {
  color: #777b80;
}

/* 選択後の文字色 */
select:valid {
  color: #262626;
}

/* 選択肢の文字色 */
select option {
  color: #262626;
  background: #ffffff;
}

/* ホバー・入力中（ログイン画面と同じ効果） */
input:hover,
input:focus,
select:hover,
select:focus {
  outline: none;
  background: #ffffff;
  border: 1px solid #3b82f6;
  box-shadow: 0 0 4px rgba(59, 130, 246, 0.2);
}

/* スマートフォン */
@media (max-width: 600px) {
  .register-container {
    padding: 30px 20px 45px;
  }

  .brand-message {
    font-size: 21px;
  }

  .title {
    font-size: 21px;
  }

  .sub-title {
    font-size: 14px;
  }

  .form-area {
    gap: 19px;
  }

  .form-group label {
    font-size: 15px;
  }

  input,
  select {
    height: 58px;
    font-size: 15px;
    padding: 0 14px;
  }

  .birthday-selects {
    gap: 8px;
  }

  button {
    height: 55px;
  }

  .login-link {
    font-size: 13px;
  }
}

</style>

