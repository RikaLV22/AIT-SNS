<!-- ツイートを押した時に画面の手前にツイートの詳細を表示させる -->
<template>

  <div class="overlay" @click="emit('close')">

    

      <div class="modal" @click.stop>

        <div class="modal-top">

          <button
            v-if="canBack"
            class="back"
            @click="emit('back')"
          >
            ←
          </button>


          <button
            class="close"
            @click="emit('close')"
          >
            ×
          </button>

        </div>


        <div class="header">
          <strong>
            {{ localTweet.user.name }}
          </strong>

          <span class="username">
            @{{ localTweet.user.username }}
          </span>

          <span class="tweet-time">
            · {{ formatDetailedTweetTime(localTweet.created_at) }}
          </span>
        </div>


        <div class="body">
          {{ localTweet.body }}
        </div>


        <div class="actions">

          <button
            class="reply-btn"
            @click="replyTweet"
          >
            <MessageCircle :size="18"/>
            {{ localTweet.replies_count || 0 }}
          </button>


          <button
            class="retweet-btn"
            @click="toggleRetweet"
          >
            <Repeat2
              :size="18"
              :class="{
                'retweeted-icon': localTweet.retweeted,
                'rotate-retweet': rtAnim
              }"
            />

            {{ localTweet.retweets_count || 0 }}

          </button>


          <button
            class="like-btn"
            @click="toggleLike"
          >

            <Heart
              :size="18"
              :fill="localTweet.liked ? 'red':'none'"
              :class="{
                'icon-pop': likeAnim
              }"
            />

            {{ localTweet.likes_count || 0 }}

          </button>

          <button
            v-if="currentUser && localTweet.user.id === currentUser.id"
            class="delete-button"
            @click.stop="deleteTweet"
          >
            <Trash2 :size="18" />
          </button>

        </div>



        <div class="replies">

          <h3>返信</h3>


          <div
            v-for="r in replies"
            :key="r.id"
            class="reply"
          >

            <div
              class="reply-content"
              @click.stop="emit('openReply',r)"
            >

              <strong>
                {{ r.user.name }}
              </strong>

              <span class="username">
                @{{r.user.username}}
              </span>

              <span class="tweet-time">
                · {{ formatTweetTime(r.created_at) }}
              </span>


              <p>
                {{r.body}}
              </p>


            </div>



            <div class="reply-actions">


              <button
                @click.stop="openReplyForm(r)"
              >
                <MessageCircle :size="17"/>
                {{r.replies_count || 0}}
              </button>


              <button
                @click.stop="toggleReplyRetweet(r)"
              >

                <Repeat2
                  :size="17"
                  :class="{
                    'retweeted-icon':r.retweeted,
                    'rotate-retweet':r.rtAnim
                  }"
                />

                {{r.retweets_count || 0}}

              </button>


              <button
                @click.stop="toggleReplyLike(r)"
              >

                <Heart
                  :size="17"
                  :fill="r.liked?'red':'none'"
                  :class="{
                    'icon-pop':r.likeAnim
                  }"
                />

                {{r.likes_count || 0}}

              </button>

              <button
                v-if="currentUser && localTweet.user.id === currentUser.id"
                class="delete-button"
                @click.stop="deleteReply(r)"
              >
                <Trash2 :size="17" />
              </button>


            </div>


          </div>

        </div>

      </div>


      <!-- ここを外に出す -->
      <transition name="reply-modal">

      <div
        v-if="showReplyModal"
        class="reply-overlay"
        @click.self="showReplyModal=false"
      >


        <div
          class="reply-modal"
          @click.stop
        >

          <h3>
            返信
          </h3>


          <textarea
            v-model="replyText"
            placeholder="返信を入力"
          />


          <div class="reply-modal-actions">

            <button
              @click="showReplyModal=false"
            >
              キャンセル
            </button>


            <button
              @click="createReply"
            >
              返信
            </button>


          </div>


        </div>


      </div>

      </transition>
      
    </div>
  
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import api from '@/api/axios'
import {
  Heart,
  MessageCircle,
  Repeat2,
  Trash2
} from 'lucide-vue-next'

const props = defineProps({
  tweet:Object,
  canBack: Boolean
})
watch(
  () => props.canBack,
  (value) => {
    console.log("canBack:", value)
  }
)

const emit = defineEmits([
  'close',
  'update',
  'openReply',
  'back',
  'delete'
])

const localTweet = ref({...props.tweet})
const replies = ref([])
const showReplyModal = ref(false)
const replyText = ref("")
const replyTarget = ref(null)
const currentUser = ref(null)
const likeAnim = ref(false)
const rtAnim = ref(false)

onMounted(async () => {
  await fetchReplies()

  try {
    const res = await api.get('/me')
    currentUser.value = res.data
  } catch (error) {
    console.error('現在のユーザー取得エラー:', error)
  }
})

watch(
  ()=>props.tweet,
  (newTweet)=>{
    localTweet.value={...newTweet}
    fetchReplies()
  }
)

// 返信取得
const fetchReplies = async()=>{

  try{

    const res = await api.get(
      `/tweets/${localTweet.value.id}`
    )

    replies.value=res.data.replies || []

  }catch(error){

    console.error(error)

  }

}

// 親いいね
const toggleLike = async () => {

  const wasLiked = localTweet.value.liked

  try {

    const res = wasLiked
      ? await api.delete(
          `/tweets/${localTweet.value.id}/like`
        )
      : await api.post(
          `/tweets/${localTweet.value.id}/like`
        )

    localTweet.value = {
      ...localTweet.value,
      liked: !wasLiked,
      likes_count: res.data.likes_count
    }

    // いいねアニメーション
    likeAnim.value = false

    await nextTick()

    likeAnim.value = true

    setTimeout(() => {
      likeAnim.value = false
    }, 250)

    // 親へ現在のツイート状態を渡す
    emit('update', {
      ...localTweet.value
    })

  } catch (error) {

    console.error(
      'いいねの更新に失敗しました:',
      error
    )

  }
}

// 親RT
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

    // RTアニメーション
    rtAnim.value = false

    await nextTick()

    rtAnim.value = true

    setTimeout(() => {
      rtAnim.value = false
    }, 400)

    // 親へ現在のツイート状態を渡す
    emit('update', {
      ...localTweet.value
    })

  } catch (error) {

    console.error(
      'リツイートの更新に失敗しました:',
      error
    )

  }
}

// 親ツイート返信
// 親ツイート返信モーダル表示
const replyTweet = ()=>{

  replyTarget.value = null

  replyText.value = ""

  showReplyModal.value = true

}

const createReply = async()=>{

  if(!replyText.value.trim()) return


  const targetId = replyTarget.value
    ? replyTarget.value.id
    : localTweet.value.id

  const res = await api.post(
    `/tweets/${targetId}/reply`,
    {
      tweet:{
        body: replyText.value
      }
    }
  )

  // 親ツイートへの返信なら一覧に追加
  if(!replyTarget.value){

    replies.value.unshift(res.data)

    localTweet.value = {
      ...localTweet.value,
      replies_count:
        (localTweet.value.replies_count || 0) + 1
    }

    emit("update", localTweet.value)

  }

  replyText.value = ""

  replyTarget.value = null

  showReplyModal.value = false

}

// リプライ返信フォーム開閉
const openReplyForm = (reply) => {

  replyTarget.value = reply

  replyText.value = ""

  nextTick(() => {
    showReplyModal.value = true
  })

}

// リプライいいね
const toggleReplyLike = async(r)=>{

  const before = r.liked

  if(before){
    await api.delete(`/tweets/${r.id}/like`)
  }else{
    await api.post(`/tweets/${r.id}/like`)
  }

  r.liked = !before
  r.likes_count += before ? -1 : 1
  r.likeAnim = true

  setTimeout(()=>{
    r.likeAnim = false
  },300)

}

// リプライRT
const toggleReplyRetweet = async (r) => {

  const before = r.retweeted

  try {

    if(before){

      await api.delete(
        `/tweets/${r.id}/retweet`
      )

    }else{

      await api.post(
        `/tweets/${r.id}/retweet`
      )

    }

    r.retweeted = !before
    r.retweets_count += before ? -1 : 1

    // アニメーション発火
    r.rtAnim = false

    await nextTick()

    r.rtAnim = true

    setTimeout(()=>{

      r.rtAnim = false

    },400)

  } catch(e){

    console.error(e)

  }

}

const deleteTweet = () => {
  if (!confirm('このツイートを削除しますか？')) return

  emit('delete', localTweet.value.id)
}

const deleteReply = async (reply) => {
  if (!confirm('この返信を削除しますか？')) return

  try {
    await api.delete(`/tweets/${reply.id}`)

    replies.value = replies.value.filter(
      r => r.id !== reply.id
    )

    localTweet.value = {
      ...localTweet.value,
      replies_count: Math.max(
        0,
        (localTweet.value.replies_count || 0) - 1
      )
    }

    emit('update', localTweet.value)

  } catch (error) {
    console.error('返信の削除に失敗しました:', error)
  }
}

const formatTweetTime = (createdAt) => {
  if (!createdAt) return ''

  const created = new Date(createdAt)
  const now = new Date()

  const diff = now - created
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return 'たった今'
  if (minutes < 60) return `${minutes}分前`
  if (hours < 24) return `${hours}時間前`
  if (days < 7) return `${days}日前`

  return `${created.getMonth() + 1}月${created.getDate()}日`
}

const formatDetailedTweetTime = (createdAt) => {
  if (!createdAt) return ''

  const date = new Date(createdAt)
  const year = date.getFullYear()
  const month = date.getMonth() +1
  const day = date.getDate()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMonth()).padStart(2, '0')

  return `${year}年${month}月${day}日 ${hours}:${minutes}`
}
</script>

<style scoped>

.reply-overlay{
  position:fixed;
  inset:0;
  background:rgba(0,0,0,.15);
  display:flex;
  justify-content:center;
  align-items:center;
  z-index:2000;
  backdrop-filter:blur(5px);
}

.reply-modal{
  width:500px;
  max-width:90%;
  box-sizing:border-box;
  background:rgba(255, 255, 255, 0);
  backdrop-filter:blur(40px);
  -webkit-backdrop-filter:blur(30px);
  border:1px solid rgba(255,255,255,.6);
  border-radius:24px;
  padding:20px;
  box-shadow:0 25px 50px rgba(0,0,0,.2);
}

.reply-modal textarea{
  width:100%;
  height:120px;
  box-sizing:border-box;
  border:none;
  outline:none;
  border-radius:15px;
  padding:15px;
  font-size:15px;
  background:rgba(255,255,255,.45);
  resize:none;
}

.reply-modal-actions{
  display:flex;
  justify-content:flex-end;
  gap:15px;
  margin-top:15px;
}

.reply-modal-actions button{
  border:none;
  border-radius:12px;
  padding:8px 18px;
  cursor:pointer;
  background:rgba(255,255,255,.5);
  transition:.2s;
}

.reply-modal-actions button:hover{
  transform:scale(1.05);
  background:rgba(255,255,255,.8);
}

.overlay{
  position:fixed;
  inset:0;
  background:rgba(0,0,0,.12);
  display:flex;
  justify-content:center;
  align-items:center;
  z-index:1000;
}

.modal{
  width:600px;
  max-width:90%;
  background:rgba(255,255,255,.219);
  backdrop-filter:blur(40px);
  -webkit-backdrop-filter:blur(30px);
  border:1px solid rgba(255,255,255,.6);
  border-radius:24px;
  padding:20px;
  box-shadow:0 25px 60px rgba(0,0,0,.329),inset 0 0 30px rgba(255,255,255,.2);
  position:relative;
}

.modal-enter-active,
.modal-leave-active{
  transition:.3s ease;
}

.modal-enter-from,
.modal-leave-to{
  opacity:0;
  transform:translateY(20px) scale(.95);
}

.modal-enter-to,
.modal-leave-from{
  opacity:1;
  transform:translateY(0) scale(1);
}

.modal-top{
  position:absolute;
  top:15px;
  right:15px;
  display:flex;
  gap:8px;
  z-index:10;
}

.back,
.close{
  width:36px;
  height:36px;
  border:none;
  border-radius:50%;
  background:transparent;
  font-size:24px;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
}

.back:hover,
.close:hover{
  background:rgba(0,0,0,.08);
}

.header{
  display:flex;
  gap:8px;
  align-items:center;
  margin-bottom:15px;
  padding-right:80px;
}

.username{
  color:#777;
  font-size: 14px;
}

.body{
  margin-bottom:20px;
}

.actions{
  display:flex;
  gap:25px;
}

.actions button,
.reply-actions button{
  border:none;
  background:none;
  cursor:pointer;
  display:flex;
  align-items:center;
  gap:6px;
  color:#536471;
  transition:.2s;
  padding:6px 8px;
  border-radius:8px;
}

.actions button:hover,
.reply-actions button:hover{
  background:rgba(0,0,0,.05);
  transform:scale(1.05);
}

.actions button svg,
.reply-actions button svg{
  transition:.2s;
}

.actions button:hover svg,
.reply-actions button:hover svg{
  transform:scale(1.2);
}

.actions button:nth-child(1):hover,
.reply-actions button:nth-child(1):hover{
  color:#1d9bf0;
}

.actions button:nth-child(2):hover,
.reply-actions button:nth-child(2):hover{
  color:#00ba7c;
}

.actions button:nth-child(3):hover,
.reply-actions button:nth-child(3):hover{
  color:#f91880;
}

.replies{
  margin-top:20px;
  max-height:400px;
  overflow-y:auto;
}

.reply{
  background:rgba(255,255,255,.35);
  border-radius:14px;
  padding:12px;
  margin-bottom:10px;
  transition:.2s;
}

.reply:hover{
  transform:translateY(-3px);
  box-shadow:0 12px 25px rgba(0,0,0,.2);
}

.reply-actions{
  display:flex;
  gap:15px;
  margin-top:8px;
}

.retweeted-icon{
  color:#00ba7c;
}

.rotate-retweet{
  animation:retweetSpin .4s ease;
}

@keyframes retweetSpin{
  0%{transform:scale(1) rotate(0)}
  50%{transform:scale(1.3) rotate(180deg)}
  100%{transform:scale(1) rotate(360deg)}
}

.icon-pop{
  animation:pop .25s ease;
}

@keyframes pop{
  0%{transform:scale(1)}
  50%{transform:scale(1.4)}
  100%{transform:scale(1)}
}

/* =====================
   返信モーダル transition
===================== */

.reply-modal-enter-active,
.reply-modal-leave-active{
  transition:
    opacity .25s ease;
}

.reply-modal-enter-active .reply-modal,
.reply-modal-leave-active .reply-modal{
  transition:
    transform .25s ease,
    opacity .25s ease;
}

.reply-modal-enter-from,
.reply-modal-leave-to{
  opacity:0;
}

.reply-modal-enter-from .reply-modal,
.reply-modal-leave-to .reply-modal{
  opacity:0;
  transform:
    translateY(20px)
    scale(.95);
}

.reply-modal-enter-to .reply-modal,
.reply-modal-leave-from .reply-modal{
  opacity:1;
  transform:
    translateY(0)
    scale(1);
}

.actions{
  display:flex;
  gap:25px;
}

.actions button{
  border:none;
  background:none;
  cursor:pointer;
  display:flex;
  align-items:center;
  gap:6px;
  color:#536471;
  transition:all .2s ease;
  padding:6px 8px;
  border-radius:8px;
}

.actions button:hover{
  background:rgba(0,0,0,.05);
  transform:scale(1.05);
}

.delete-button:hover{
  color:#f4212e;
  background:rgba(244,33,46,.1);
}

.delete-button svg{
  transition:transform .2s ease;
}

.delete-button:hover svg{
  transform:scale(1.15);
}

.tweet-card {
  color: #000;
}

.modal,
.reply-modal {
  color: #000;
}

.tweet-time {
  color: #777;
  font-size: 14px;
}
</style>