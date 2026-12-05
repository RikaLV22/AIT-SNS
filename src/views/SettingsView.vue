
<template>
    <div class="setting-page">
        <SidePanel />

        <main class="settings-content">

            <!-- ヘッダー -->
            <header class="settings-header">
                <button
                    class="back-button"
                    type="button"
                    @click="goTimeline"
                >
                    ←
                </button>

                <div>
                    <h1>設定</h1>
                    <p class="description">
                        アカウントとアプリの設定を管理できます
                    </p>
                </div>
            </header>

            <!-- 設定メニュー -->
            <div class="settings-menu">

                <router-link
                    to="/settings/account"
                    class="settings-item"
                >
                    <div>
                        <h2>アカウント設定</h2>
                        <p>ユーザー情報やパスワードを管理します</p>
                    </div>
                    <span>›</span>
                </router-link>

                <router-link
                    to="/settings/appearance"
                    class="settings-item"
                >
                    <div>
                        <h2>外観・テーマ</h2>
                        <p>背景色やアプリの表示テーマを変更します</p>
                    </div>
                    <span>›</span>
                </router-link>

                <router-link
                    to="/settings/notifications"
                    class="settings-item"
                >
                    <div>
                        <h2>通知設定</h2>
                        <p>通知の受信方法を管理します</p>
                    </div>
                    <span>›</span>
                </router-link>

                <router-link
                    to="/settings/privacy"
                    class="settings-item"
                >
                    <div>
                        <h2>プライバシー・セキュリティ</h2>
                        <p>公開範囲やセキュリティを管理します</p>
                    </div>
                    <span>›</span>
                </router-link>

            </div>
        </main>
    </div>
</template>

<script setup>
import { useRouter } from "vue-router"
import SidePanel from "@/components/SidePanel.vue"

const router = useRouter()

// タイムラインへ戻る
const goTimeline = () => {
    router.push("/timeline")
}
</script>

<style scoped>
/* ページ全体 */
.setting-page {
    min-height: 100vh;
    background: var(--bg-color);
    color: var(--text-color);
}

/* メインコンテンツ */
.settings-content {
    margin-left: 300px;
    width: calc(100% - 300px);
    min-height: 100vh;
    padding: 0 40px 40px;
    box-sizing: border-box;
    border-left: 1px solid var(--border-color);
}

/* ヘッダー */
.settings-header {
    position: sticky;
    top: 0;
    z-index: 100;

    min-height: 70px;
    display: flex;
    align-items: center;
    gap: 15px;

    margin: 0 -40px 35px;
    padding: 0 20px;

    background: var(--bg-color);
    border-bottom: 1px solid var(--border-color);
}

.settings-header h1 {
    margin: 0 0 5px;
    font-size: 20px;
    font-weight: 800;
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

/* 説明文 */
.description {
    margin: 0;
    color: var(--muted-text-color);
    font-size: 13px;
}

/* 設定メニュー */
.settings-menu {
    margin-top: 30px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.settings-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24px;

    background: var(--panel-bg);
    border: 1px solid var(--border-color);
    border-radius: 12px;

    color: var(--text-color);
    text-decoration: none;
    transition: 0.2s;
}

.settings-item:hover {
    transform: translateY(-2px);
    opacity: 0.85;
}

.settings-item h2 {
    margin: 0 0 8px;
    font-size: 18px;
}

.settings-item p {
    margin: 0;
    color: var(--muted-text-color);
    font-size: 14px;
}

.settings-item span {
    font-size: 28px;
}

/* 画面幅への対応 */
@media (max-width: 600px) {
    .settings-content {
        margin-left: 0;
        width: 100%;
        padding: 0 18px 24px;
    }

    .settings-header {
        margin-left: -18px;
        margin-right: -18px;
        gap: 10px;
    }

    .settings-item {
        padding: 20px;
    }

    .settings-item h2 {
        font-size: 16px;
    }

    .settings-item p {
        font-size: 12px;
    }
}
</style>
