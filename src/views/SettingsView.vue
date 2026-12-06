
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
                    <div class="settings-item-content">
                        <h2>アカウント設定</h2>
                        <p>ユーザー情報やパスワードを管理します</p>
                    </div>
                    <span>›</span>
                </router-link>

                <router-link
                    to="/settings/appearance"
                    class="settings-item"
                >
                    <div class="settings-item-content">
                        <h2>外観・テーマ</h2>
                        <p>背景色やアプリの表示テーマを変更します</p>
                    </div>
                    <span>›</span>
                </router-link>

                <router-link
                    to="/settings/notifications"
                    class="settings-item"
                >
                    <div class="settings-item-content">
                        <h2>通知設定</h2>
                        <p>通知の受信方法を管理します</p>
                    </div>
                    <span>›</span>
                </router-link>

                <router-link
                    to="/settings/privacy"
                    class="settings-item"
                >
                    <div class="settings-item-content">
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
/* =========================
   ページ全体
========================= */

.setting-page {
    min-height: 100vh;
    background: var(--bg-color);
    color: var(--text-color);
}

/* =========================
   メインコンテンツ
========================= */

.settings-content {
    margin-left: var(--sidebar-width);
    width: calc(100% - var(--sidebar-width));
    min-height: 100vh;

    padding: 0 40px 40px;
    box-sizing: border-box;

    border-left: 1px solid var(--border-color);

    transition:
        margin-left 0.25s ease,
        width 0.25s ease,
        padding 0.25s ease;
}

/* =========================
   ヘッダー
========================= */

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

    box-sizing: border-box;

    background: var(--bg-color);
    border-bottom: 1px solid var(--border-color);
}

.settings-header h1 {
    margin: 0 0 5px;
    font-size: 20px;
    font-weight: 800;
}

/* =========================
   戻るボタン
========================= */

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
   説明文
========================= */

.description {
    margin: 0;
    color: var(--muted-text-color);
    font-size: 13px;
}

/* =========================
   設定メニュー
========================= */

.settings-menu {
    width: 100%;
    max-width: 900px;
    margin: 30px auto 0;

    display: flex;
    flex-direction: column;
    gap: 16px;
}

.settings-item {
    width: 100%;
    min-width: 0;

    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;

    padding: 24px;
    box-sizing: border-box;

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

.settings-item-content {
    min-width: 0;
}

.settings-item h2 {
    margin: 0 0 8px;
    font-size: 18px;
    overflow-wrap: anywhere;
}

.settings-item p {
    margin: 0;
    color: var(--muted-text-color);
    font-size: 14px;
    overflow-wrap: anywhere;
}

.settings-item span {
    flex-shrink: 0;
    font-size: 28px;
}

/* =========================
   少し狭いPC
   900px〜1199px
========================= */

@media (min-width: 900px) and (max-width: 1199px) {

    .settings-content {
        padding-left: 30px;
        padding-right: 30px;
    }

    .settings-header {
        margin-left: -30px;
        margin-right: -30px;
    }

    .settings-item {
        padding: 22px;
    }
}

/* =========================
   ウィンドウ分割・タブレット
   600px〜899px
========================= */

@media (min-width: 600px) and (max-width: 899px) {

    .settings-content {
        padding: 0 24px 30px;
    }

    .settings-header {
        margin-left: -24px;
        margin-right: -24px;
        gap: 10px;
    }

    .settings-menu {
        margin-top: 24px;
        gap: 12px;
    }

    .settings-item {
        padding: 18px;
        gap: 10px;
    }

    .settings-item h2 {
        font-size: 16px;
    }

    .settings-item p {
        font-size: 13px;
    }
}

/* =========================
   スマートフォン
   599px以下
========================= */

@media (max-width: 599px) {

    .settings-content {
        padding: 0 14px 24px;
    }

    .settings-header {
        margin-left: -14px;
        margin-right: -14px;

        min-height: 65px;
        padding: 0 12px;

        gap: 8px;
    }

    .settings-header h1 {
        font-size: 18px;
    }

    .description {
        font-size: 11px;
    }

    .back-button {
        width: 36px;
        height: 36px;
        font-size: 23px;
    }

    .settings-menu {
        margin-top: 20px;
        gap: 10px;
    }

    .settings-item {
        padding: 16px;
        gap: 8px;
        border-radius: 10px;
    }

    .settings-item h2 {
        margin-bottom: 6px;
        font-size: 15px;
    }

    .settings-item p {
        font-size: 12px;
        line-height: 1.5;
    }

    .settings-item span {
        font-size: 24px;
    }
}
</style>
