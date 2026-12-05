
<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import api from "@/api/axios"

const router = useRouter()

const requests = ref([])
const isLoading = ref(true)
const errorMessage = ref("")
const processingId = ref(null)

// フォロー申請一覧を取得
const fetchRequests = async () => {
  isLoading.value = true
  errorMessage.value = ""

  try {
    const response = await api.get("/me/follow_requests")
    requests.value = response.data
  } catch (error) {
    errorMessage.value =
      error.response?.data?.error ||
      "申請一覧の取得に失敗しました"
  } finally {
    isLoading.value = false
  }
}

// 申請者のプロフィールへ移動
const goUserProfile = (userId) => {
  router.push(`/users/${userId}`)
}

// フォロー申請を承認
const approveRequest = async (id) => {
  if (processingId.value !== null) return

  processingId.value = id
  errorMessage.value = ""

  try {
    await api.patch(`/me/follow_requests/${id}/approve`)

    requests.value = requests.value.filter(
      request => request.id !== id
    )
  } catch (error) {
    errorMessage.value =
      error.response?.data?.error ||
      "承認に失敗しました"
  } finally {
    processingId.value = null
  }
}

// フォロー申請を拒否
const rejectRequest = async (id) => {
  if (processingId.value !== null) return

  processingId.value = id
  errorMessage.value = ""

  try {
    await api.delete(`/me/follow_requests/${id}/reject`)

    requests.value = requests.value.filter(
      request => request.id !== id
    )
  } catch (error) {
    errorMessage.value =
      error.response?.data?.error ||
      "拒否に失敗しました"
  } finally {
    processingId.value = null
  }
}

onMounted(fetchRequests)
</script>

<template>
  <div class="follow-requests">

    <!-- ヘッダー -->
    <header class="page-header">
      <h2>フォローリクエスト</h2>
      <p>あなたに届いたフォロー申請を管理できます。</p>
    </header>

    <!-- エラー -->
    <p v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </p>

    <!-- 読み込み中 -->
    <div v-if="isLoading" class="loading">
      読み込み中...
    </div>

    <!-- 申請がない場合 -->
    <div
      v-else-if="requests.length === 0"
      class="empty-message"
    >
      <p>現在、フォロー申請はありません。</p>
    </div>

    <!-- 申請一覧 -->
    <div v-else class="request-list">

      <div
        v-for="request in requests"
        :key="request.id"
        class="request-item"
      >

        <!-- ユーザー情報 -->
        <div
          class="user-info"
          @click="goUserProfile(request.user.id)"
        >
          <p class="user-name">
            {{ request.user.name }}
          </p>

          <p class="username">
            @{{ request.user.username }}
          </p>
        </div>

        <!-- 承認・拒否 -->
        <div class="actions">

          <button
            class="approve-button"
            :disabled="processingId !== null"
            @click="approveRequest(request.id)"
          >
            {{ processingId === request.id ? "処理中..." : "承認" }}
          </button>

          <button
            class="reject-button"
            :disabled="processingId !== null"
            @click="rejectRequest(request.id)"
          >
            {{ processingId === request.id ? "処理中..." : "拒否" }}
          </button>

        </div>

      </div>

    </div>

  </div>
</template>

<style scoped>

.follow-requests {
  width: 100%;
  color: var(--text-color);
}

.page-header {
  margin-bottom: 24px;
}

h2 {
  font-size: 24px;
  margin: 0 0 8px;
}

.page-header p {
  color: var(--muted-text-color);
  font-size: 14px;
  margin: 0;
}

.request-list {
  display: flex;
  flex-direction: column;
}

.request-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;

  padding: 18px 0;

  border-bottom: 1px solid var(--border-color);
}

.user-info {
  min-width: 0;
  cursor: pointer;
}

.user-info:hover .user-name {
  color: var(--accent-color);
}

.user-name {
  font-weight: 600;
  margin: 0 0 5px;
  transition: color 0.2s;
}

.username {
  color: var(--muted-text-color);
  font-size: 13px;
  margin: 0;
}

.actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

button {
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  border: none;
  transition: 0.2s;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.approve-button {
  background: var(--accent-color);
  color: white;
}

.approve-button:hover:not(:disabled) {
  opacity: 0.85;
}

.reject-button {
  background: var(--panel-bg);
  color: var(--text-color);
  border: 1px solid var(--border-color);
}

.reject-button:hover:not(:disabled) {
  border-color: #e05252;
  color: #e05252;
}

.loading,
.empty-message {
  padding: 40px 10px;
  text-align: center;
  color: var(--muted-text-color);
}

.error-message {
  color: #e05252;
  margin-bottom: 16px;
}

@media (max-width: 600px) {
  .request-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .actions {
    width: 100%;
  }

  .actions button {
    flex: 1;
  }
}

</style>
