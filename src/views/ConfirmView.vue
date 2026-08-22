<template>
  <div class="confirm-page">

    <div class="confirm-card">

      <div v-if="loading">
        <h2>メールアドレスを確認しています...</h2>
      </div>

      <div v-else-if="success">
        <div class="icon">✓</div>

        <h2>メール認証が完了しました</h2>

        <p>
          AIT SNSのアカウント登録が完了しました。
        </p>

        <button @click="goLogin">
          ログイン画面へ
        </button>
      </div>

      <div v-else>
        <div class="error-icon">!</div>

        <h2>メール認証に失敗しました</h2>

        <p>
          {{ errorMessage }}
        </p>

        <button @click="goLogin">
          ログイン画面へ
        </button>
      </div>

    </div>

  </div>
</template>

<script setup>

import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api/axios'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const success = ref(false)
const errorMessage = ref('')

const confirmEmail = async () => {

  const token = route.query.token

  if (!token) {
    errorMessage.value = '確認トークンがありません。'
    loading.value = false
    return
  }

  try {

    const res = await api.post('/users/confirm', {
      token: token
    })

    console.log('メール認証成功:', res.data)

    success.value = true

  } catch (error) {

    console.error('メール認証エラー:', error)

    errorMessage.value =
      error.response?.data?.error ||
      'メール認証に失敗しました。'

  } finally {

    loading.value = false

  }
}

const goLogin = () => {
  router.push('/login')
}

onMounted(() => {
  confirmEmail()
})

</script>

<style scoped>

.confirm-page {
  min-height: 100vh;

  display: flex;
  justify-content: center;
  align-items: center;

  background: #000;
}

.confirm-card {
  width: 420px;
  max-width: 90%;

  padding: 40px;

  box-sizing: border-box;

  text-align: center;

  border-radius: 24px;

  background: rgba(255,255,255,.08);

  border: 1px solid rgba(255,255,255,.15);

  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);

  color: white;

  box-shadow:
    0 20px 60px rgba(0,0,0,.4);
}

.confirm-card h2 {
  margin-bottom: 15px;
}

.confirm-card p {
  color: #aaa;
  margin-bottom: 25px;
}

.icon,
.error-icon {
  width: 60px;
  height: 60px;

  margin: 0 auto 20px;

  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  font-size: 32px;
  font-weight: bold;
}

.icon {
  background: rgba(0, 186, 124, .15);
  color: #00ba7c;
}

.error-icon {
  background: rgba(244, 33, 46, .15);
  color: #f4212e;
}

button {
  padding: 12px 25px;

  border: none;
  border-radius: 12px;

  background: #0095f6;
  color: white;

  font-size: 15px;
  font-weight: 600;

  cursor: pointer;

  transition: .2s;
}

button:hover {
  background: #0077c8;
  transform: scale(1.03);
}

</style>