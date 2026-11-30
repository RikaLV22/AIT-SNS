
<template>
    <div
        class="modal-overlay"
        @click.self="$emit('close')"
    >
        <div class="modal">

            <button
                class="close"
                @click="$emit('close')"
            >
                ×
            </button>

            <textarea
                v-model="body"
                placeholder="いまどうしてる？"
            ></textarea>

            <div class="actions">
                <p v-if="errorMessage" class="error-message">
                    {{ errorMessage }}
                </p>

                <button
                    class="post-button"
                    @click="postTweet"
                    :disabled="loading"
                >
                    {{ loading ? '投稿中...' : '投稿' }}
                </button>
            </div>

        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const emit = defineEmits(['close', 'posted'])

const body = ref('')
const loading = ref(false)
const errorMessage = ref('')

const postTweet = async () => {
    if (!body.value.trim()) {
        errorMessage.value = '投稿内容を入力してください'
        return
    }

    if (loading.value) return

    loading.value = true
    errorMessage.value = ''

    try {
        await axios.post(
            'http://localhost:3000/tweets',
            {
                tweet: {
                    body: body.value
                }
            },
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            }
        )

        body.value = ''

        emit('close')
        emit('posted')

    } catch (error) {
        console.error('投稿エラー：', error)
        errorMessage.value = '投稿に失敗しました。もう一度お試しください。'

    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.35);

    display: flex;
    align-items: center;
    justify-content: center;

    z-index: 2000;
    backdrop-filter: blur(6px);
}

.modal {
    width: 600px;
    max-width: calc(100% - 40px);

    background: var(--panel-bg);
    color: var(--text-color);

    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);

    border: 1px solid var(--border-color);
    border-radius: 20px;

    padding: 20px;
    position: relative;

    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.close {
    display: none;
}

textarea {
    width: 100%;
    box-sizing: border-box;
    min-height: 120px;

    border: 1px solid var(--border-color);
    border-radius: 12px;

    background: var(--bg-color);
    color: var(--text-color);

    font-size: 20px;

    outline: none;
    resize: none;
    padding: 12px;

    font-family: inherit;
}

textarea::placeholder {
    color: var(--muted-text-color);
}

textarea:focus {
    border-color: var(--accent-color);
}

.actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
    margin-top: 10px;
}

.post-button {
    background: var(--accent-color);
    color: white;

    border: none;
    padding: 10px 18px;
    border-radius: 9999px;

    font-weight: bold;
    cursor: pointer;

    transition: opacity 0.2s;
}

.post-button:hover {
    opacity: 0.85;
}

.error-message {
    color: #e0245e;
    font-size: 14px;
    margin: 0 auto 0 0;
}

.post-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}
</style>
