<template>
  <div
    class="tweet-card" 
    :class="{ 'is-retweet' : props.retweetUser}"
    @click="emit('open', localTweet)">

    <div
      v-if="props.retweetUser"
      class="retweet-info"
    >
      <Repeat2 :size="15" />

      <span>
        {{ props.retweetUser.name }}さんが
        {{ formatTweetTime(props.retweetUser.created_at) }}
        リツイートしました
      </span>
    </div>

    <div
      :class="{ 'original-tweet-card': props.retweetUser }"
    >
    
      <div class="tweet-header">
        <strong
          class="tweet-user-name"
          @click.stop="openUserProfile">
            {{ localTweet.user.name }}
        </strong>

        <span class="username">
          @{{ localTweet.user.username }}
        </span>

        <span class="tweet-time">
          ・{{ formatTweetTime(localTweet.created_at) }}
        </span>
      </div>


        <button
          v-if="localTweet.liked_users?.length"
          class="engagement-info"
          @click.stop="showLikedUsers = true"
        >
          <Heart
            :size="15"
            fill="red"
            stroke="red"
          />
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


        <div class="tweet-body">
          {{ localTweet.body }}
        </div>

        <div class="tweet-actions">

          <button class="reply-btn" @click.stop="replyTweet">
            <MessageCircle :size="18" />
            <span>{{ localTweet.replies_count || 0 }}</span>
          </button>

          <button class="retweet-btn" @click.stop="toggleRetweet">

            <Repeat2
              :size="18"
              :class="{
                'retweeted-icon': localTweet.retweeted,
                'rotate-retweet': rtAnim
              }"
            />

            <span>
              {{ localTweet.retweets_count || 0 }}
            </span>

          </button>

          <button class="like-btn" @click.stop="toggleLike">
            <Heart
              :size="18"
              :fill="localTweet.liked ? 'red' : 'none'"
              :class="{ 'icon-pop': likeAnim }"
            />
            <span>{{ localTweet.likes_count || 0 }}</span>
          </button>

          <button
            v-if="currentUser && localTweet.user.id === currentUser.id"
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

            <div
              class="interaction-modal"
              @click.stop
            >

              <div class="interaction-modal-header">

                <h3>
                  いいねしたユーザー
                </h3>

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
                  class="interaction-user"
                >

                  <div class="interaction-user-info">

                    <strong>
                      {{ user.name }}
                    </strong>

                    <span>
                      @{{ user.username }}
                    </span>

                    <span class="interaction-user-time">
                      {{ formatDetailedTime(user.created_at) }}
                    </span>

                  </div>

                </div>

              </div>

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

            <div
              class="interaction-modal"
              @click.stop
            >

              <div class="interaction-modal-header">

                <h3>
                  リツイートしたユーザー
                </h3>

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
                  class="interaction-user"
                >

                  <div class="interaction-user-info">

                    <strong>
                      {{ user.name }}
                    </strong>

                    <span>
                      @{{ user.username }}
                    </span>

                    <span class="interaction-user-time">
                      {{ formatDetailedTime(user.created_at) }}
                    </span>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </transition>
      </Teleport>
</template>

<script setup>
import { ref, watch, nextTick, onMounted} from 'vue'
import api from '@/api/axios'
import { useRouter }from 'vue-router'
import {
  Heart,
  MessageCircle,
  Repeat2,
  Trash2
} from 'lucide-vue-next'

const props = defineProps({
  tweet: Object,
  retweetUser: {
    type: Object,
    default: null
  },
  deleteTweet: Function
})
const router = useRouter()

const emit = defineEmits(['open', 'update', 'delete', 'reply','retweet'])
const localTweet = ref({ ...props.tweet })
const likeAnim = ref(false)
const currentUser = ref(null)
const showLikedUsers = ref(false)
const showRetweetedUsers = ref(false)

onMounted(async()=>{

  try{

    const res = await api.get("/me")

    currentUser.value = res.data

  }catch(error){

    console.error(error)

  }

})

watch(
  () => props.tweet,
  (newVal) => {
    console.log("created_at:", newVal.created_at)
    localTweet.value = {
      ...newVal
    }
  }
)

const toggleLike = async () => {

  likeAnim.value = true

  setTimeout(() => {
    likeAnim.value = false
  }, 250)

  const isLiked = localTweet.value.liked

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

  }
}

const toggleRetweet = async () => {

  const before = localTweet.value.retweeted

  try {

    if (before) {

      await api.delete(
        `/tweets/${localTweet.value.id}/retweet`
      )

    } else {

      await api.post(
        `/tweets/${localTweet.value.id}/retweet`
      )

    }

    localTweet.value = {
      ...localTweet.value,

      retweeted: !before,

      retweets_count:
        before
          ? localTweet.value.retweets_count - 1
          : localTweet.value.retweets_count + 1
    }

    emit('update', localTweet.value)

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

    console.error('リツイートに失敗しました:', error)

  }
}

const replyTweet = () => {

  emit(
    'reply',
    localTweet.value
  )

}
const openUserProfile = () => {
  router.push(`/users/${localTweet.value.user.id}`)
}

const rtAnim = ref(false)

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
.tweet-card {
  margin: 12px;
  padding: 20px;
  border-radius: 20px;

  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);

  border: 1px solid rgba(255, 255, 255, 0.3);

  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);

  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.tweet-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 25px rgba(0, 0, 0, 0.2);
}

.tweet-header {
  display: flex;
  gap: 8px;
  align-items: center;
}

.username {
  color: gray;
  font-size: 14px;
}

.tweet-body {
  margin-top: 12px;
  font-size: 16px;
  line-height: 1.5;
}

.tweet-actions {
  display: flex;
  gap: 25px;
  margin-top: 15px;
}

.tweet-actions button {
  border: none;
  background: none;
  cursor: pointer;

  display: flex;
  align-items: center;
  gap: 6px;

  color: #536471;

  transition: all 0.2s ease;
  padding: 6px 8px;
  border-radius: 8px;
}

.tweet-actions button:hover {
  background: rgba(0, 0, 0, 0.05);
  transform: scale(1.05);
}

.tweet-actions span {
  font-size: 13px;
}

.reply-btn:hover {
  color: #1d9bf0;
}

.retweet-btn:hover {
  color: #00ba7c;
}

.like-btn:hover {
  color: #f91880;
}

.delete-btn:hover {
  color: #ff4444;
}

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
  animation: retweetSpin .4s ease;
}


@keyframes retweetSpin {

  0% {
    transform:scale(1) rotate(0deg);
  }

  50% {
    transform:scale(1.3) rotate(180deg);
  }

  100% {
    transform:scale(1) rotate(360deg);
  }

}

.retweeted-icon {
  color:#00ba7c;
}

.delete-button {
  border: none;
  background: none;

  cursor: pointer;

  color: #536471;

  display: flex;
  align-items: center;

  padding: 6px;

  border-radius: 50%;

  transition: 0.2s ease;
}


.delete-button:hover {
  color: #f4212e;
  background: rgba(244,33,46,0.1);
  transform: scale(1.1);
}

:global(.interaction-overlay) {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;

  width: 100vw !important;
  height: 100vh !important;

  background: rgba(0, 0, 0, .12);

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

  background: rgba(255,255,255,.219);

  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(30px);

  border: 1px solid rgba(255,255,255,.6);

  border-radius: 24px;

  padding: 20px;

  box-shadow:
    0 25px 60px rgba(0,0,0,.329),
    inset 0 0 30px rgba(255,255,255,.2);

  position: relative;

  overflow: hidden;
}

/* =================================
   ヘッダー
================================= */

:global(.interaction-modal-header) {
  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-bottom: 15px;
}

:global(.interaction-modal-header h3) {
  margin: 0;
}

/* =================================
   閉じるボタン
================================= */

:global(.interaction-close) {
  width: 36px;
  height: 36px;

  border: none;
  border-radius: 50%;

  background: transparent;

  font-size: 24px;

  cursor: pointer;

  display: flex;
  align-items: center;
  justify-content: center;
}

:global(.interaction-close:hover) {
  background: rgba(0,0,0,.08);
}

:global(.interaction-user-list) {
  max-height: 55vh;

  overflow-y: auto;
}


:global(.interaction-user) {
  padding: 14px 16px;

  margin-bottom: 10px;

  background: rgba(255,255,255,.35);

  border: 1px solid rgba(255,255,255,.25);

  border-radius: 14px;

  transition: .2s;
}

:global(.interaction-user:hover) {
  transform: translateY(-3px);

  box-shadow:
    0 12px 25px rgba(0,0,0,.2);
}

:global(.interaction-user-info) {
  display: flex;

  flex-direction: column;

  gap: 4px;
}

:global(.interaction-user-info strong) {
  font-size: 15px;
}


:global(.interaction-user-info span) {
  color: #777;

  font-size: 13px;
}

.interaction-transaction-enter-active,
.interaction-transaction-leave-active {
  transition: .3s ease;
}

.interaction-transaction-enter-from,
.interaction-transaction-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(.95);
}

.interaction-transaction-enter-to,
.interaction-transaction-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

:global(.interaction-modal-header) {
  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-bottom: 15px;
}

:global(.interaction-modal-header h3) {
  margin: 0;
}

:global(.interaction-close) {
  width: 36px;
  height: 36px;

  border: none;
  border-radius: 50%;

  background: transparent;

  font-size: 24px;

  cursor: pointer;

  display: flex;
  align-items: center;
  justify-content: center;
}

:global(.interaction-close:hover) {
  background: rgba(0,0,0,.08);
}

:global(.interaction-user-list) {
  max-height: 55vh;
  overflow-y: auto;
}

:global(.interaction-user) {
  padding: 14px 16px;
  margin-bottom: 10px;

  background: rgba(255,255,255,.35);

  border: 1px solid rgba(255,255,255,.25);

  border-radius: 14px;

  transition: .2s;
}

:global(.interaction-user:hover) {
  transform: translateY(-3px);

  box-shadow:
    0 12px 25px rgba(0,0,0,.2);
}

:global(.interaction-user-info) {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

:global(.interaction-modal) {
  color: #000;
}

:global(.interaction-modal h3) {
  color: #000;
}

:global(.interaction-user-info strong) {
  color: #000;
}

:global(.interaction-user-info span) {
  color: #536471;
}

:global(.interaction-user-time) {
  color: #536471;
}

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

  color: #536471;
  font-size: 13px;

  cursor: pointer;

  transition: all 0.2s ease;
}

.engagement-info:hover {
  background: rgba(0, 0, 0, 0.05);
  color: #1d9bf0;
}

.engagement-info svg {
  flex-shrink: 0;
}

.retweet-info {
  display: flex;
  align-items: center;
  gap: 6px;

  margin-bottom: 10px;

  color: #536471;
  font-size: 13px;
  font-weight: 500;
}

.retweet-info svg {
  color: #00ba7c;
}

.tweet-card.is-retweet {
  padding: 14px;
}

.original-tweet-card {
  padding: 18px;

  /* 外側より少し暗くする */
  background: rgba(230, 235, 240, 0.45);

  /* 境目を見やすくする */
  border: 1px solid rgba(120, 130, 140, 0.25);

  border-radius: 16px;

  box-shadow:
    0 3px 10px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);

  transition: 0.2s ease;
}

.tweet-card.is-retweet:hover .original-tweet-card {
  background: rgba(225, 230, 235, 0.55);

  border-color: rgba(100, 110, 120, 0.3);

  box-shadow:
    0 6px 16px rgba(0, 0, 0, 0.12);
}

/* リツイート表示 */

.tweet-card.is-retweet .retweet-info {
  margin: 0 0 8px 4px;

  color: #536471;

  font-size: 13px;
  font-weight: 500;
}

.tweet-card {
  color: #000;
}

.tweet-time {
  color: #536471;
  font-size: 14px;
}

.interaction-user-time {
  color: #536471;
  font-size: 12px;
}

.tweet-user-name {
  cursor: pointer;
}

.tweet-user-name:hover {
  text-decoration: underline;
}
</style>