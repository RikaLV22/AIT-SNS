
<template>
  <div class="welcome">

    <!-- 左60％：紹介エリア -->
    <section class="intro">

      <div class="intro-content">

        <h1 class="logo">
          <span class="logo-main">AIT</span>
          <span class="logo-sub">- COMMUNITY -</span>
        </h1>

        <p>
          思ったことを、すぐ共有。
        </p>

        <div class="description">
          友達の投稿を見て、学校の様子をのぞいてみよう。
        </div>

      </div>

    </section>

    <!-- 右40％：ログインエリア -->
    <section class="login">

      <LoginView embedded />

    </section>

  </div>
</template>

<script setup>
import LoginView from './LoginView.vue'
</script>

<style scoped>

/* ホーム画面全体 */
.welcome {
  position: relative;
  display: flex;
  width: 100%;
  height: 100vh;
  background: #18181b;
  overflow: hidden;
}

/* アニメーション背景 */
.welcome::before {
  content: "";
  position: fixed;
  inset: 0;
  background: linear-gradient(
    -45deg,
    #60a5fa,
    #a78bfa,
    #34d399,
    #60a5fa
  );
  background-size: 400% 400%;
  animation: gradientMove 15s ease infinite;
  opacity: 0.15;
  z-index: 0;
}

@keyframes gradientMove {
  0% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0% 50%;
  }
}

/* ロゴ */
.logo-main {
  font-size: 72px;
  font-weight: 900;
  margin-bottom: 24px;
  letter-spacing: -3px;
  color: #111111;

  text-shadow:
    0 0 5px rgba(255, 255, 255, 0.9),
    0 0 12px rgba(255, 255, 255, 0.8),
    0 0 24px rgba(255, 255, 255, 0.7),
    0 0 40px rgba(255, 255, 255, 0.5);
}

.logo-sub {
  margin-left: 8px;
  letter-spacing: -1px;
  font-size: 60px;
  font-weight: 900;
  margin-bottom: 24px;
  color: #00cfff;
}

/* 左側の紹介エリア */
.intro {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 6;
  min-width: 0;
  justify-content: center;
  align-items: center;
  padding: 60px;
  background: transparent;
}

.intro-content {
  max-width: 600px;
}

.intro p {
  font-size: 42px;
  margin-bottom: 18px;
  color: #ffffff;
  text-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.description {
  font-size: 42px;
  line-height: 2;
  color: #d1d5db;
  text-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

/* 右側のログインエリア */
.login {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 4;
  min-width: 0;
  justify-content: center;
  align-items: center;
  padding: 40px;
  box-sizing: border-box;
  border-left: 1px solid rgba(0, 0, 0, 0.08);
  background: #ffffff;
}

/* --------------------------------
   画面幅が狭くなった場合
-------------------------------- */
@media (max-width: 900px) {

  /* 左側の紹介エリアを非表示 */
  .intro {
    display: none;
  }

  /* ログインエリアを全画面表示 */
  .login {
    flex: 1;
    width: 100%;
    padding: 20px;
    border-left: none;
  }

}

/* スマートフォン */
@media (max-width: 600px) {

  .login {
    padding: 15px;
  }

}

</style>
