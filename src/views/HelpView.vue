
<template>
  <div class="help-page">
    <SidePanel />

    <main class="help-content">

      <!-- ヘッダー -->
      <header class="help-header">

        <button
          class="back-button"
          type="button"
          @click="goTimeline"
        >
          ←
        </button>

        <div class="header-text">
          <h1>ヘルプ</h1>
          <p>
            AIT COMMUNITYの使い方や、よくある質問を確認できます。
          </p>
        </div>

      </header>

      <!-- 利用ガイド -->
      <section id="guide" class="help-section">
        <h2>利用ガイド</h2>
        <p class="section-description">
          AIT COMMUNITYの主な機能と使い方を紹介します。
        </p>

        <div class="help-grid">
          <article
            v-for="guide in guideList"
            :key="guide.title"
            class="help-card"
          >
            <div class="guide-icon">
              {{ guide.icon }}
            </div>
            <h3>{{ guide.title }}</h3>
            <p>{{ guide.description }}</p>
          </article>
        </div>
      </section>

      <!-- FAQ -->
      <section id="faq" class="help-section">
        <h2>よくある質問</h2>
        <p class="section-description">
          よくある質問とその回答を確認できます。
        </p>

        <div class="faq-list">
          <article
            v-for="(item, index) in faqList"
            :key="index"
            class="faq-item"
          >
            <button
              class="faq-question"
              type="button"
              @click="toggleFaq(index)"
              :aria-expanded="openFaq === index"
            >
              <span>{{ item.question }}</span>

              <span class="faq-icon">
                {{ openFaq === index ? '−' : '+' }}
              </span>
            </button>

            <div
              v-if="openFaq === index"
              class="faq-answer"
            >
              {{ item.answer }}
            </div>
          </article>
        </div>
      </section>

      <!-- お問い合わせ -->
      <section id="contact" class="help-section">
        <h2>お問い合わせ</h2>
        <p class="section-description">
          FAQで解決しない場合は、以下のフォームからお問い合わせください。
        </p>

        <div class="contact-card">
          <form @submit.prevent="submitInquiry">

            <!-- お問い合わせ種別 -->
            <div class="form-group">
              <label for="inquiry-category">
                お問い合わせ種別
                <span class="required">必須</span>
              </label>

              <select
                id="inquiry-category"
                v-model="inquiry.category"
                required
              >
                <option value="" disabled>
                  種別を選択してください
                </option>
                <option value="不具合・エラー">
                  不具合・エラー
                </option>
                <option value="アカウントについて">
                  アカウントについて
                </option>
                <option value="機能・操作について">
                  機能・操作について
                </option>
                <option value="機能の要望">
                  機能の要望
                </option>
                <option value="その他">
                  その他
                </option>
              </select>
            </div>

            <!-- 返信先メールアドレス -->
            <div class="form-group">
              <label for="inquiry-email">
                返信先メールアドレス
                <span class="required">必須</span>
              </label>

              <input
                id="inquiry-email"
                v-model.trim="inquiry.email"
                type="email"
                placeholder="example@aitech.ac.jp"
                maxlength="254"
                required
              />

              <p class="input-description">
                お問い合わせへの返信に使用します。
              </p>
            </div>

            <!-- 件名 -->
            <div class="form-group">
              <label for="inquiry-subject">
                件名
                <span class="required">必須</span>
              </label>

              <input
                id="inquiry-subject"
                v-model.trim="inquiry.subject"
                type="text"
                placeholder="お問い合わせの件名を入力してください"
                maxlength="100"
                required
              />
            </div>

            <!-- 内容 -->
            <div class="form-group">
              <label for="inquiry-message">
                お問い合わせ内容
                <span class="required">必須</span>
              </label>

              <textarea
                id="inquiry-message"
                v-model.trim="inquiry.message"
                placeholder="お問い合わせ内容を詳しく入力してください"
                rows="7"
                maxlength="3000"
                required
              ></textarea>

              <p class="input-description">
                {{ inquiry.message.length }} / 3000文字
              </p>
            </div>

            <!-- 送信ボタン -->
            <button
              class="submit-button"
              type="submit"
              :disabled="isSubmitting"
            >
              {{ isSubmitting ? '送信中...' : 'お問い合わせを送信' }}
            </button>

            <!-- 送信結果 -->
            <p
              v-if="formMessage"
              class="form-message"
              :class="{ error: isError }"
              role="status"
              aria-live="polite"
            >
              {{ formMessage }}
            </p>

          </form>
        </div>
      </section>

    </main>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import SidePanel from '@/components/SidePanel.vue'
import api from '@/api/axios'

const router = useRouter()

// タイムラインへ戻る
const goTimeline = () => {
  router.push('/timeline')
}

// FAQの開閉状態
const openFaq = ref(null)

// FAQを開閉する
const toggleFaq = (index) => {
  openFaq.value = openFaq.value === index ? null : index
}

// 利用ガイド
const guideList = [
  {
    icon: '📝',
    title: '投稿・タイムライン',
    description: '投稿の作成や削除、返信、タイムラインでの投稿の閲覧方法を紹介します。'
  },
  {
    icon: '👤',
    title: 'プロフィール',
    description: 'プロフィール情報やアイコン画像の編集、他のユーザーのプロフィール確認について紹介します。'
  },
  {
    icon: '❤️',
    title: 'いいね・リポスト',
    description: '気に入った投稿へのいいねやリポスト、いいねした投稿の確認方法を紹介します。'
  },
  {
    icon: '🤝',
    title: 'フォロー',
    description: '他のユーザーのフォローやフォロー解除、フォロー・フォロワー一覧の確認方法を紹介します。'
  },
  {
    icon: '⚙️',
    title: 'アカウント設定',
    description: 'メールアドレスやパスワードの変更、アカウント削除などの設定について紹介します。'
  },
  {
    icon: '🔔',
    title: '通知設定・外観',
    description: '通知の受信設定やライトモード・ダークモードの切り替え方法を紹介します。'
  }
]

// FAQ
const faqList = [
  {
    question: 'ログインできない場合はどうすればいいですか？',
    answer: 'メールアドレスとパスワードが正しいか確認してください。また、メールアドレスの認証が完了しているかも確認してください。'
  },
  {
    question: 'メールアドレスの認証は必要ですか？',
    answer: 'はい。アカウントの本登録には、登録したメールアドレスでの認証が必要です。'
  },
  {
    question: 'ツイートを投稿するにはどうすればいいですか？',
    answer: 'タイムライン画面から投稿フォームを開き、文章を入力して投稿ボタンを押してください。'
  },
  {
    question: '投稿を削除することはできますか？',
    answer: '自分が投稿したツイートは削除できます。削除する前に対象の投稿を確認してください。'
  },
  {
    question: 'プロフィールを変更するにはどうすればいいですか？',
    answer: '自分のプロフィール画面からプロフィール編集機能を利用してください。'
  },
  {
    question: 'いいねした投稿はどこで確認できますか？',
    answer: '自分のプロフィール画面から、いいねした投稿を確認できます。'
  },
  {
    question: 'リポストとは何ですか？',
    answer: '他のユーザーの投稿を自分のフォロワーにも共有できる機能です。'
  },
  {
    question: 'パスワードを変更するにはどうすればいいですか？',
    answer: '設定画面のアカウント設定から、現在のパスワードを確認したうえで新しいパスワードに変更できます。'
  },
  {
    question: 'メールアドレスを変更するにはどうすればいいですか？',
    answer: '設定画面のアカウント設定から変更を申請できます。変更先メールアドレスでの確認が必要です。'
  },
  {
    question: 'アカウントを削除するにはどうすればいいですか？',
    answer: '設定画面のアカウント設定から退会手続きを行えます。現在のパスワードと確認文字列の入力が必要です。'
  },
  {
    question: '画面のテーマは変更できますか？',
    answer: '設定画面の外観・テーマからライトモードとダークモードを切り替えられます。'
  },
  {
    question: '通知の種類を変更できますか？',
    answer: '設定画面の通知設定から、いいね・リポスト・返信・新しいフォロワーの通知を個別に変更できます。'
  }
]

// お問い合わせフォーム
const inquiry = reactive({
  category: '',
  email: '',
  subject: '',
  message: ''
})

const isSubmitting = ref(false)
const formMessage = ref('')
const isError = ref(false)

// お問い合わせを送信
const submitInquiry = async () => {
  if (isSubmitting.value) return

  isSubmitting.value = true
  formMessage.value = ''
  isError.value = false

  try {
    await api.post('/contact_inquiries', {
      inquiry: {
        category: inquiry.category,
        email: inquiry.email,
        subject: inquiry.subject,
        message: inquiry.message
      }
    })

    formMessage.value = 'お問い合わせを送信しました。ありがとうございます。'

    inquiry.category = ''
    inquiry.email = ''
    inquiry.subject = ''
    inquiry.message = ''

  } catch (error) {
    console.error('お問い合わせの送信に失敗しました:', error)

    isError.value = true
    formMessage.value =
      error.response?.data?.error ||
      'お問い合わせを送信できませんでした。時間をおいて再度お試しください。'

  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
/* ページ全体 */
.help-page {
  min-height: 100vh;
  background: var(--bg-color);
  color: var(--text-color);
}

/* メインコンテンツ */
.help-content {
  margin-left: 300px;
  padding: 0 40px 40px;
  max-width: 1100px;
  box-sizing: border-box;
  border-left: 1px solid var(--border-color);
}

/* ヘッダー */
.help-header {
  position: sticky;
  top: 0;
  z-index: 100;

  min-height: 70px;
  display: flex;
  align-items: center;
  gap: 15px;

  margin: 0 -40px 45px;
  padding: 0 20px;

  background: var(--bg-color);
  border-bottom: 1px solid var(--border-color);
}

.header-text h1 {
  margin: 0 0 5px;
  font-size: 20px;
  font-weight: 800;
}

.header-text p {
  margin: 0;
  color: var(--muted-text-color);
  font-size: 13px;
  line-height: 1.5;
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

/* セクション */
.help-section {
  margin-bottom: 50px;
}

.help-section h2 {
  margin-bottom: 10px;
  font-size: 22px;
}

.section-description {
  margin: 0 0 20px;
  color: var(--muted-text-color);
  font-size: 15px;
  line-height: 1.7;
}

/* 利用ガイド */
.help-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.help-card {
  padding: 25px;
  background: var(--panel-bg);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  transition: 0.2s;
}

.help-card:hover {
  border-color: var(--accent-color);
  transform: translateY(-2px);
}

.guide-icon {
  margin-bottom: 14px;
  font-size: 25px;
}

.help-card h3 {
  margin: 0 0 12px;
  font-size: 18px;
}

.help-card p {
  margin: 0;
  color: var(--muted-text-color);
  font-size: 14px;
  line-height: 1.7;
}

/* FAQ */
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.faq-item {
  overflow: hidden;
  background: var(--panel-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
}

.faq-question {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border: none;
  background: transparent;
  color: var(--text-color);
  font-size: 16px;
  text-align: left;
  cursor: pointer;
}

.faq-question:hover {
  color: var(--accent-color);
}

.faq-icon {
  color: var(--accent-color);
  font-size: 24px;
  flex-shrink: 0;
}

.faq-answer {
  padding: 0 20px 20px;
  color: var(--muted-text-color);
  font-size: 14px;
  line-height: 1.8;
}

/* お問い合わせフォーム */
.contact-card {
  padding: 30px;
  background: var(--panel-bg);
  border: 1px solid var(--border-color);
  border-radius: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 24px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
}

.required {
  margin-left: 8px;
  color: #e05a5a;
  font-size: 11px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 13px 14px;
  box-sizing: border-box;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-color);
  color: var(--text-color);
  font-family: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: var(--accent-color);
}

.form-group textarea {
  resize: vertical;
  min-height: 150px;
  line-height: 1.7;
}

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: var(--muted-text-color);
  opacity: 0.7;
}

.input-description {
  margin: 0;
  color: var(--muted-text-color);
  font-size: 12px;
}

.submit-button {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 8px;
  background: var(--accent-color);
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.submit-button:hover:not(:disabled) {
  opacity: 0.85;
}

.submit-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form-message {
  margin: 18px 0 0;
  color: var(--accent-color);
  font-size: 14px;
  line-height: 1.6;
}

.form-message.error {
  color: #e05a5a;
}

/* 画面幅への対応 */
@media (max-width: 900px) {
  .help-content {
    padding: 0 25px 25px;
  }

  .help-header {
    margin-left: -25px;
    margin-right: -25px;
  }

  .help-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .help-content {
    margin-left: 0;
    padding: 0 18px 24px;
  }

  .help-header {
    margin-left: -18px;
    margin-right: -18px;
    gap: 10px;
  }

  .header-text h1 {
    font-size: 20px;
  }

  .header-text p {
    font-size: 11px;
  }

  .help-section h2 {
    font-size: 20px;
  }

  .contact-card {
    padding: 20px 16px;
  }

  .faq-question {
    padding: 17px;
    font-size: 14px;
  }

  .faq-answer {
    padding: 0 17px 17px;
  }
}
</style>
