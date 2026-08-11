<template>

  <div class="timeline-page">


    <transition name="newtweets">

      <button
        v-if="hasNewTweets"
        class="new-tweets-notification"
        @click="loadNewTweets"
      >
        新しいツイートがあります
      </button>

    </transition>

    <!-- 中央タイムライン -->
    <div ref="timelineContaier" class="timeline-container">

      <TweetCard
        v-for="item in timelineItems"
        :key="item.timeline_id"
        :tweet="item.tweet"
        :retweet-user="item.retweeted_by"
        @open="openModal"
        @update="updateTweet"
        @delete="deleteTweet"
        @reply="openReplyFromTimeline"
      />

    </div>

    <button
      class="side-menu-button"
      @click="showSidePanel = true"
    >
     ☰
    </button>

    <transition name="side-panel">
      <SidePanel
        v-if="showSidePanel"
      />
      </transition>

      <div
        v-if="showSidePanel"
        class="side-panel-overlay"
        @click="showSidePanel = false">
      </div>



    <!-- タイムライン外 固定ボタン -->
    <button
      class="post-button"
      @click="showTweetModal = true"
    >
      投稿
    </button>



    <!-- モーダルはここ -->

    <transition name="modal">

      <TweetForm
        v-if="showTweetModal"
        @close="showTweetModal = false"
        @posted="handlePosted"
      />

    </transition>



    <transition name="modal">

      <TweetModal
        v-if="selectedTweet"
        :key="selectedTweet.id"
        :tweet="selectedTweet"
        :canBack="tweetHistory.length > 0"
        @close="closeModal"
        @update="updateTweet"
        @openReply="openReplyModal"
        @back="backTweet"
        @delete="deleteTweet"
      />

    </transition>


  </div>

</template>



<script setup>

import { ref, onMounted, computed, onUnmounted} from 'vue'
import api from '@/api/axios'
import TweetCard from '@/components/TweetCard.vue'
import TweetForm from '@/components/TweetForm.vue'
import TweetModal from '@/components/TweetModal.vue'
import SidePanel from '@/components/SidePanel.vue'
import cable from '@/cable'


const tweets = ref([])
const showTweetModal = ref(false)
const selectedTweet = ref(null)
const tweetHistory = ref([])
const hasNewTweets = ref(false)
const timelineContaier = ref(null)
const showSidePanel = ref(false)
let timelineSubscription = null
const loadNewTweets = async () =>{


  try {
    const res = await api.get(
      'http://localhost:3000/tweets'
    )

    tweets.value = res.data

    hasNewTweets.value = false

    if (timelineContaier.value) {

      timelineContaier.value.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    }

  } catch (error) {
    console.error(
      '新着ツイート取得エラー',
      error
    )
  }
} 

const timelineItems = computed(() => {

  const items = tweets.value.map(item => ({
    timeline_id: item.timeline_id,
    tweet: item.tweet,
    retweeted_by: item.retweeted_by,
    created_at: item.created_at || item.tweet?.created_at
  }))

  console.log('timelineItems:', items)

  return items.sort((a, b) => {
    return new Date(b.created_at || 0)
      - new Date(a.created_at || 0)
  })

})

const openReplyFromTimeline = (tweet) => {

  selectedTweet.value = tweet

}

const fetchTweets = async () => {

  try {

    const res = await api.get(
      'http://localhost:3000/tweets'
    )

    console.log('タイムライン:', res.data)

    // ★ tweets に入れる
    tweets.value = res.data

  } catch (error) {

    console.error(
      'ツイート取得エラー:',
      error
    )

  }

}

onMounted(() => {

  fetchTweets()

  cable.subscriptions.create(
    {
      channel: 'TimelineChannel'
    },
    {
      connected() {
        console.log('Action Cable 接続成功')
      },

      disconnected() {
        console.log('Action Cable 切断')
      },

      received(data) {
        console.log('Action Cable 新着:', data)

        // 通知は1個だけ
        hasNewTweets.value = true
      }
    }
  )

})



onUnmounted(() => {

  if (timelineSubscription) {
    timelineSubscription.unsubscribe()
  }

})

const openModal = (tweet) => {

  tweetHistory.value = []

  selectedTweet.value = tweet

}


const closeModal = () => {

  selectedTweet.value = null

}

const openReplyModal = (reply) => {

  tweetHistory.value.push(
    selectedTweet.value
  )

  selectedTweet.value = reply

}


const backTweet = () => {

  const previousTweet =
    tweetHistory.value.pop()

  if (previousTweet) {

    selectedTweet.value =
      previousTweet

  }

}

const handlePosted = () => {

  showTweetModal.value = false

}

const updateTweet = (updatedTweet) => {

  // タイムライン上の元ツイートを更新
  tweets.value = tweets.value.map(item => {

    if (item.tweet?.id === updatedTweet.id) {

      return {
        ...item,

        tweet: {
          ...item.tweet,
          ...updatedTweet
        }
      }

    }

    return item

  })

  if (
    selectedTweet.value?.id === updatedTweet.id
  ) {

    selectedTweet.value = {
      ...selectedTweet.value,
      ...updatedTweet
    }

  }

}

const deleteTweet = async (id) => {

  try {

    await api.delete(
      `/tweets/${id}`
    )


    // tweets から削除
    tweets.value =
      tweets.value.filter(
        item => item.tweet?.id !== id
      )


    // 開いているモーダルも閉じる
    if (
      selectedTweet.value?.id === id
    ) {

      selectedTweet.value = null

    }

  } catch (error) {

    console.error(
      'ツイートの削除に失敗しました:',
      error
    )

  }

}

</script>

<style scoped>
.timeline {
  max-width: 600px;
  margin: auto;
  min-height: 100vh;
  border-left: 1px solid #ddd;
  border-right: 1px solid #ddd;
  background: white;
  position: relative;
  padding-top: 80px;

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
}

.side-menu-button {
  position: fixed;
  top: 20px;
  left: 20px;
  width: 50px;
  height: 50px;
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 12px;
  background: rgba(15,16,22,0.75);
  backdrop-filter: blur(18px);
  color: white;
  font-size: 25px;
  cursor: pointer;
  z-index: 2000;
  transition:0.2s;
}

.side-menu-button:hover {
  background: rgba(0,149,246,0.8);
  transform: scale(1.05);
}

.side-menu-button:active {
  transform: scale(0,.95);
}

:deep(.side-panel) {
  position: fixed;
  top: 0;
  left: 0;
  width: 300px;
  height: 100vh;
  z-index: 3000;
}

.side-panel-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.35);
  backdrop-filter: blur(2px);
  z-index: 2500;
}

.side-panel-enter-from,
.side-panel-leave-to {
  transform: translateX(-100%);
}

.side-panel-enter-active,
.side-panel-leave-active {
  transition: transform0.3s ease;
}

.side-panel-enter-to,
.side-panel-leave-from {
  transform:translateX(0);
}

.post-button {
  position: fixed;
  bottom: 20px;
  right: 250px;
  width: 120px;
  height: 45px;
  border-radius: 9999px;
  border: 1px solid rgba(255,255,255,0.25);
  background: rgba(29, 155, 240, 0.65);
  backdrop-filter: blur(10px);
  color: white;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 6px 15px rgba(0,0,0,0.25);
  z-index: 1000;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.25s ease;
}

.modal-enter-to,
.modal-leave-from {
  opacity: 1;
  transform: scale(1);
}

.timeline::before {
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
  z-index: -1;
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}


.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}


.modal-enter-from .modal,
.modal-leave-to .modal {
  transform: translateY(20px) scale(0.95);
}

:deep(.modal-enter-active),
:deep(.modal-leave-active) {
  transition: all 0.3s ease;
}


:deep(.modal-enter-from),
:deep(.modal-leave-to) {
  opacity: 0;
}


:deep(.modal-enter-from .modal),
:deep(.modal-leave-to .modal) {
  transform: translateY(20px) scale(0.95);
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}


.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}


.modal-enter-from :deep(.overlay),
.modal-leave-to :deep(.overlay) {
  opacity: 0;
}


.modal-enter-from :deep(.modal),
.modal-leave-to :deep(.modal) {
  transform: translateY(30px) scale(0.95);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}


.modal-enter-from,
.modal-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(20px);
}

.timeline-page {

  min-height:100vh;

  display:flex;

  justify-content:center;

  position:relative;

}



.timeline-container {

  width:600px;

  min-height:100vh;

  background:rgba(255,255,255,.7);

  backdrop-filter:blur(18px);

}



/* タイムライン外の固定ボタン */

.post-button {

  position:fixed;

  left:calc(50% + 330px);

  bottom:40px;


  width:100px;

  height:50px;


  border:none;

  border-radius:25px;


  background:#1d9bf0;

  color:white;

  font-size:16px;

  font-weight:bold;


  cursor:pointer;


  box-shadow:
    0 8px 25px rgba(0,0,0,.2);


  z-index:900;

}



@media(max-width:900px){

  .post-button{

    left:auto;

    right:20px;

  }

}

.tweet-modal-enter-active,
.tweet-modal-leave-active {
  transition: all 0.25s ease;
}


.tweet-modal-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.96);
}


.tweet-modal-enter-to {
  opacity: 1;
  transform: translateY(0) scale(1);
}


.tweet-modal-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}


.tweet-modal-leave-to {
  opacity: 0;
  transform: translateY(-20px) scale(0.96);
}

.new-tweets-notification {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);

  z-index: 99999;

  padding: 12px 24px;

  border: none;
  border-radius: 999px;

  background: white;

  color: #1d9bf0;

  font-size: 14px;
  font-weight: bold;

  cursor: pointer;

  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

.new-tweets-notification:hover {
  transform: translateX(-50%) translateY(-2px);
}


/* 登場アニメーション */

.newtweets-enter-active,
.newtweets-leave-active {
  transition: all 0.3s ease;
}

.newtweets-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(-30px);
}s

.newtweets-enter-to {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.newtweets-leave-from {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.newtweets-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-30px);
}

.timeline-container {
  width: 600px;
  min-height: 100vh;
  max-height: 100vh;

  overflow-y: auto;

  /* スクロールバーを非表示 */
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE・Edge */
}

/* Chrome / Safari */
.timeline-container::-webkit-scrollbar {
  display: none;
}
</style>