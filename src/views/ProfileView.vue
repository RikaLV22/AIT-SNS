
<template>
    <div class="profile-page">

        <SidePanel />

        <main class="profile-content">
            <header class="profile-header">
                <button class="back-button" @click="goTimeline">
                    ←
                </button>

                <div>
                    <h1>プロフィール</h1>
                    <span class="post-count">{{ tweets.length }}</span>
                </div>
            </header>

            <!-- ヘッダー画像：クリックでプレビュー -->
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

            <section class="profile-info">

                <!-- プロフィールアイコン：クリックでプレビュー -->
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

                <button
                    class="profile-edit"
                    @click="showEditModal = true"
                >
                    プロフィールを編集
                </button>

                <button
                    v-if="user.id !== currentUserId"
                    class="follow-button"
                    @click="toggleFollow"
                >
                    {{ isFollowing ? "フォロー解除" : "フォロー" }}
                </button>

                <div class="user-info">
                    <h2>{{ user.name }}</h2>

                    <p class="username">
                        @{{ user.username }}
                    </p>

                    <p class="bio">
                        {{ user.profile }}
                    </p>

                    <div class="user-detail">
                        <span>愛知県</span>
                        <span>2026年8月から参加</span>
                    </div>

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

            <!-- プロフィールタブ -->
            <nav class="profile-tabs">
                <button
                    class="tab"
                    :class="{ active: activeTab === 'posts' }"
                    @click="activeTab = 'posts'"
                >
                    ポスト
                </button>

                <button
                    class="tab"
                    :class="{ active: activeTab === 'replies' }"
                    @click="activeTab = 'replies'"
                >
                    返信
                </button>

                <button
                    class="tab"
                    :class="{ active: activeTab === 'retweets' }"
                    @click="activeTab = 'retweets'"
                >
                    リポスト
                </button>

                <button
                    class="tab"
                    :class="{ active: activeTab === 'likes' }"
                    @click="activeTab = 'likes'"
                >
                    いいね
                </button>
            </nav>

            <!-- 投稿一覧 -->
            <section class="posts">

                <!-- ポスト -->
                <div v-if="activeTab === 'posts'">
                    <TweetCard
                        v-for="tweet in tweets"
                        :key="tweet.id"
                        :tweet="tweet"
                        @open="openTweet"
                        @update="updateTweet"
                        @delete="deleteTweet"
                        @reply="openReply"
                        @retweet="handleRetweet"
                    />

                    <div
                        v-if="tweets.length === 0"
                        class="empty-post"
                    >
                        <h2>まだポストがありません</h2>
                        <p>ポストをするとここに表示されます</p>
                    </div>
                </div>

                <!-- 返信一覧 -->
                <div v-if="activeTab === 'replies'">
                    <TweetCard
                        v-for="tweet in replies"
                        :key="tweet.id"
                        :tweet="tweet"
                        @open="openTweet"
                        @update="updateTweet"
                        @reply="openReply"
                        @retweet="handleRetweet"
                    />

                    <div
                        v-if="replies.length === 0"
                        class="empty-post"
                    >
                        <h2>まだ返信がありません</h2>
                        <p>返信をするとここに表示されます</p>
                    </div>
                </div>

                <!-- リポスト一覧 -->
                <div v-if="activeTab === 'retweets'">
                    <TweetCard
                        v-for="tweet in retweetedTweets"
                        :key="tweet.id"
                        :tweet="tweet"
                        @open="openTweet"
                        @update="updateTweet"
                        @reply="openReply"
                        @retweet="handleRetweet"
                    />

                    <div
                        v-if="retweetedTweets.length === 0"
                        class="empty-post"
                    >
                        <h2>まだリポストがありません</h2>
                        <p>リポストした投稿がここに表示されます</p>
                    </div>
                </div>

                <!-- いいね一覧 -->
                <div v-if="activeTab === 'likes'">
                    <TweetCard
                        v-for="tweet in likedTweets"
                        :key="tweet.id"
                        :tweet="tweet"
                        @open="openTweet"
                        @update="updateTweet"
                        @reply="openReply"
                        @retweet="handleRetweet"
                    />

                    <div
                        v-if="likedTweets.length === 0"
                        class="empty-post"
                    >
                        <h2>まだいいねした投稿がありません</h2>
                        <p>いいねした投稿がここに表示されます</p>
                    </div>
                </div>

            </section>
        </main>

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
                        <strong>{{ followUser.name }}</strong>
                        <span>@{{ followUser.username }}</span>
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

    </div>

    <!-- プロフィール編集モーダル -->
    <div
        v-if="showEditModal"
        class="modal-overlay"
        @click.self="showEditModal = false"
    >
        <div class="edit-modal">

            <div class="modal-header">
                <h2>プロフィールを編集</h2>

                <button
                    class="close-button"
                    @click="showEditModal = false"
                >
                    ×
                </button>
            </div>

            <div class="edit-form">

                <label>
                    名前
                    <input
                        v-model="editUser.name"
                        type="text"
                        placeholder="名前"
                    />
                </label>

                <label>
                    ユーザー名
                    <input
                        v-model="editUser.username"
                        type="text"
                        placeholder="/username"
                    />
                </label>

                <label>
                    プロフィール
                    <textarea
                        v-model="editUser.profile"
                        placeholder="プロフィールを入力"
                        rows="4"
                    ></textarea>
                </label>

                <!-- アイコン画像編集 -->
                <div class="edit-image-section">
                    <p>アイコン画像</p>

                    <img
                        v-if="iconPreview || user.icon_image_url"
                        :src="iconPreview || user.icon_image_url"
                        alt="アイコンプレビュー"
                        class="edit-icon-preview"
                    />

                    <button
                        type="button"
                        class="image-select-button"
                        @click="selectIconImage"
                    >
                        アイコン画像を選択
                    </button>

                    <input
                        ref="iconInput"
                        type="file"
                        accept="image/*"
                        @change="handleIconChange"
                        hidden
                    />
                </div>

                <!-- ヘッダー画像編集 -->
                <div class="edit-image-section">
                    <p>ヘッダー画像</p>

                    <img
                        v-if="headerPreview || user.header_image_url"
                        :src="headerPreview || user.header_image_url"
                        alt="ヘッダープレビュー"
                        class="edit-header-preview"
                    />

                    <button
                        type="button"
                        class="image-select-button"
                        @click="selectHeaderImage"
                    >
                        ヘッダー画像を選択
                    </button>

                    <input
                        ref="headerInput"
                        type="file"
                        accept="image/*"
                        @change="handleHeaderChange"
                        hidden
                    />
                </div>

            </div>

            <button
                class="save-profile"
                @click="updateProfile"
            >
                保存
            </button>

        </div>
    </div>

    <!-- 画像プレビューモーダル -->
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
                :alt="previewImageType === 'icon'
                    ? 'プロフィール画像'
                    : 'ヘッダー画像'"
                :class="{
                    'preview-icon': previewImageType === 'icon'
                }"
            />

        </div>
    </div>

    <!-- ツイート詳細モーダル -->
    <TweetModal
        v-if="showTweetModal && selectedTweet"
        :tweet="selectedTweet"
        :canBack="tweetHistory.length > 0"
        @close="closeTweetModal"
        @update="updateTweet"
        @delete="deleteTweet"
        @openReply="openReplyTweet"
        @back="backTweetModal"
    />

</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"

import SidePanel from "@/components/SidePanel.vue"
import TweetCard from "@/components/TweetCard.vue"
import TweetModal from "@/components/TweetModal.vue"

import api from "@/api/axios"

const router = useRouter()

const goTimeline = () => {
    router.push("/timeline")
}

// 投稿一覧
const tweets = ref([])
const likedTweets = ref([])
const replies = ref([])
const retweetedTweets = ref([])

const activeTab = ref("posts")
const showEditModal = ref(false)

const currentUserId = ref(null)
const isFollowing = ref(false)

const showFollowModal = ref(false)
const followModalType = ref("")
const followUsers = ref([])

// ツイート詳細モーダル
const showTweetModal = ref(false)
const selectedTweet = ref(null)
const tweetHistory = ref([])

// アイコン画像
const iconInput = ref(null)
const iconPreview = ref("")

// ヘッダー画像
const headerInput = ref(null)
const headerPreview = ref("")

// 画像プレビュー
const showImagePreview = ref(false)
const previewImageUrl = ref("")
const previewImageType = ref("")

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

// アイコン画像を選択
const selectIconImage = () => {
    iconInput.value?.click()
}

// ヘッダー画像を選択
const selectHeaderImage = () => {
    headerInput.value?.click()
}

// アイコン画像のプレビュー
const handleIconChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (iconPreview.value) {
        URL.revokeObjectURL(iconPreview.value)
    }

    iconPreview.value = URL.createObjectURL(file)
}

// ヘッダー画像のプレビュー
const handleHeaderChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (headerPreview.value) {
        URL.revokeObjectURL(headerPreview.value)
    }

    headerPreview.value = URL.createObjectURL(file)
}

// 編集用ユーザー情報
const editUser = ref({
    name: "",
    username: "",
    profile: ""
})

// ユーザー情報
const user = ref({
    id: null,
    name: "名前",
    username: "username",
    profile: "AIT COMMUNITYを利用しています",
    location: "愛知県",
    followers_count: 0,
    following_count: 0
})

// ユーザー情報取得
const fetchUser = async () => {
    try {
        const res = await api.get("/me")

        currentUserId.value = res.data.id

        user.value = {
            ...user.value,
            ...res.data
        }

        editUser.value = {
            name: user.value.name || "",
            username: user.value.username || "",
            profile: user.value.profile || ""
        }

    } catch (error) {
        console.error("ユーザー情報取得エラー:", error)
    }
}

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
    }
}

// フォローモーダルを閉じる
const closeFollowModal = () => {
    showFollowModal.value = false
}

// 投稿取得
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
        console.error("投稿取得エラー", error)
    }
}

// いいねした投稿取得
const fetchLikedTweets = async () => {
    try {
        const res = await api.get("/tweets")

        likedTweets.value = res.data
            .map(item => {
                return item.tweet || item
            })
            .filter(tweet => {
                return tweet.liked
            })

    } catch (error) {
        console.error("いいね取得エラー:", error)
    }
}

// 返信一覧を取得
const fetchReplies = async () => {
    try {
        const res = await api.get(
            `/users/${user.value.id}/replies`
        )

        replies.value = res.data

    } catch (error) {
        console.error("返信取得エラー:", error)
    }
}

// リポスト一覧を取得
const fetchRetweets = async () => {
    try {
        const res = await api.get(
            `/users/${user.value.id}/retweets`
        )

        retweetedTweets.value = res.data

    } catch (error) {
        console.error("リポスト取得エラー:", error)
    }
}

// 初期読み込み
onMounted(async () => {
    await fetchUser()

    if (!user.value.id) return

    await fetchTweets()
    await fetchLikedTweets()
    await fetchReplies()
    await fetchRetweets()
})

/* =========================
   ツイート詳細モーダル
========================= */

// 投稿を開く
const openTweet = (tweet) => {
    if (!tweet) return

    tweetHistory.value = []
    selectedTweet.value = { ...tweet }
    showTweetModal.value = true
}

// モーダルを閉じる
const closeTweetModal = () => {
    showTweetModal.value = false
    selectedTweet.value = null
    tweetHistory.value = []
}

// 返信の詳細を開く
const openReplyTweet = (reply) => {
    if (!reply) return

    if (selectedTweet.value) {
        tweetHistory.value.push(selectedTweet.value)
    }

    selectedTweet.value = { ...reply }
}

// 前の投稿に戻る
const backTweetModal = () => {
    const previousTweet = tweetHistory.value.pop()

    if (previousTweet) {
        selectedTweet.value = previousTweet
    }
}

/* =========================
   投稿情報の同期
========================= */

// 投稿更新
const updateTweet = (updatedTweet) => {
    if (!updatedTweet?.id) return

    // 既存の一覧内にある投稿を更新
    const updateList = (list) => {
        return list.map(tweet => {
            if (tweet.id === updatedTweet.id) {
                return {
                    ...tweet,
                    ...updatedTweet
                }
            }

            return tweet
        })
    }

    tweets.value = updateList(tweets.value)
    replies.value = updateList(replies.value)
    likedTweets.value = updateList(likedTweets.value)
    retweetedTweets.value = updateList(retweetedTweets.value)

    // いいね一覧への追加・削除
    if (updatedTweet.liked === true) {
        const exists = likedTweets.value.some(
            tweet => tweet.id === updatedTweet.id
        )

        if (!exists) {
            likedTweets.value.unshift({ ...updatedTweet })
        }
    } else if (updatedTweet.liked === false) {
        likedTweets.value = likedTweets.value.filter(
            tweet => tweet.id !== updatedTweet.id
        )
    }

    // リポスト一覧への追加・削除
    if (updatedTweet.retweeted === true) {
        const exists = retweetedTweets.value.some(
            tweet => tweet.id === updatedTweet.id
        )

        if (!exists) {
            retweetedTweets.value.unshift({ ...updatedTweet })
        }
    } else if (updatedTweet.retweeted === false) {
        retweetedTweets.value = retweetedTweets.value.filter(
            tweet => tweet.id !== updatedTweet.id
        )
    }

    // モーダル内の投稿情報も更新
    if (selectedTweet.value?.id === updatedTweet.id) {
        selectedTweet.value = {
            ...selectedTweet.value,
            ...updatedTweet
        }
    }

    // モーダルの履歴内にある投稿情報も更新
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

// 投稿削除
const deleteTweet = async (id) => {
    if (!id) return

    try {
        // Rails側の投稿を削除
        await api.delete(`/tweets/${id}`)

        // すべての一覧から削除
        tweets.value = tweets.value.filter(
            tweet => tweet.id !== id
        )

        replies.value = replies.value.filter(
            tweet => tweet.id !== id
        )

        likedTweets.value = likedTweets.value.filter(
            tweet => tweet.id !== id
        )

        retweetedTweets.value = retweetedTweets.value.filter(
            tweet => tweet.id !== id
        )

        // モーダルの履歴からも削除
        tweetHistory.value = tweetHistory.value.filter(
            tweet => tweet.id !== id
        )

        closeTweetModal()

        alert("投稿を削除しました")

    } catch (error) {
        console.error("投稿削除エラー:", error)
        alert("投稿の削除に失敗しました")
    }
}

// 返信
const openReply = (tweet) => {
    console.log("返信:", tweet)
}

// リポスト
const handleRetweet = (tweet) => {
    console.log("リポスト:", tweet)
}

/* =========================
   プロフィール更新
========================= */

const updateProfile = async () => {
    try {
        const formData = new FormData()

        formData.append("user[name]", editUser.value.name)
        formData.append("user[username]", editUser.value.username)
        formData.append("user[profile]", editUser.value.profile)

        // アイコン画像
        const iconFile = iconInput.value?.files?.[0]

        if (iconFile) {
            formData.append("user[icon_image]", iconFile)
        }

        // ヘッダー画像
        const headerFile = headerInput.value?.files?.[0]

        if (headerFile) {
            formData.append("user[header_image]", headerFile)
        }

        const res = await api.put(
            `/users/${user.value.id}`,
            formData
        )

        // 更新されたユーザー情報を反映
        user.value = {
            ...user.value,
            ...res.data.user
        }

        editUser.value = {
            name: user.value.name || "",
            username: user.value.username || "",
            profile: user.value.profile || ""
        }

        // プレビューをリセット
        if (iconPreview.value) {
            URL.revokeObjectURL(iconPreview.value)
        }

        if (headerPreview.value) {
            URL.revokeObjectURL(headerPreview.value)
        }

        iconPreview.value = ""
        headerPreview.value = ""

        // ファイル入力をリセット
        if (iconInput.value) {
            iconInput.value.value = ""
        }

        if (headerInput.value) {
            headerInput.value.value = ""
        }

        showEditModal.value = false

        alert("プロフィールを更新しました")

    } catch (error) {
        console.error("プロフィール更新エラー", error)

        if (error.response?.data?.errors) {
            alert(error.response.data.errors.join("\n"))
        } else {
            alert("プロフィールの更新に失敗しました")
        }
    }
}

// フォロー処理
const toggleFollow = async () => {
    try {
        if (isFollowing.value) {
            await api.delete(
                `/users/${user.value.id}/unfollow/${user.value.id}`
            )

            isFollowing.value = false

        } else {
            await api.post(
                `/users/${user.value.id}/follow`,
                {
                    followed_id: user.value.id
                }
            )

            isFollowing.value = true
        }

    } catch (error) {
        console.error("フォロー処理エラー:", error)
        alert("フォロー処理に失敗しました")
    }
}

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
   プロフィールヘッダー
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
   ヘッダー画像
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

    background: var(--bg-color);
    border: none;
    border-radius: 50%;

    color: var(--text-color);
    font-size: 80px;
    cursor: zoom-in;

    box-shadow:
        0 0 12px rgba(255, 255, 255, 0.18),
        0 0 28px rgba(255, 255, 255, 0.14),
        0 0 45px rgba(255, 255, 255, 0.08),
        0 5px 15px rgba(0, 0, 0, 0.3);

    box-sizing: border-box;
}

.profile-icon img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
    display: block;
}

/* プロフィール編集ボタン */
.profile-edit {
    float: right;
    padding: 10px 20px;

    border: 1px solid var(--border-color);
    border-radius: 999px;

    background: var(--panel-bg);
    color: var(--text-color);

    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
}

.profile-edit:hover {
    background: var(--border-color);
}

/* フォローボタン */
.follow-button {
    float: right;
    margin-left: 10px;
    padding: 10px 20px;

    border: none;
    border-radius: 999px;

    background: var(--accent-color);
    color: white;

    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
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
}

.username {
    margin: 3px 0 20px;
    color: var(--muted-text-color);
}

.bio {
    font-size: 16px;
    margin-bottom: 18px;
    line-height: 1.7;
}

.user-detail {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 20px;
    color: var(--muted-text-color);
    font-size: 14px;
    margin-bottom: 18px;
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
   プロフィールタブ
========================= */
.profile-tabs {
    display: flex;
    height: 60px;
    border-bottom: 1px solid var(--border-color);
}

.tab {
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

.tab:hover {
    background: var(--border-color);
}

.tab.active {
    color: var(--text-color);
}

.tab.active::after {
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
    min-height: 300px;
    width: 100%;
    box-sizing: border-box;
}

.posts :deep(.tweet-card) {
    border-bottom: 1px solid var(--border-color);
}

.empty-post {
    padding: 60px 30px;
    text-align: center;
}

.empty-post h2 {
    margin-bottom: 10px;
    font-size: 24px;
}

.empty-post p {
    color: var(--muted-text-color);
}

/* =========================
   モーダル共通
========================= */
.modal-overlay {
    position: fixed;
    inset: 0;

    display: flex;
    justify-content: center;
    align-items: center;

    padding: 16px;
    box-sizing: border-box;

    background: rgba(0, 0, 0, 0.55);

    z-index: 1000;
}

/* =========================
   プロフィール編集モーダル
========================= */
.edit-modal {
    position: relative;
    isolation: isolate;

    width: 500px;
    max-width: 100%;
    max-height: 85vh;

    overflow-y: auto;

    background: var(--panel-bg);
    color: var(--text-color);
    opacity: 1;

    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 20px;

    padding: 24px;

    box-shadow:
        0 20px 60px rgba(0, 0, 0, 0.25),
        0 2px 8px rgba(255, 255, 255, 0.12),
        inset 0 1px 0 rgba(255, 255, 255, 0.3);

    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);

    box-sizing: border-box;
}

.edit-modal::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(255, 255, 255, 0.55);
    pointer-events: none;
}

/* モーダルヘッダー */
.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 24px;
}

.modal-header h2 {
    margin: 0;
    font-size: 22px;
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

/* =========================
   編集フォーム
========================= */
.edit-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.edit-form label {
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-weight: bold;
}

.edit-form input,
.edit-form textarea {
    width: 100%;
    padding: 12px;

    border: 1px solid var(--border-color);
    border-radius: 8px;

    background: var(--bg-color);
    color: var(--text-color);

    font-size: 15px;
    font-family: inherit;

    box-sizing: border-box;
}

.edit-form input::placeholder,
.edit-form textarea::placeholder {
    color: var(--muted-text-color);
}

.edit-form input:focus,
.edit-form textarea:focus {
    outline: none;
    border-color: var(--accent-color);
}

.edit-form textarea {
    resize: vertical;
}

/* =========================
   画像編集
========================= */
.edit-image-section {
    margin-top: 5px;
}

.edit-image-section p {
    margin-bottom: 10px;
    font-weight: bold;
}

.edit-icon-preview {
    width: 90px;
    height: 90px;
    border-radius: 50%;
    object-fit: cover;
    display: block;
    margin-bottom: 10px;
}

.edit-header-preview {
    width: 100%;
    max-height: 140px;
    aspect-ratio: 3 / 1;
    object-fit: cover;
    display: block;
    margin-bottom: 10px;
    border-radius: 8px;
}

.image-select-button {
    padding: 9px 16px;

    border: 1px solid var(--border-color);
    border-radius: 999px;

    background: var(--bg-color);
    color: var(--text-color);

    font-weight: bold;
    cursor: pointer;
}

.image-select-button:hover {
    background: var(--border-color);
}

/* =========================
   プロフィール保存ボタン
========================= */
.save-profile {
    width: 100%;
    margin-top: 24px;
    padding: 12px;

    border: none;
    border-radius: 999px;

    background: var(--accent-color);
    color: white;

    font-size: 16px;
    font-weight: bold;

    cursor: pointer;
}

.save-profile:hover {
    opacity: 0.8;
}

/* =========================
   フォロー一覧モーダル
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
}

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
    flex-shrink: 0;
    width: 50px;
    height: 50px;

    border-radius: 50%;
    background: var(--bg-color);

    display: flex;
    align-items: center;
    justify-content: center;

    font-size: 28px;
}

.follow-user-info {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
    overflow-wrap: anywhere;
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
   画像プレビューモーダル
========================= */
.image-preview-overlay {
    position: fixed;
    inset: 0;

    display: flex;
    justify-content: center;
    align-items: center;

    padding: 16px;
    box-sizing: border-box;

    background: rgba(0, 0, 0, 0.85);

    z-index: 2000;
}

.image-preview-modal {
    position: relative;

    display: flex;
    justify-content: center;
    align-items: center;

    width: 90%;
    height: 85%;
}

.image-preview-modal img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 8px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
}

.image-preview-modal img.preview-icon {
    width: min(450px, 80vw);
    height: min(450px, 80vw);
    border-radius: 50%;
    object-fit: cover;
}

.image-preview-close {
    position: absolute;
    top: -35px;
    right: 0;

    width: 45px;
    height: 45px;

    border: none;
    border-radius: 50%;

    background: rgba(255, 255, 255, 0.15);
    color: white;

    font-size: 32px;
    cursor: pointer;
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

    .tab {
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

    .profile-edit,
    .follow-button {
        padding: 8px 12px;
        font-size: 12px;
    }

    .follow-button {
        margin-left: 6px;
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

    .user-detail {
        font-size: 12px;
        gap: 8px 14px;
    }

    .follow-info {
        font-size: 13px;
        gap: 10px 16px;
    }

    .profile-tabs {
        height: 52px;
    }

    .tab {
        font-size: 12px;
    }

    .tab.active::after {
        height: 3px;
    }

    .empty-post {
        padding: 45px 16px;
    }

    .empty-post h2 {
        font-size: 19px;
    }

    .empty-post p {
        font-size: 13px;
    }

    .edit-modal {
        padding: 18px;
        border-radius: 16px;
    }

    .modal-header h2 {
        font-size: 18px;
    }

    .edit-form {
        gap: 16px;
    }

    .edit-form input,
    .edit-form textarea {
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

    .image-preview-modal {
        width: 100%;
        height: 75%;
    }

    .image-preview-close {
        top: -40px;
        right: 0;
    }
}

</style>
