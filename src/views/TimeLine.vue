
<template>
  <div class="timeline-page">

    <!-- 新着ツイート通知 -->
    <transition name="newtweets">
      <button
        v-if="hasNewTweets"
        class="new-tweets-notification"
        @click="loadNewTweets"
      >
        新しいツイートがあります
      </button>
    </transition>

    <!-- 通知バナー -->
    <transition name="notification">
      <div
        v-if="notificationMessage"
        class="notification-banner"
      >
        {{ notificationMessage }}
      </div>
    </transition>

    <!-- 中央タイムライン -->
    <div ref="timelineContaier" class="timeline-container">

      <!-- 学年フィルター -->
      <div class="grade-filter">

        <span class="grade-filter-label">
          表示する投稿
        </span>

        <select
          v-model="selectedGrade"
          class="grade-select"
          @change="fetchTweets"
        >
          <option value="all">
            すべて
          </option>

          <option value="1">
            1年生
          </option>

          <option value="2">
            2年生
          </option>

          <option value="3">
            3年生
          </option>

          <option value="4">
            4年生
          </option>
        </select>

      </div>

      <!-- ツイートカード -->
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

    <!-- サイドパネル -->
    <SidePanel />

    <!-- 投稿ボタン -->
    <button
      class="post-button"
      @click="showTweetModal = true"
    >
      投稿
    </button>

    <!-- 投稿フォーム -->
    <transition name="modal">
      <TweetForm
        v-if="showTweetModal"
        @close="showTweetModal = false"
        @posted="handlePosted"
      />
    </transition>

    <!-- ツイート詳細モーダル -->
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

import { ref, onMounted, computed, onUnmounted } from 'vue'

import api from '@/api/axios'

import TweetCard from '@/components/TweetCard.vue'
import TweetForm from '@/components/TweetForm.vue'
import TweetModal from '@/components/TweetModal.vue'
import SidePanel from '@/components/SidePanel.vue'

import createCable from '@/cable'


// ==============================
// 状態管理
// ==============================

const tweets = ref([])

const showTweetModal = ref(false)

const selectedTweet = ref(null)

const tweetHistory = ref([])

const hasNewTweets = ref(false)

const timelineContaier = ref(null)

// 学年フィルター
const selectedGrade = ref('all')

let timelineSubscription = null

// 通知関連
const notificationMessage = ref(null)

let notificationSubscription = null

let cable = null

let notificationTimer = null


// ==============================
// 学年フィルター用パラメータ
// ==============================

const getTimelineParams = () => {

  if (selectedGrade.value === 'all') {
    return {}
  }

  return {
    grade: selectedGrade.value
  }

}


// ==============================
// 新着ツイート取得
// ==============================

const loadNewTweets = async () => {

  try {

    const res = await api.get(
      '/tweets',
      {
        params: getTimelineParams()
      }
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


// ==============================
// タイムライン表示データ
// ==============================

const timelineItems = computed(() => {

  const items = tweets.value.map(item => ({

    timeline_id: item.timeline_id,

    tweet: item.tweet,

    retweeted_by: item.retweeted_by,

    created_at: item.created_at || item.tweet?.created_at

  }))

  return items.sort((a, b) => {

    return new Date(b.created_at || 0)
      - new Date(a.created_at || 0)

  })

})


// ==============================
// ツイート取得
// ==============================

const fetchTweets = async () => {

  try {

    const res = await api.get(
      '/tweets',
      {
        params: getTimelineParams()
      }
    )

    console.log('タイムライン:', res.data)

    tweets.value = res.data

    // フィルター変更後は新着通知を解除
    hasNewTweets.value = false

  } catch (error) {

    console.error(
      'ツイート取得エラー:',
      error
    )

  }

}


// ==============================
// Action Cable
// ==============================

onMounted(() => {

  fetchTweets()

  // Action Cable接続を作成
  cable = createCable()

  if (!cable) {

    console.log('ログイン情報がないため接続しません')

    return

  }

  // タイムラインチャンネル
  timelineSubscription = cable.subscriptions.create(

    {
      channel: 'TimelineChannel'
    },

    {

      connected() {

        console.log('タイムライン接続成功')

      },

      disconnected() {

        console.log('タイムライン切断')

      },

      received(data) {

        console.log('Action Cable 新着:', data)

        hasNewTweets.value = true

      }

    }

  )

  // 通知チャンネル
  notificationSubscription = cable.subscriptions.create(

    {
      channel: 'NotificationChannel'
    },

    {

      connected() {

        console.log('通知チャンネル接続成功')

      },

      disconnected() {

        console.log('通知チャンネル切断')

      },

      received(data) {

        console.log('新しい通知:', data)

        // 通知メッセージを表示
        notificationMessage.value =
          data.message || '新しい通知があります'

        // 前のタイマーを解除
        clearTimeout(notificationTimer)

        // 5秒後に通知を消す
        notificationTimer = setTimeout(() => {

          notificationMessage.value = null

        }, 5000)

      }

    }

  )

})


// ==============================
// コンポーネント終了時
// ==============================

onUnmounted(() => {

  timelineSubscription?.unsubscribe()

  notificationSubscription?.unsubscribe()

  clearTimeout(notificationTimer)

  cable?.disconnect()

})


// ==============================
// モーダル操作
// ==============================

const openModal = (tweet) => {

  tweetHistory.value = []

  selectedTweet.value = tweet

}


const closeModal = () => {

  selectedTweet.value = null

}


const openReplyFromTimeline = (tweet) => {

  selectedTweet.value = tweet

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


// ==============================
// 投稿完了
// ==============================

const handlePosted = async () => {

  showTweetModal.value = false

  await fetchTweets()

}


// ==============================
// ツイート更新
// ==============================

const updateTweet = (updatedTweet) => {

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


// ==============================
// ツイート削除
// ==============================

const deleteTweet = async (id) => {

  try {

    await api.delete(`/tweets/${id}`)

    tweets.value = tweets.value.filter(
      item => item.tweet?.id !== id
    )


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

/* ==============================
   ページ全体
============================== */

.timeline-page {

  min-height: 100vh;

  display: flex;

  justify-content: center;

  position: relative;

  background: var(--bg-color);

  color: var(--text-color);

  transition:
    background 0.3s ease,
    color 0.3s ease;

}


/* ==============================
   タイムライン本体
============================== */

.timeline-container {

  width: 600px;

  max-width: calc(100% - var(--sidebar-width));

  min-height: 100vh;

  max-height: 100vh;

  overflow-y: auto;

  background: var(--panel-bg);

  backdrop-filter: blur(18px);

  border-left: 1px solid var(--border-color);

  border-right: 1px solid var(--border-color);

  box-sizing: border-box;

  flex-shrink: 0;

  transition:
    width 0.25s ease,
    max-width 0.25s ease,
    background 0.3s ease,
    border-color 0.3s ease;

  scrollbar-width: none;

  -ms-overflow-style: none;

}


/* Chrome / Safari */

.timeline-container::-webkit-scrollbar {

  display: none;

}


/* ==============================
   学年フィルター
============================== */

.grade-filter {

  position: sticky;

  top: 0;

  z-index: 100;

  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 15px;

  padding: 15px 20px;

  background: var(--panel-bg);

  border-bottom: 1px solid var(--border-color);

  backdrop-filter: blur(18px);

  box-sizing: border-box;

}


.grade-filter-label {

  font-size: 14px;

  font-weight: bold;

  color: var(--text-color);

}


.grade-select {

  min-width: 125px;

  padding: 9px 30px 9px 12px;

  border: 1px solid var(--border-color);

  border-radius: 10px;

  background: var(--bg-color);

  color: var(--text-color);

  font-size: 14px;

  cursor: pointer;

  outline: none;

  transition:
    border-color 0.2s ease,
    background 0.2s ease;

}


.grade-select:hover {

  border-color: var(--accent-color);

}


.grade-select:focus {

  border-color: var(--accent-color);

}


.grade-select option {

  background: var(--panel-bg);

  color: var(--text-color);

}


/* ==============================
   サイドパネル
============================== */

:deep(.side-panel) {

  position: fixed;

  top: 0;

  left: 0;

  width: var(--sidebar-width);

  height: 100vh;

  z-index: 3000;

}


/* ==============================
   投稿ボタン
============================== */

.post-button {

  position: fixed;

  left: calc(50% + 330px);

  bottom: 40px;

  width: 100px;

  height: 50px;

  border: 1px solid var(--border-color);

  border-radius: 25px;

  background: var(--accent-color);

  color: white;

  font-size: 16px;

  font-weight: bold;

  cursor: pointer;

  box-shadow:
    0 8px 25px rgba(0, 0, 0, 0.2);

  z-index: 900;

  transition:
    background 0.3s ease,
    transform 0.2s ease;

}


.post-button:hover {

  transform: translateY(-3px);

}


/* ==============================
   モーダルアニメーション
============================== */

.modal-enter-active,
.modal-leave-active {

  transition: all 0.3s ease;

}


.modal-enter-from,
.modal-leave-to {

  opacity: 0;

  transform: translateY(20px) scale(0.95);

}


.modal-enter-to,
.modal-leave-from {

  opacity: 1;

  transform: translateY(0) scale(1);

}


/* ==============================
   新着通知
============================== */

.new-tweets-notification {

  position: fixed;

  top: 20px;

  left: 50%;

  transform: translateX(-50%);

  z-index: 99999;

  padding: 12px 24px;

  border: 1px solid var(--border-color);

  border-radius: 999px;

  background: var(--panel-bg);

  color: var(--accent-color);

  font-size: 14px;

  font-weight: bold;

  cursor: pointer;

  box-shadow:
    0 8px 25px rgba(0, 0, 0, 0.2);

  backdrop-filter: blur(10px);

  transition:
    background 0.3s ease,
    color 0.3s ease;

}


.new-tweets-notification:hover {

  transform: translateX(-50%) translateY(-2px);

}


/* ==============================
   新着通知アニメーション
============================== */

.newtweets-enter-active,
.newtweets-leave-active {

  transition: all 0.3s ease;

}


.newtweets-enter-from,
.newtweets-leave-to {

  opacity: 0;

  transform: translateX(-50%) translateY(-30px);

}


.newtweets-enter-to,
.newtweets-leave-from {

  opacity: 1;

  transform: translateX(-50%) translateY(0);

}


/* ==============================
   通知バナー
============================== */

.notification-banner {

  position: fixed;

  top: 75px;

  left: 50%;

  transform: translateX(-50%);

  z-index: 100000;

  padding: 14px 28px;

  border: 1px solid var(--border-color);

  border-radius: 999px;

  background: var(--panel-bg);

  color: var(--text-color);

  font-size: 14px;

  font-weight: bold;

  box-shadow:
    0 8px 25px rgba(0, 0, 0, 0.2);

  backdrop-filter: blur(15px);

}


/* 通知アニメーション */

.notification-enter-active,
.notification-leave-active {

  transition: all 0.3s ease;

}


.notification-enter-from,
.notification-leave-to {

  opacity: 0;

  transform: translate(-50%, -20px);

}


.notification-enter-to,
.notification-leave-from {

  opacity: 1;

  transform: translate(-50%, 0);

}


/* ==============================
   小さめのPC
   900px〜1199px
============================== */

@media (min-width: 900px) and (max-width: 1199px) {

  .timeline-container {

    width: 600px;

  }

  .post-button {

    left: auto;

    right: 30px;

  }

}


/* ==============================
   タブレット・ウィンドウ分割
   600px〜899px
============================== */

@media (min-width: 600px) and (max-width: 899px) {

  .timeline-container {

    width: calc(100% - var(--sidebar-width));

    max-width: none;

    margin-left: var(--sidebar-width);

    margin-right: 0;

  }

  .post-button {

    left: auto;

    right: 20px;

    bottom: 25px;

    width: 65px;

    height: 65px;

    border-radius: 50%;

  }

}


/* ==============================
   スマートフォン
   599px以下
============================== */

@media (max-width: 599px) {

  .timeline-container {

    width: calc(100% - var(--sidebar-width));

    max-width: none;

    margin-left: var(--sidebar-width);

    margin-right: 0;

  }

  .grade-filter {

    padding: 12px;

  }

  .grade-filter-label {

    font-size: 13px;

  }

  .grade-select {

    min-width: 110px;

    font-size: 13px;

  }

  .post-button {

    left: auto;

    right: 15px;

    bottom: 20px;

    width: 55px;

    height: 55px;

    border-radius: 50%;

    font-size: 14px;

  }

}


/* ==============================
   高さが小さい画面
============================== */

@media (max-height: 650px) {

  .post-button {

    bottom: 20px;

  }

}

</style>
