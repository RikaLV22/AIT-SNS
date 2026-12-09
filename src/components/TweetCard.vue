
<template>
  <div
    class="tweet-card"
    :class="{ 'is-retweet': props.retweetUser }"
    @click="emit('open', localTweet)"
  >

    <!-- リツイート情報 -->
    <div v-if="props.retweetUser" class="retweet-info">
      <Repeat2 :size="15" />
      <span>
        {{ props.retweetUser.name }}さんが
        {{ formatTweetTime(props.retweetUser.created_at) }}
        リツイートしました
      </span>
    </div>

    <div :class="{ 'original-tweet-card': props.retweetUser }">

      <!-- ツイートヘッダー -->
      <div class="tweet-header">

        <!-- プロフィールアイコン -->
        <div
          class="tweet-avatar"
          @click.stop="openUserProfile"
        >
          <img
            v-if="localTweet.user?.icon_image_url"
            :src="localTweet.user.icon_image_url"
            alt="プロフィール画像"
          />

          <UserRound
            v-else
            :size="24"
          />
        </div>

        <!-- ユーザー情報 -->
        <div class="tweet-user-info">

          <strong
            class="tweet-user-name"
            @click.stop="openUserProfile"
          >
            {{ localTweet.user?.name }}
          </strong>

          <span class="username">
            @{{ localTweet.user?.username }}
          </span>

          <span class="tweet-time">
            ・{{ formatTweetTime(localTweet.created_at) }}
          </span>

        </div>

      </div>

      <!-- いいね情報 -->
      <button
        v-if="localTweet.liked_users?.length"
        class="engagement-info"
        @click.stop="showLikedUsers = true"
      >
        <Heart :size="15" fill="red" stroke="red" />

        <span>
          <template v-if="localTweet.liked_users.length === 1">
            {{ localTweet.liked_users[0].name }}さんがいいねしました
          </template>

          <template v-else-if="localTweet.liked_users.length === 2">
            {{ localTweet.liked_users[0].name }}さん、
            {{ localTweet.liked_users[1].name }}さんがいいねしました
          </template>

          <template v-else>
            {{ localTweet.liked_users[0].name }}さん、
            {{ localTweet.liked_users[1].name }}さん、
            他{{ localTweet.liked_users.length - 2 }}人がいいねしました
          </template>
        </span>
      </button>

      <!-- リツイート情報 -->
      <button
        v-if="localTweet.retweeted_users?.length"
        class="engagement-info"
        @click.stop="showRetweetedUsers = true"
      >
        <Repeat2 :size="15" />

        <span>
          <template v-if="localTweet.retweeted_users.length === 1">
            {{ localTweet.retweeted_users[0].name }}さんがリツイートしました
          </template>

          <template v-else-if="localTweet.retweeted_users.length === 2">
            {{ localTweet.retweeted_users[0].name }}さん、
            {{ localTweet.retweeted_users[1].name }}さんがリツイートしました
          </template>

          <template v-else>
            {{ localTweet.retweeted_users[0].name }}さん、
            {{ localTweet.retweeted_users[1].name }}さん、
            他{{ localTweet.retweeted_users.length - 2 }}人がリツイートしました
          </template>
        </span>
      </button>

      <!-- ツイート本文 -->
      <div class="tweet-body">
        {{ localTweet.body }}
      </div>

      <!-- アクションボタン -->
      <div class="tweet-actions">

        <button class="reply-btn" @click.stop="replyTweet">
          <MessageCircle :size="18" />
          <span>{{ localTweet.replies_count || 0 }}</span>
        </button>

        <button
          class="retweet-btn"
          :disabled="isRetweetProcessing"
          @click.stop="toggleRetweet"
        >
          <Repeat2
            :size="18"
            :class="{
              'retweeted-icon': localTweet.retweeted,
              'rotate-retweet': rtAnim
            }"
          />
          <span>{{ localTweet.retweets_count || 0 }}</span>
        </button>

        <button
          class="like-btn"
          :disabled="isLikeProcessing"
          @click.stop="toggleLike"
        >
          <Heart
            :size="18"
            :fill="localTweet.liked ? 'red' : 'none'"
            :class="{ 'icon-pop': likeAnim }"
          />
          <span>{{ localTweet.likes_count || 0 }}</span>
        </button>

        <button
          v-if="currentUser && localTweet.user?.id === currentUser.id"
          class="delete-button"
          @click.stop="emit('delete', localTweet.id)"
        >
          <Trash2 :size="18" />
        </button>

      </div>
    </div>
  </div>

  <!-- いいねしたユーザー一覧 -->
  <Teleport to="body">
    <transition name="interaction-transaction">
      <div
        v-if="showLikedUsers"
        class="interaction-overlay"
        @click.self="showLikedUsers = false"
      >
        <div class="interaction-modal" @click.stop>

          <div class="interaction-modal-header">
            <h3>いいねしたユーザー</h3>

            <button
              class="interaction-close"
              @click="showLikedUsers = false"
            >
              ×
            </button>
          </div>

          <div class="interaction-user-list">
            <div
              v-for="user in localTweet.liked_users"
              :key="user.id"
              class="interaction-user clickable-user"
              @click="openInteractionUser(user)"
            >
              <div class="interaction-user-info">
                <strong>{{ user.name }}</strong>
                <span>@{{ user.username }}</span>

                <span class="interaction-user-time">
                  {{ formatDetailedTime(user.created_at) }}
                </span>
              </div>
            </div>
          </div>

          <p
            v-if="!localTweet.liked_users?.length"
            class="interaction-empty"
          >
            まだいいねしたユーザーはいません
          </p>

        </div>
      </div>
    </transition>
  </Teleport>

  <!-- リツイートしたユーザー一覧 -->
  <Teleport to="body">
    <transition name="interaction-transaction">
      <div
        v-if="showRetweetedUsers"
        class="interaction-overlay"
        @click.self="showRetweetedUsers = false"
      >
        <div class="interaction-modal" @click.stop>

          <div class="interaction-modal-header">
            <h3>リツイートしたユーザー</h3>

            <button
              class="interaction-close"
              @click="showRetweetedUsers = false"
            >
              ×
            </button>
          </div>

          <div class="interaction-user-list">
            <div
              v-for="user in localTweet.retweeted_users"
              :key="user.id"
              class="interaction-user clickable-user"
              @click="openInteractionUser(user)"
            >
              <div class="interaction-user-info">
                <strong>{{ user.name }}</strong>
                <span>@{{ user.username }}</span>

                <span class="interaction-user-time">
                  {{ formatDetailedTime(user.created_at) }}
                </span>
              </div>
            </div>
          </div>

          <p
            v-if="!localTweet.retweeted_users?.length"
            class="interaction-empty"
          >
            まだリツイートしたユーザーはいません
          </p>

        </div>
      </div>
    </transition>
  </Teleport>

</template>

<script setup>
import { ref, watch, nextTick, onMounted } from 'vue'

import api from '@/api/axios'

import { useRouter } from 'vue-router'

import {
  Heart,
  MessageCircle,
  Repeat2,
  Trash2,
  UserRound
} from 'lucide-vue-next'


// ==============================
// Props・Emit
// ==============================

const props = defineProps({

  tweet: Object,

  retweetUser: {
    type: Object,
    default: null
  },

  deleteTweet: Function

})

const router = useRouter()

const emit = defineEmits([
  'open',
  'update',
  'delete',
  'reply',
  'retweet'
])


// ==============================
// 状態管理
// ==============================

const localTweet = ref({ ...props.tweet })

const likeAnim = ref(false)

const rtAnim = ref(false)

const currentUser = ref(null)

const showLikedUsers = ref(false)

const showRetweetedUsers = ref(false)

// 二重操作防止
const isLikeProcessing = ref(false)

const isRetweetProcessing = ref(false)


// ==============================
// 現在のユーザー取得
// ==============================

onMounted(async () => {

  try {

    const res = await api.get('/me')

    currentUser.value = res.data

  } catch (error) {

    console.error('ログインユーザー取得エラー:', error)

  }

})


// ==============================
// Propsの変更を監視
// ==============================

watch(
  () => props.tweet,

  (newVal) => {

    if (!newVal) return

    localTweet.value = {
      ...newVal
    }

  }
)


// ==============================
// いいね処理
// ==============================

const toggleLike = async () => {

  if (isLikeProcessing.value) return

  isLikeProcessing.value = true

  const isLiked = localTweet.value.liked

  likeAnim.value = true

  setTimeout(() => {
    likeAnim.value = false
  }, 250)

  try {

    const res = isLiked

      ? await api.delete(
          `/tweets/${localTweet.value.id}/like`
        )

      : await api.post(
          `/tweets/${localTweet.value.id}/like`
        )

    localTweet.value = {

      ...localTweet.value,

      liked: !isLiked,

      likes_count: res.data.likes_count

    }

    emit('update', {
      ...localTweet.value
    })

  } catch (error) {

    console.error(
      'いいねに失敗しました:',
      error
    )

    alert(
      error.response?.data?.error ||
      'いいねに失敗しました'
    )

  } finally {

    isLikeProcessing.value = false

  }

}


// ==============================
// リツイート処理
// ==============================

const toggleRetweet = async () => {

  if (isRetweetProcessing.value) return

  isRetweetProcessing.value = true

  const before = localTweet.value.retweeted

  try {

    const res = before

      ? await api.delete(
          `/tweets/${localTweet.value.id}/retweet`
        )

      : await api.post(
          `/tweets/${localTweet.value.id}/retweet`
        )

    const currentCount =
      Number(localTweet.value.retweets_count) || 0

    localTweet.value = {

      ...localTweet.value,

      retweeted: !before,

      retweets_count:
        res.data.retweets_count ?? (
          before
            ? Math.max(0, currentCount - 1)
            : currentCount + 1
        )

    }

    emit('update', {
      ...localTweet.value
    })

    // リツイートしたときだけ親へ通知
    if (!before) {

      emit('retweet', localTweet.value)

    }

    // アニメーション
    rtAnim.value = false

    await nextTick()

    rtAnim.value = true

    setTimeout(() => {
      rtAnim.value = false
    }, 400)

  } catch (error) {

    console.error(
      'リツイートに失敗しました:',
      error
    )

    alert(
      error.response?.data?.error ||
      'リツイートに失敗しました'
    )

  } finally {

    isRetweetProcessing.value = false

  }

}


// ==============================
// 返信処理
// ==============================

const replyTweet = () => {

  emit(
    'reply',
    localTweet.value
  )

}


// ==============================
// プロフィール画面へ移動
// ==============================

const openUserProfile = () => {

  if (!localTweet.value.user?.id) return

  if (currentUser.value?.id === localTweet.value.user.id) {

    router.push('/profile')

  } else {

    router.push(`/users/${localTweet.value.user.id}`)

  }

}


// ==============================
// いいね・リツイートしたユーザーの
// プロフィール画面へ移動
// ==============================

const openInteractionUser = (user) => {

  if (!user?.id) return

  // モーダルを閉じる
  showLikedUsers.value = false
  showRetweetedUsers.value = false

  // 自分のプロフィール
  if (currentUser.value?.id === user.id) {

    router.push('/profile')

  } else {

    router.push(`/users/${user.id}`)

  }

}


// ==============================
// ツイート時刻の表示
// ==============================

const formatTweetTime = (createdAt) => {

  if (!createdAt) return ''

  const created = new Date(createdAt)

  const now = new Date()

  const diff = now - created

  const seconds = Math.floor(diff / 1000)

  const minutes = Math.floor(seconds / 60)

  const hours = Math.floor(minutes / 60)

  const days = Math.floor(hours / 24)

  if (seconds < 60) {
    return 'たった今'
  }

  if (minutes < 60) {
    return `${minutes}分前`
  }

  if (hours < 24) {
    return `${hours}時間前`
  }

  if (days < 7) {
    return `${days}日前`
  }

  const month = created.getMonth() + 1

  const day = created.getDate()

  return `${month}月${day}日`

}


// ==============================
// 詳細時刻の表示
// ==============================

const formatDetailedTime = (createdAt) => {

  if (!createdAt) return ''

  const date = new Date(createdAt)

  const year = date.getFullYear()

  const month = date.getMonth() + 1

  const day = date.getDate()

  const hours = String(date.getHours()).padStart(2, '0')

  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${year}年${month}月${day}日 ${hours}:${minutes}`

}

</script>

<style scoped>

/* ==============================
   ツイートカード
============================== */

.tweet-card {
  margin: 12px;
  padding: 20px;
  border-radius: 20px;
  background: var(--panel-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--border-color);
  color: var(--text-color);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  transition:
    background 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.tweet-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 25px rgba(0, 0, 0, 0.2);
}


/* ==============================
   ヘッダー
============================== */

.tweet-header {
  display: flex;
  gap: 12px;
  align-items: center;
}

/* プロフィールアイコン */

.tweet-avatar {
  width: 48px;
  height: 48px;
  min-width: 48px;
  border-radius: 50%;
  overflow: hidden;

  display: flex;
  align-items: center;
  justify-content: center;

  background: var(--bg-color);
  border: 1px solid var(--border-color);
  color: var(--muted-text-color);

  cursor: pointer;
  transition: 0.2s ease;
}

.tweet-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tweet-avatar:hover {
  opacity: 0.8;
  transform: scale(1.05);
}

/* ユーザー情報 */

.tweet-user-info {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.tweet-user-name {
  cursor: pointer;
  color: var(--text-color);
}

.tweet-user-name:hover {
  text-decoration: underline;
}

.username,
.tweet-time {
  color: var(--muted-text-color);
  font-size: 14px;
}


/* ==============================
   ツイート本文
============================== */

.tweet-body {
  margin-top: 12px;
  font-size: 16px;
  line-height: 1.5;
  color: var(--text-color);
  overflow-wrap: anywhere;
}


/* ==============================
   アクションボタン
============================== */

.tweet-actions {
  display: flex;
  gap: 25px;
  margin-top: 15px;
  flex-wrap: wrap;
}

.tweet-actions button {
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-color);
  transition: all 0.2s ease;
  padding: 6px 8px;
  border-radius: 8px;
}

.tweet-actions button:hover {
  background: var(--border-color);
  transform: scale(1.05);
}

.tweet-actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tweet-actions span {
  font-size: 13px;
}

.reply-btn:hover {
  color: var(--accent-color);
}

.retweet-btn:hover {
  color: #00ba7c;
}

.like-btn:hover {
  color: #f91880;
}

.delete-button:hover {
  color: #ff4444;
  background: rgba(244, 33, 46, 0.1);
  transform: scale(1.1);
}


/* ==============================
   いいね・リツイートアニメーション
============================== */

.icon-pop {
  animation: pop 0.25s ease;
}

@keyframes pop {
  0% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.4);
  }

  100% {
    transform: scale(1);
  }
}

.like-btn svg {
  transition: transform 0.2s ease;
}

.like-btn:hover svg {
  transform: scale(1.2);
}

.rotate-retweet {
  animation: retweetSpin 0.4s ease;
}

@keyframes retweetSpin {
  0% {
    transform: scale(1) rotate(0deg);
  }

  50% {
    transform: scale(1.3) rotate(180deg);
  }

  100% {
    transform: scale(1) rotate(360deg);
  }
}

.retweeted-icon {
  color: #00ba7c;
}


/* ==============================
   削除ボタン
============================== */

.delete-button {
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--text-color);
  display: flex;
  align-items: center;
  padding: 6px;
  border-radius: 50%;
  transition: 0.2s ease;
}


/* ==============================
   いいね・リツイート情報
============================== */

.engagement-info {
  display: flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  margin-top: 8px;
  padding: 3px 6px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--muted-text-color);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.engagement-info:hover {
  background: var(--border-color);
  color: var(--accent-color);
}

.engagement-info svg {
  flex-shrink: 0;
}


/* ==============================
   リツイート情報
============================== */

.retweet-info {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  color: var(--muted-text-color);
  font-size: 13px;
  font-weight: 500;
}

.retweet-info svg {
  color: #00ba7c;
}

.tweet-card.is-retweet {
  padding: 14px;
}

.tweet-card.is-retweet .retweet-info {
  margin: 0 0 8px 4px;
  color: var(--muted-text-color);
  font-size: 13px;
  font-weight: 500;
}


/* ==============================
   リツイートされた元ツイート
============================== */

.original-tweet-card {
  padding: 18px;
  background: color-mix(
    in srgb,
    var(--bg-color) 55%,
    var(--panel-bg)
  );
  border: 1px solid var(--border-color);
  border-radius: 16px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08);
  transition:
    background 0.3s ease,
    border-color 0.3s ease,
    box-shadow 0.2s ease;
}

.tweet-card.is-retweet:hover .original-tweet-card {
  border-color: var(--accent-color);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}


/* ==============================
   ユーザー一覧モーダル
============================== */

:global(.interaction-overlay) {
  position: fixed !important;
  inset: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  background: rgba(0, 0, 0, 0.35);
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  z-index: 99999;
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
}

:global(.interaction-modal) {
  width: 600px;
  max-width: 90%;
  max-height: 80vh;
  box-sizing: border-box;
  background: var(--bg-color);
  color: var(--text-color);
  border: 1px solid var(--border-color);
  border-radius: 24px;
  padding: 20px;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.3);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(30px);
  transition:
    background 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease;
}


/* ==============================
   モーダルヘッダー
============================== */

:global(.interaction-modal-header) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
}

:global(.interaction-modal-header h3) {
  margin: 0;
  color: var(--text-color);
}


/* ==============================
   閉じるボタン
============================== */

:global(.interaction-close) {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--text-color);
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

:global(.interaction-close:hover) {
  background: var(--border-color);
}


/* ==============================
   ユーザー一覧
============================== */

:global(.interaction-user-list) {
  max-height: 55vh;
  overflow-y: auto;
}

:global(.interaction-user) {
  padding: 14px 16px;
  margin-bottom: 10px;
  background: var(--panel-bg);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  transition:
    background 0.3s ease,
    border-color 0.3s ease,
    transform 0.2s ease;
}

/* プロフィールへ移動できるユーザー */
:global(.clickable-user) {
  cursor: pointer;
}

:global(.interaction-user:hover) {
  transform: translateY(-3px);
  box-shadow: 0 12px 25px rgba(0, 0, 0, 0.15);
}

:global(.interaction-user-info) {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

:global(.interaction-user-info strong) {
  color: var(--text-color);
  font-size: 15px;
}

:global(.interaction-user-info span) {
  color: var(--muted-text-color);
  font-size: 13px;
}

:global(.interaction-user-time) {
  color: var(--muted-text-color);
  font-size: 12px;
}

:global(.interaction-empty) {
  text-align: center;
  color: var(--muted-text-color);
  padding: 25px 10px;
}


/* ==============================
   モーダルアニメーション
============================== */

.interaction-transaction-enter-active,
.interaction-transaction-leave-active {
  transition: 0.3s ease;
}

.interaction-transaction-enter-from,
.interaction-transaction-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.interaction-transaction-enter-to,
.interaction-transaction-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

</style>
