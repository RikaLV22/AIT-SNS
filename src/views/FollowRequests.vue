
<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import api from "@/api/axios"
import SidePanel from "@/components/SidePanel.vue"

const router = useRouter()

const requests = ref([])
const isLoading = ref(true)
const errorMessage = ref("")
const processingId = ref(null)

// タイムラインへ戻る
const goTimeline = () => {
  router.push("/timeline")
}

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
  <div class="page-layout">

    <SidePanel />

    <main class="main-content">

      <!-- ページヘッダー -->
      <header class="page-header">

        <button
          class="back-button"
          @click="goTimeline"
        >
          ←
        </button>

        <h1>フォローリクエスト</h1>

      </header>

      <div class="follow-requests">

        <p class="description">
          あなたに届いたフォロー申請を管理できます。
        </p>

        <!-- エラー -->
        <p
          v-if="errorMessage"
          class="error-message"
        >
          {{ errorMessage }}
        </p>

        <!-- 読み込み中 -->
        <div
          v-if="isLoading"
          class="loading"
        >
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
        <div
          v-else
          class="request-list"
        >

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
                {{
                  processingId === request.id
                    ? "処理中..."
                    : "承認"
                }}
              </button>

              <button
                class="reject-button"
                :disabled="processingId !== null"
                @click="rejectRequest(request.id)"
              >
                {{
                  processingId === request.id
                    ? "処理中..."
                    : "拒否"
                }}
              </button>

            </div>

          </div>

        </div>

      </div>

    </main>

  </div>
</template>

<style scoped>


/* 全体レイアウト */
.page-layout {
  min-height: 100vh;
  background: var(--bg-color);
  color: var(--text-color);
}

.main-content {
  margin-left: var(--sidebar-width);
  width: calc(100% - var(--sidebar-width));
  min-height: 100vh;
  box-sizing: border-box;
  border-left: 1px solid var(--border-color);
}

/* ページヘッダー */
.page-header {
  position: sticky;
  top: 0;
  z-index: 100;

  height: 70px;
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 0 20px;

  background: var(--bg-color);
  border-bottom: 1px solid var(--border-color);
}

.page-header h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
}

/* 戻るボタン */
.back-button {
  width: 40px;
  height: 40px;
  flex-shrink: 0;

  border: none;
  border-radius: 50%;

  background: transparent;
  color: var(--text-color);

  font-size: 25px;
  cursor: pointer;
}

.back-button:hover {
  background: var(--border-color);
}

/* フォローリクエスト */
.follow-requests {
  width: 100%;
  padding: 25px 30px;
  box-sizing: border-box;
  color: var(--text-color);
}

.description {
  color: var(--muted-text-color);
  font-size: 14px;
  margin: 0 0 20px;
  line-height: 1.7;
}

/* 申請一覧 */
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

/* ユーザー情報 */
.user-info {
  min-width: 0;
  cursor: pointer;
  overflow-wrap: anywhere;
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
  overflow-wrap: anywhere;
}

/* 承認・拒否ボタン */
.actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.actions button {
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  border: none;
  transition: 0.2s;
}

.actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 承認 */
.approve-button {
  background: var(--accent-color);
  color: white;
}

.approve-button:hover:not(:disabled) {
  opacity: 0.85;
}

/* 拒否 */
.reject-button {
  background: var(--panel-bg);
  color: var(--text-color);
  border: 1px solid var(--border-color) !important;
}

.reject-button:hover:not(:disabled) {
  border-color: #e05252 !important;
  color: #e05252;
}

/* 読み込み・申請なし */
.loading,
.empty-message {
  padding: 40px 10px;
  text-align: center;
  color: var(--muted-text-color);
}

.error-message {
  color: #e05252;
  margin-bottom: 16px;
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

/* タブレット */
@media (max-width: 900px) {
  .follow-requests {
    padding: 22px 24px;
  }
}

/* スマートフォン */
@media (max-width: 600px) {
  .page-header {
    height: 64px;
    gap: 10px;
    padding: 0 14px;
  }

  .page-header h1 {
    font-size: 18px;
  }

  .back-button {
    width: 36px;
    height: 36px;
    font-size: 23px;
  }

  .follow-requests {
    padding: 20px 16px;
  }

  .description {
    font-size: 13px;
  }

  .request-item {
    align-items: stretch;
    flex-direction: column;
    gap: 14px;
    padding: 18px 0;
  }

  .user-name {
    font-size: 14px;
  }

  .username {
    font-size: 12px;
  }

  .actions {
    width: 100%;
  }

  .actions button {
    flex: 1;
    padding: 10px 12px;
  }

  .loading,
  .empty-message {
    padding: 35px 10px;
    font-size: 13px;
  }
}


</style>
