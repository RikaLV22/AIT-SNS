```vue
<template>
  <div class="profile-page">
    <SidePanel />

    <main class="profile-content">

      <!-- ヘッダー -->
      <header class="profile-header">
        <button class="back-button" @click="goTimeline">
          ←
        </button>

        <div>
          <h1>プロフィール</h1>
          <span class="post-count">{{ tweets.length }}</span>
        </div>
      </header>

      <!-- カバー画像 -->
      <div class="cover"></div>

      <!-- プロフィール情報 -->
      <section class="profile-info">

        <div class="profile-icon">
          👤
        </div>

        <button 
            v-if="user.id !== currentUserId"
            class="follow-button"
            @click="toggleFollow">
            {{ isFollowing ? "フォロー中" : "フォローする" }}  
        </button>

        <div class="user-info">
          <h2>{{ user.name }}</h2>

          <p class="username">
            @{{ user.username }}
          </p>

          <p class="bio">
            {{ user.profile }}
          </p>

          <div class="follow-info">
            <span @click="openFollowing()">
                <strong>{{ user.following_count || 0 }}</strong>
                フォロー中
            </span>

            <span @click="openFollowers()">
                <strong>{{ user.followers_count || 0 }}</strong>
                フォロワー
            </span>
          </div>
        </div>

      </section>

      <!-- タブ -->
      <nav class="profile-tabs">
        <button
          :class="{ active: activeTab === 'posts' }"
          @click="activeTab = 'posts'"
        >
          ポスト
        </button>

        <button
          :class="{ active: activeTab === 'likes' }"
          @click="activeTab = 'likes'"
        >
          いいね
        </button>
      </nav>

      <!-- ポスト -->
      <section
        v-if="activeTab === 'posts'"
        class="posts"
      >
        <TweetCard
          v-for="tweet in tweets"
          :key="tweet.id"
          :tweet="tweet"
          @open="openTweet"
        />

        <p v-if="tweets.length === 0" class="empty-message">
          まだポストがありません
        </p>
      </section>

      <!-- いいね -->
      <section
        v-if="activeTab === 'likes'"
        class="posts"
      >
        <TweetCard
          v-for="tweet in likedTweets"
          :key="tweet.id"
          :tweet="tweet"
          @open="openTweet"
        />

        <p
          v-if="likedTweets.length === 0"
          class="empty-message"
        >
          いいねしたポストがありません
        </p>
      </section>

    </main>
  </div>

  <!-- フォロー・フォロワー一覧モーダル -->
    <div
    v-if="showFollowModal"
    class="modal-overlay"
    @click.self="closeFollowModal"
    >
    <div class="follow-modal">

        <div class="follow-modal-header">
        <h2>
            {{ followModalType === "following"
            ? "フォロー中"
            : "フォロワー"
            }}
        </h2>

        <button
            class="close-button"
            @click="closeFollowModal"
        >
            ×
        </button>
        </div>

        <div
        v-for="followUser in followUsers"
        :key="followUser.id"
        class="follow-user"
        @click="router.push(`/users/${followUser.id}`)"
        >

        <div class="follow-user-icon">
            👤
        </div>

        <div class="follow-user-info">
            <strong>
            {{ followUser.name }}
            </strong>

            <span>
            @{{ followUser.username }}
            </span>
        </div>

        </div>

        <p
        v-if="followUsers.length === 0"
        class="empty-follow"
        >
        {{ followModalType === "following"
            ? "まだフォローしていません"
            : "まだフォロワーがいません"
        }}
        </p>

    </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRoute, useRouter } from "vue-router"

import SidePanel from "@/components/SidePanel.vue"
import TweetCard from "@/components/TweetCard.vue"
import api from "@/api/axios"

const route = useRoute()
const router = useRouter()

const user = ref({
  id: null,
  name: "",
  username: "",
  profile: "",
  followers_count: 0,
  following_count: 0
})

const tweets = ref([])
const likedTweets = ref([])
const activeTab = ref("posts")
const isFollowing = ref(false)
const currentUserId = ref(null)
const showFollowModal = ref(false)
const followModalType = ref("")
const followUsers = ref([])

const goTimeline = () => {
  router.push("/timeline")
}
const fetchCurrentUser =async () => {
    try {
        const res = await api.get("/me")
        currentUserId.value = res.data.id
    } catch (error) {
        console.error("ログインユーザー取得エラー:",error)
    }
}

const openTweet = (tweet) => {
  router.push(`/tweets/${tweet.id}`)
}


// ユーザー情報取得
const fetchUser = async () => {
  try {
    console.log("route.params.id:", route.params.id)

    const res = await api.get(`/users/${route.params.id}`)

    console.log("ユーザー取得結果:", res.data)

    user.value = {
      ...user.value,
      ...res.data
    }

    console.log("更新後のuser.value:", user.value)

    isFollowing.value = res.data.is_following
  } catch (error) {
    console.error("ユーザー情報取得エラー:", error)
  }
}


// ユーザーのポスト取得
const fetchTweets = async () => {
  try {
    const res = await api.get("/tweets")

    const allTweets = res.data.map(item => {
      return item.tweet || item
    })

    tweets.value = allTweets.filter(tweet => {
      return tweet.user?.id === user.value.id
    })

  } catch (error) {
    console.error("ポスト取得エラー:", error)
  }
}


// いいねしたポスト取得
const fetchLikedTweets = async () => {
    try {
        const res = await api.get(
            `/users/${user.value.id}/liked_tweets`
        )

        likedTweets.value = res.data
    } catch (error) {
        console.error("いいね取得エラー:", error)
    }
}

const toggleFollow = async () => {
  try {
    if (isFollowing.value) {
      await api.delete(
        `/users/${user.value.id}/unfollow/${user.value.id}`
      )

      isFollowing.value = false

      user.value.followers_count--
    } else {
      await api.post(
        `/users/${user.value.id}/follow`,
        {
          followed_id: user.value.id
        }
      )

      isFollowing.value = true

      user.value.followers_count++
    }
  } catch (error) {
    console.error("フォロー処理エラー", error)
  }
}
const openFollowing = async () => {
  console.log("フォロー中クリック時 user.value:", user.value)
  console.log("フォロー中クリック時 user.value.id:", user.value.id)

  try {
    const res = await api.get(`/users/${user.value.id}/following`)
    followUsers.value = res.data
    followModalType.value = "following"
    showFollowModal.value = true
  } catch (error) {
    console.error("フォロー中一覧取得エラー:", error)
  }
}
const openFollowers = async () => {
  try {
    const res = await api.get(
      `/users/${user.value.id}/followers`
    )

    followUsers.value = res.data
    followModalType.value = "followers"
    showFollowModal.value = true

  } catch (error) {
    console.error("フォロワー一覧取得エラー:", error)
  }
}
const closeFollowModal = () => {
  showFollowModal.value = false
}


onMounted(async () => {
  await fetchCurrentUser()
  await fetchUser()
  await fetchTweets()
  await fetchLikedTweets()
})
</script>


<style scoped>
/* =========================
   プロフィール全体
========================= */

.profile-page {
    min-height: 100vh;
    background: var(--bg-color);
    color: var(--text-color);
}

.profile-content {
    margin-left: 300px;
    width: calc(100% - 300px);
    min-height: 100vh;
    border-left: 1px solid var(--border-color);
}

/* =========================
   ヘッダー
========================= */

.profile-header {
    position: sticky;
    top: 0;
    z-index: 100;

    height: 70px;
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 0 20px;

    background: var(--bg-color);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;

    border-bottom: 1px solid var(--border-color);
}

.profile-header h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    color: var(--text-color);
}

.post-count {
    font-size: 13px;
    color: var(--muted-text-color);
}

.back-button {
    width: 40px;
    height: 40px;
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

/* =========================
   カバー画像
========================= */

.cover {
    height: 220px;
    background: linear-gradient(
        135deg,
        #60a5fa,
        #a78bfa,
        #34d399
    );
}

/* =========================
   プロフィール情報
========================= */

.profile-info {
    position: relative;
    padding: 20px 30px 25px;
}

/* プロフィールアイコン */

.profile-icon {
    position: absolute;
    top: -75px;
    left: 30px;

    width: 150px;
    height: 150px;

    display: flex;
    justify-content: center;
    align-items: center;

    z-index: 2;

    background-color: var(--bg-color);
    border: none;
    border-radius: 50%;

    color: var(--text-color);
    font-size: 80px;

    box-shadow:
        0 0 12px rgba(255, 255, 255, 0.18),
        0 0 28px rgba(255, 255, 255, 0.14),
        0 0 45px rgba(255, 255, 255, 0.08),
        0 5px 15px rgba(0, 0, 0, 0.3);

    box-sizing: border-box;
}

/* ユーザー情報 */

.user-info {
    margin-top: 65px;
}

.user-info h2 {
    margin: 0;
    font-size: 25px;
    font-weight: 800;
    color: var(--text-color);
}

.username {
    margin: 3px 0 20px;
    color: var(--muted-text-color);
}

.bio {
    font-size: 16px;
    margin-bottom: 18px;
    color: var(--text-color);
}

/* =========================
   フォロー情報
========================= */

.follow-info {
    display: flex;
    gap: 20px;
    font-size: 14px;
    color: var(--muted-text-color);
    margin-top: 20px;
}

.follow-info strong {
    color: var(--text-color);
}

.follow-info span {
    cursor: pointer;
}

.follow-info span:hover {
    text-decoration: underline;
}

/* =========================
   フォローボタン
========================= */

.follow-button {
    float: right;
    padding: 10px 20px;

    border: 1px solid var(--accent-color);
    border-radius: 999px;

    background: var(--accent-color);
    color: white;

    font-size: 15px;
    font-weight: 700;

    cursor: pointer;
}

.follow-button:hover {
    opacity: 0.85;
}

/* =========================
   プロフィールタブ
========================= */

.profile-tabs {
    display: flex;
    height: 60px;
    border-bottom: 1px solid var(--border-color);
}

.profile-tabs button {
    flex: 1;
    border: none;
    background: transparent;
    color: var(--muted-text-color);
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    position: relative;
}

.profile-tabs button:hover {
    background: var(--border-color);
}

.profile-tabs button.active {
    color: var(--text-color);
    border-bottom: none;
}

.profile-tabs button.active::after {
    content: "";
    position: absolute;
    bottom: 0;
    left: 25%;
    width: 50%;
    height: 4px;
    border-radius: 999px;
    background: var(--accent-color);
}

/* =========================
   投稿一覧
========================= */

.posts {
    width: 100%;
    min-height: 300px;
}

.posts :deep(.tweet-card) {
    border-bottom: 1px solid var(--border-color);
}

.empty-message {
    text-align: center;
    color: var(--muted-text-color);
    padding: 60px 30px;
}

/* =========================
   モーダル共通
========================= */

.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);

    display: flex;
    justify-content: center;
    align-items: center;

    z-index: 1000;
}

/* =========================
   フォロー・フォロワー一覧
========================= */

.follow-modal {
    width: 500px;
    max-width: 90%;
    max-height: 70vh;

    background: var(--panel-bg);
    color: var(--text-color);

    border: 1px solid var(--border-color);
    border-radius: 16px;

    overflow-y: auto;
}

.follow-modal-header {
    position: sticky;
    top: 0;

    display: flex;
    justify-content: space-between;
    align-items: center;

    padding: 18px 20px;

    background: var(--panel-bg);
    border-bottom: 1px solid var(--border-color);
}

.follow-modal-header h2 {
    margin: 0;
    font-size: 20px;
}

.close-button {
    border: none;
    background: transparent;
    color: var(--text-color);
    font-size: 28px;
    cursor: pointer;
}

.close-button:hover {
    opacity: 0.7;
}

/* ユーザー一覧 */

.follow-user {
    display: flex;
    align-items: center;
    gap: 15px;

    padding: 15px 20px;
    cursor: pointer;
}

.follow-user:hover {
    background: var(--border-color);
}

.follow-user-icon {
    width: 50px;
    height: 50px;

    border-radius: 50%;
    background: var(--bg-color);
    border: 2px solid var(--border-color);

    color: var(--text-color);

    display: flex;
    align-items: center;
    justify-content: center;

    font-size: 28px;
    flex-shrink: 0;
}

.follow-user-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.follow-user-info strong {
    color: var(--text-color);
}

.follow-user-info span {
    color: var(--muted-text-color);
}

.empty-follow {
    text-align: center;
    color: var(--muted-text-color);
    padding: 40px 20px;
}
</style>
