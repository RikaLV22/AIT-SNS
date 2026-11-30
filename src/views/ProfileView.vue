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
                <div class="cover">
                </div>
                    <section class="profile-info">

                <div class="profile-icon" @click="selectIconImage">
                    <img
                        v-if="iconPreview || user.icon_image_url"
                        :src="iconPreview || user.icon_image_url"
                        alt="プロフィール画像"
                    />
                    <span v-else>👤</span>

                    <input
                        ref="iconInput"
                        type="file"
                        accept="image/*"
                        @change="handleIconChange"
                        hidden
                    />
                </div>

                        <button class="profile-edit"
                                @click="showEditModal = true">
                            プロフィールを編集
                        </button>
                        <button
                        v-if="user.id!== currentUserId"
                        class="follow-button"
                        @click="toggleFollow"
                        >
                            {{  isFollowing ? "フォロー解除" : "フォロー" }}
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
                                    <span> 愛知県 </span>  
                                    <span> 2026年8月から参加 </span> 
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
                    <section class="posts">
                        <div 
                            v-if="activeTab === 'posts'">
                            <TweetCard
                                v-for="tweet in tweets"
                                :key="tweet.id"
                                :tweet="tweet"
                                @open="openTweet"
                                @update="updateTweet"
                                @delete="deleteTweet"
                                @reply="openReply"
                                @retweet="handleRetweet"/>
                            <div
                                v-if="tweets.length === 0"
                                class="empty-post">

                                <h2>まだポストがありません</h2>
                                <p>ポストをするとここに表示されます</p>
                            </div>
                        </div>
                    <div
                    v-if="activeTab === 'likes'">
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
                        class="empty-post">
                        <h2>まだいいねした投稿がありません</h2>
                        <p>いいねした投稿がここに表示されます</p>
                        </div>
                    </div>
                    </section>
        </main>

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
     
    <div v-if="showEditModal" class="modal-overlay" @click.self="showEditModal = false">
        <div class="edit-modal">
            <div class="modal-header">
                <h2>プロフィールを編集</h2>
                <button
                class="close-button"
                @click="showEditModal = false">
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
            </div>

            <button
            class="save-profile"
            @click="updateProfile">
            保存
            </button>
        </div>
    </div>
    
</template>
<script setup>
import { ref,onMounted } from "vue"
import { useRouter } from "vue-router"
import SidePanel from "@/components/SidePanel.vue"
import TweetCard from "@/components/TweetCard.vue"
import api from "@/api/axios"
const router = useRouter()
const goTimeline = () => {
    router.push("/timeline")
}  
const tweets = ref([])
const likedTweets = ref([])
const activeTab = ref("posts")
const showEditModal = ref(false)
const currentUserId = ref(null)
const isFollowing = ref(false)
const showFollowModal = ref(false)
const followModalType = ref("")
const followUsers = ref([])
const iconInput = ref(null)
const iconPreview = ref("")

const selectIconImage = () => {
    iconInput.value?.click()
}

const handleIconChange = (event) => {
    const file = event.target.files[0]

    if (!file) return

    iconPreview.value = URL.createObjectURL(file)
}

const editUser = ref({
    name: "",
    username: "",
    profile: ""
})

const user = ref ({
    id: null,
    name: "名前",
    username: "username",
    profile: "AIT COMMUNITYを利用しています",
    location: "愛知県",
    followers_count: 0,
    following_count: 0
})

const fetchUser = async () => {
    try {
        const res = 
        await api.get("/me")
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
    }
    catch (error) {
        console.error(
            "ユーザー情報取得エラー:",
            error
        )
    }
}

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

const fetchTweets = async () => {
    try {
        const res = 
        await api.get("/tweets")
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

const fetchLikedTweets = async () => {

    try {

        const res =
            await api.get("/tweets")


        likedTweets.value =
            res.data

                .map(item => {

                    return item.tweet || item

                })

                .filter(tweet => {

                    return tweet.liked

                })


    } catch (error) {

        console.error(
            "いいね取得エラー:",
            error
        )

    }
}

onMounted(async () => {


    // ユーザー情報

    await fetchUser()


    // 自分の投稿

    await fetchTweets()


    // いいねした投稿

    await fetchLikedTweets()


})

const openTweet = (tweet) => {

    console.log(
        "ツイートを開く:",
        tweet
    )

}

const updateTweet = (
    updatedTweet
) => {


    tweets.value =
        tweets.value.map(tweet => {


            if (
                tweet.id ===
                updatedTweet.id
            ) {

                return {

                    ...tweet,

                    ...updatedTweet

                }

            }


            return tweet

        })

}

const deleteTweet = (id) => {


    tweets.value =
        tweets.value.filter(
            tweet => {

                return tweet.id !== id

            }
        )

}
const openReply = (tweet) => {

    console.log(
        "返信:",
        tweet
    )

}
const handleRetweet = (tweet) => {

    console.log(
        "リポスト:",
        tweet
    )

}
const updateProfile = async () => {
    try {
        const formData = new FormData()

        formData.append("user[name]", editUser.value.name)
        formData.append("user[username]", editUser.value.username)
        formData.append("user[profile]", editUser.value.profile)

        const file = iconInput.value?.files[0]

        if (file) {
            formData.append("user[icon_image]", file)
        }

        const res = await api.put(
            `/users/${user.value.id}`,
            formData
        )

        user.value = {
            ...user.value,
            ...res.data.user
        }

        editUser.value = {
            name: user.value.name || "",
            username: user.value.username || "",
            profile: user.value.profile || ""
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

.profile-header {
    position: sticky;
    top: 0;
    z-index: 100;

    height: 70px;
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 0 20px;

    /* 背景を完全に不透明にする */
    background: var(--bg-color);

    /* 透過・ぼかしを無効にする */
    backdrop-filter: none;
    -webkit-backdrop-filter: none;

    border-bottom: 1px solid var(--border-color);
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

.cover {
    height: 220px;
    background: linear-gradient(
        135deg,
        #60a5fa,
        #a78bfa,
        #34d399
    );
}

.profile-info {
    position: relative;
    padding: 20px 30px 25px;
}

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
    opacity: 1;

    /* 白い線をなくす */
    border: none;
    border-radius: 50%;

    color: var(--text-color);
    font-size: 80px;
    cursor: pointer;

    /* 柔らかい白い光 */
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

.user-info {
    margin-top: 65px;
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
}

.user-detail {
    display: flex;
    gap: 20px;
    color: var(--muted-text-color);
    font-size: 14px;
    margin-bottom: 18px;
}

.follow-info {
    display: flex;
    gap: 20px;
    font-size: 14px;
    color: var(--muted-text-color);
}

.follow-info strong {
    color: var(--text-color);
}

.profile-tabs {
    display: flex;
    height: 60px;
    border-bottom: 1px solid var(--border-color);
}

.tab {
    flex: 1;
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

.posts {
    min-height: 300px;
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

@media (max-width: 900px) {
    .profile-content {
        margin-left: 300px;
        width: calc(100% - 300px);
    }
}

.posts :deep(.tweet-card) {
    border-bottom: 1px solid var(--border-color);
}

/* モーダル共通 */
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);

    display: flex;
    justify-content: center;
    align-items: center;

    z-index: 1000;
}

/* プロフィール編集モーダル */
.edit-modal {
    width: 500px;
    max-width: 90%;
    background: var(--panel-bg);
    color: var(--text-color);
    border: 1px solid var(--border-color);
    border-radius: 16px;
    padding: 24px;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
}

.modal-header h2 {
    margin: 0;
    font-size: 22px;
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
    padding: 12px;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background: var(--bg-color);
    color: var(--text-color);
    font-size: 15px;
    font-family: inherit;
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

/* フォロー情報 */
.follow-info span {
    cursor: pointer;
}

.follow-info span:hover {
    text-decoration: underline;
}

/* フォロー・フォロワー一覧モーダル */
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
    display: flex;
    flex-direction: column;
    gap: 3px;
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