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

          <span
            v-if="canViewPosts"
            class="post-count"
          >
            {{ tweets.length }}
          </span>
        </div>
      </header>

      <!-- カバー画像 -->
      <div
        class="cover"
        @click="openImagePreview(user.header_image_url, 'header')"
      >
        <img
          v-if="user.header_image_url"
          :src="user.header_image_url"
          alt="ヘッダー画像"
          class="cover-image"
        />
      </div>

      <!-- プロフィール情報 -->
      <section class="profile-info">

        <div
          class="profile-icon"
          @click="openImagePreview(user.icon_image_url, 'icon')"
        >
          <img
            v-if="user.icon_image_url"
            :src="user.icon_image_url"
            alt="プロフィール画像"
          />

          <span v-else>👤</span>
        </div>

        <!-- フォローボタン -->
        <button
          v-if="user.id !== currentUserId"
          class="follow-button"
          :disabled="isFollowProcessing"
          @click="toggleFollow"
        >
          {{
            followStatus === "accepted"
              ? "フォロー中"
              : followStatus === "pending"
                ? "申請中"
                : user.private_account
                  ? "フォロー申請"
                  : "フォローする"
          }}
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
            <span @click="openFollowing">
              <strong>{{ user.following_count || 0 }}</strong>
              フォロー中
            </span>

            <span @click="openFollowers">
              <strong>{{ user.followers_count || 0 }}</strong>
              フォロワー
            </span>
          </div>
        </div>

      </section>

      <!-- 閲覧できる場合だけタブを表示 -->
      <nav
        v-if="canViewPosts"
        class="profile-tabs"
      >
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
        v-if="canViewPosts && activeTab === 'posts'"
        class="posts"
      >
        <TweetCard
          v-for="tweet in tweets"
          :key="tweet.id"
          :tweet="tweet"
          @open="openTweet"
        />

        <p
          v-if="tweets.length === 0"
          class="empty-message"
        >
          まだポストがありません
        </p>
      </section>

      <!-- いいね -->
      <section
        v-if="canViewPosts && activeTab === 'likes'"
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

      <!-- 非公開アカウントの案内 -->
      <section
        v-if="userLoaded && !canViewPosts"
        class="private-message"
      >
        <div class="private-icon">🔒</div>

        <h2>このアカウントは非公開です</h2>

        <p>
          このユーザーのポストを見るには、
          フォローリクエストを送信して承認される必要があります。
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
          {{
            followModalType === "following"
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
        {{
          followModalType === "following"
            ? "まだフォローしていません"
            : "まだフォロワーがいません"
        }}
      </p>

    </div>
  </div>

  <!-- 画像プレビュー -->
  <div
    v-if="showImagePreview"
    class="image-preview-overlay"
    @click.self="closeImagePreview"
  >
    <div class="image-preview-modal">

      <button
        class="image-preview-close"
        @click="closeImagePreview"
      >
        ×
      </button>

      <img
        :src="previewImageUrl"
        :alt="
          previewImageType === 'icon'
            ? 'プロフィール画像'
            : 'ヘッダー画像'
        "
        :class="{
          'preview-icon': previewImageType === 'icon'
        }"
      />

    </div>
  </div>

  <!-- ポスト詳細モーダル -->
  <TweetModal
    v-if="selectedTweet"
    :tweet="selectedTweet"
    :can-back="tweetHistory.length > 0"
    @close="closeTweetModal"
    @update="updateTweet"
    @open-reply="openReplyTweet"
    @back="backTweetModal"
    @delete="deleteTweet"
  />

</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRoute, useRouter } from "vue-router"

import SidePanel from "@/components/SidePanel.vue"
import TweetCard from "@/components/TweetCard.vue"
import TweetModal from "@/components/TweetModal.vue"
import api from "@/api/axios"

const route = useRoute()
const router = useRouter()

// ユーザー情報
const user = ref({
  id: null,
  name: "",
  username: "",
  profile: "",
  private_account: false,
  followers_count: 0,
  following_count: 0,
  icon_image_url: null,
  header_image_url: null
})

// 投稿・いいね
const tweets = ref([])
const likedTweets = ref([])
const activeTab = ref("posts")

// 投稿を閲覧できるか
const canViewPosts = ref(false)

// ユーザー情報を取得済みか
const userLoaded = ref(false)

// フォロー状態
const followStatus = ref(null)
const isFollowProcessing = ref(false)

// ログインユーザー
const currentUserId = ref(null)

// フォロー一覧モーダル
const showFollowModal = ref(false)
const followModalType = ref("")
const followUsers = ref([])

// 画像プレビュー
const showImagePreview = ref(false)
const previewImageUrl = ref("")
const previewImageType = ref("")

// ポスト詳細モーダル
const selectedTweet = ref(null)

// 詳細表示の履歴
const tweetHistory = ref([])


// =========================
// 画像プレビュー
// =========================

// 画像プレビューを開く
const openImagePreview = (imageUrl, type) => {
  if (!imageUrl) return

  previewImageUrl.value = imageUrl
  previewImageType.value = type
  showImagePreview.value = true
}

// 画像プレビューを閉じる
const closeImagePreview = () => {
  showImagePreview.value = false
  previewImageUrl.value = ""
  previewImageType.value = ""
}


// =========================
// 画面遷移
// =========================

// タイムラインへ戻る
const goTimeline = () => {
  router.push("/timeline")
}


// =========================
// ユーザー情報取得
// =========================

// ログインユーザー取得
const fetchCurrentUser = async () => {
  try {
    const res = await api.get("/me")
    currentUserId.value = res.data.id
  } catch (error) {
    console.error("ログインユーザー取得エラー:", error)
  }
}

// ユーザー情報取得
const fetchUser = async () => {
  try {
    const res = await api.get(`/users/${route.params.id}`)

    user.value = {
      ...user.value,
      ...res.data
    }

    // 投稿を閲覧できるか確認
    canViewPosts.value = res.data.can_view_posts === true

    // フォロー状態を取得
    followStatus.value = res.data.follow_status || null

    userLoaded.value = true

  } catch (error) {
    console.error("ユーザー情報取得エラー:", error)

    alert(
      error.response?.data?.error ||
      "ユーザー情報を取得できませんでした"
    )
  }
}


// =========================
// ポスト取得
// =========================

// ユーザーのポスト取得
const fetchTweets = async () => {

  // 閲覧権限がなければ取得しない
  if (!canViewPosts.value) {
    tweets.value = []
    return
  }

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

  // 閲覧権限がなければ取得しない
  if (!canViewPosts.value) {
    likedTweets.value = []
    return
  }

  try {
    const res = await api.get(
      `/users/${user.value.id}/liked_tweets`
    )

    likedTweets.value = res.data

  } catch (error) {
    console.error("いいね取得エラー:", error)
  }
}


// =========================
// ポスト詳細モーダル
// =========================

// ポストをクリックしたとき
const openTweet = (tweet) => {
  if (!tweet) return

  // 新しいポストを開くときは履歴をリセット
  tweetHistory.value = []

  // 詳細モーダルを開く
  selectedTweet.value = { ...tweet }
}

// モーダルを閉じる
const closeTweetModal = () => {
  selectedTweet.value = null
  tweetHistory.value = []
}

// 返信ポストを開く
const openReplyTweet = (reply) => {
  if (!reply) return

  // 現在表示しているポストを履歴に保存
  if (selectedTweet.value) {
    tweetHistory.value.push(selectedTweet.value)
  }

  // 返信ポストを詳細表示
  selectedTweet.value = { ...reply }
}

// ひとつ前のポストに戻る
const backTweetModal = () => {
  if (tweetHistory.value.length === 0) return

  selectedTweet.value = tweetHistory.value.pop()
}


// =========================
// ポストの更新
// =========================

// 各ポスト一覧の内容を更新
const updateTweet = (updatedTweet) => {
  if (!updatedTweet?.id) return

  const updateList = (list) => {
    list.value = list.value.map(tweet => {
      if (tweet.id === updatedTweet.id) {
        return {
          ...tweet,
          ...updatedTweet
        }
      }

      return tweet
    })
  }

  // 各一覧のポスト情報を更新
  updateList(tweets)
  updateList(likedTweets)

  // いいね一覧への追加・削除
  if (typeof updatedTweet.liked === "boolean") {

    if (updatedTweet.liked) {
      const exists = likedTweets.value.some(
        tweet => tweet.id === updatedTweet.id
      )

      if (!exists) {
        likedTweets.value.unshift({ ...updatedTweet })
      }

    } else {
      likedTweets.value = likedTweets.value.filter(
        tweet => tweet.id !== updatedTweet.id
      )
    }
  }

  // 詳細モーダルで表示しているポストも更新
  if (selectedTweet.value?.id === updatedTweet.id) {
    selectedTweet.value = {
      ...selectedTweet.value,
      ...updatedTweet
    }
  }

  // 履歴内のポストも更新
  tweetHistory.value = tweetHistory.value.map(tweet => {
    if (tweet.id === updatedTweet.id) {
      return {
        ...tweet,
        ...updatedTweet
      }
    }

    return tweet
  })
}


// =========================
// ポスト削除
// =========================

const deleteTweet = async (id) => {
  try {
    // Railsに削除リクエスト
    await api.delete(`/tweets/${id}`)

    // 各一覧から削除
    tweets.value = tweets.value.filter(
      tweet => tweet.id !== id
    )

    likedTweets.value = likedTweets.value.filter(
      tweet => tweet.id !== id
    )

    // 履歴からも削除
    tweetHistory.value = tweetHistory.value.filter(
      tweet => tweet.id !== id
    )

    // 詳細モーダルを閉じる
    closeTweetModal()

  } catch (error) {
    console.error("ポスト削除エラー:", error)

    alert(
      error.response?.data?.error ||
      "ポストの削除に失敗しました"
    )
  }
}


// =========================
// フォロー処理
// =========================

// フォロー・フォロー解除・申請取り消し
const toggleFollow = async () => {
  if (isFollowProcessing.value) return

  isFollowProcessing.value = true

  try {
    // フォロー中または申請中なら解除
    if (followStatus.value) {
      const previousStatus = followStatus.value

      await api.delete(
        `/users/${user.value.id}/unfollow/${user.value.id}`
      )

      followStatus.value = null

      // 承認済みの場合のみフォロワー数を減らす
      if (previousStatus === "accepted") {
        user.value.followers_count = Math.max(
          0,
          user.value.followers_count - 1
        )
      }

    } else {
      // フォローまたはフォロー申請
      const res = await api.post(
        `/users/${user.value.id}/follow`
      )

      followStatus.value = res.data.status

      // 承認済みの場合のみフォロワー数を増やす
      if (res.data.status === "accepted") {
        user.value.followers_count++
      }
    }

  } catch (error) {
    console.error("フォロー処理エラー:", error)

    alert(
      error.response?.data?.error ||
      "フォロー処理に失敗しました"
    )

  } finally {
    isFollowProcessing.value = false
  }
}


// =========================
// フォロー一覧
// =========================

// フォロー中一覧
const openFollowing = async () => {
  try {
    const res = await api.get(
      `/users/${user.value.id}/following`
    )

    followUsers.value = res.data
    followModalType.value = "following"
    showFollowModal.value = true

  } catch (error) {
    console.error("フォロー中一覧取得エラー:", error)

    alert(
      error.response?.data?.error ||
      "フォロー中一覧を取得できませんでした"
    )
  }
}

// フォロワー一覧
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

    alert(
      error.response?.data?.error ||
      "フォロワー一覧を取得できませんでした"
    )
  }
}

// フォロー一覧モーダルを閉じる
const closeFollowModal = () => {
  showFollowModal.value = false
}


// =========================
// 初期処理
// =========================

onMounted(async () => {
  await fetchCurrentUser()
  await fetchUser()

  // 投稿を閲覧できる場合だけ取得
  if (userLoaded.value && canViewPosts.value) {
    await fetchTweets()
    await fetchLikedTweets()
  }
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
    margin-left: var(--sidebar-width);
    width: calc(100% - var(--sidebar-width));
    min-height: 100vh;
    border-left: 1px solid var(--border-color);
    box-sizing: border-box;
}

/* =========================
   ヘッダー
========================= */

.profile-header {
    position: sticky;
    top: 0;
    z-index: 100;

    min-height: 70px;
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 0 20px;

    background: var(--bg-color);
    border-bottom: 1px solid var(--border-color);
    box-sizing: border-box;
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

/* =========================
   カバー画像
========================= */

.cover {
    position: relative;
    height: 220px;

    background: linear-gradient(
        135deg,
        #60a5fa,
        #a78bfa,
        #34d399
    );

    overflow: hidden;
    cursor: zoom-in;
}

.cover-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

/* =========================
   プロフィール情報
========================= */

.profile-info {
    position: relative;
    padding: 20px 30px 25px;
    box-sizing: border-box;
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
    overflow: hidden;
    cursor: zoom-in;
}

.profile-icon img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
    display: block;
}

/* ユーザー情報 */

.user-info {
    margin-top: 65px;
    overflow-wrap: anywhere;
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
    line-height: 1.7;
}

/* =========================
   フォロー情報
========================= */

.follow-info {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 20px;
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

.follow-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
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
    min-width: 0;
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
    box-sizing: border-box;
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

    padding: 16px;
    box-sizing: border-box;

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
    max-width: 100%;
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

    z-index: 1;
}

.follow-modal-header h2 {
    margin: 0;
    font-size: 20px;
}

.close-button {
    flex-shrink: 0;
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
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
    overflow-wrap: anywhere;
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

/* =========================
   非公開アカウントの案内
========================= */

.private-message {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    min-height: 300px;
    padding: 40px 30px;

    text-align: center;
    box-sizing: border-box;
}

.private-icon {
    font-size: 45px;
    margin-bottom: 15px;
}

.private-message h2 {
    font-size: 20px;
    font-weight: 800;
    margin-bottom: 12px;
    color: var(--text-color);
}

.private-message p {
    max-width: 400px;
    font-size: 14px;
    line-height: 1.8;
    color: var(--muted-text-color);
}

/* =========================
   画像プレビュー
========================= */

.image-preview-overlay {
    position: fixed;
    inset: 0;

    z-index: 2000;

    display: flex;
    justify-content: center;
    align-items: center;

    padding: 16px;
    box-sizing: border-box;

    background: rgba(0, 0, 0, 0.85);
}

.image-preview-modal {
    position: relative;

    display: flex;
    justify-content: center;
    align-items: center;

    max-width: 90vw;
    max-height: 85vh;
}

.image-preview-modal img {
    display: block;

    max-width: 90vw;
    max-height: 85vh;

    object-fit: contain;

    border-radius: 12px;
}

.image-preview-modal img.preview-icon {
    width: min(500px, 80vw);
    height: min(500px, 80vw);

    border-radius: 50%;
    object-fit: cover;
}

.image-preview-close {
    position: absolute;
    top: -45px;
    right: -5px;

    width: 40px;
    height: 40px;

    border: none;
    border-radius: 50%;

    background: rgba(255, 255, 255, 0.15);
    color: white;

    font-size: 30px;
    cursor: pointer;

    display: flex;
    justify-content: center;
    align-items: center;
}

.image-preview-close:hover {
    background: rgba(255, 255, 255, 0.3);
}

/* =========================
   タブレット
========================= */

@media (max-width: 900px) {
    .profile-info {
        padding-left: 22px;
        padding-right: 22px;
    }

    .profile-icon {
        left: 22px;
        width: 130px;
        height: 130px;
        top: -65px;
    }

    .user-info {
        margin-top: 60px;
    }

    .profile-tabs {
        height: 56px;
    }

    .profile-tabs button {
        font-size: 14px;
    }
}

/* =========================
   スマートフォン
========================= */

@media (max-width: 600px) {
    .profile-header {
        min-height: 64px;
        padding: 0 12px;
        gap: 10px;
    }

    .profile-header h1 {
        font-size: 18px;
    }

    .back-button {
        width: 36px;
        height: 36px;
        font-size: 23px;
    }

    .cover {
        height: 150px;
    }

    .profile-info {
        padding: 16px 14px 22px;
    }

    .profile-icon {
        top: -48px;
        left: 14px;
        width: 96px;
        height: 96px;
        font-size: 55px;
    }

    .follow-button {
        padding: 8px 12px;
        font-size: 12px;
    }

    .user-info {
        margin-top: 60px;
    }

    .user-info h2 {
        font-size: 21px;
    }

    .username {
        font-size: 13px;
        margin-bottom: 14px;
    }

    .bio {
        font-size: 14px;
    }

    .follow-info {
        font-size: 13px;
        gap: 10px 16px;
    }

    .profile-tabs {
        height: 52px;
    }

    .profile-tabs button {
        font-size: 13px;
    }

    .profile-tabs button.active::after {
        height: 3px;
    }

    .empty-message {
        padding: 45px 16px;
        font-size: 14px;
    }

    .follow-modal-header {
        padding: 15px;
    }

    .follow-modal-header h2 {
        font-size: 18px;
    }

    .follow-user {
        padding: 12px 15px;
        gap: 10px;
    }

    .follow-user-icon {
        width: 42px;
        height: 42px;
        font-size: 23px;
    }

    .private-message {
        padding: 35px 18px;
    }

    .private-message h2 {
        font-size: 18px;
    }

    .private-message p {
        font-size: 13px;
    }

    .image-preview-modal {
        max-width: 100%;
    }

    .image-preview-modal img.preview-icon {
        width: min(350px, 75vw);
        height: min(350px, 75vw);
    }

    .image-preview-close {
        top: -40px;
        right: 0;
    }
}
</style>