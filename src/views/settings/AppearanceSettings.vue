
<template>
    <div class="appearance-page">
        <SidePanel />

        <main class="appearance-content">
            <button
            class="back-button"
            @click="$router.push('/settings')"
            >
            ← 設定に戻る
            </button>
            <header class="appearance-header">
                <h1>外観・テーマ設定</h1>
                <p class="description">
                    アプリの表示テーマをカスタマイズできます。
                </p>
            </header>

            <!-- テーマ設定 -->
            <section class="settings-section">
                <h2>テーマ</h2>
                <p>アプリ全体の表示テーマを選択します。</p>

                <div class="theme-options">
                    <button
                        :class="{ active: theme === 'dark' }"
                        @click="setTheme('dark')"
                    >
                        <span>🌙</span>
                        ダークモード
                    </button>

                    <button
                        :class="{ active: theme === 'light' }"
                        @click="setTheme('light')"
                    >
                        <span>☀️</span>
                        ライトモード
                    </button>
                </div>
            </section>
        </main>
    </div>
</template>

<script setup>
import SidePanel from '@/components/SidePanel.vue'
import { theme, setTheme } from '@/stores/theme.js'
</script>

<style scoped>
/* =========================
   ページ全体
========================= */

.appearance-page {
    min-height: 100vh;
    background: var(--bg-color);
    color: var(--text-color);
}
.back-button {
    display: inline-flex;
    align-items: center;
    gap: 6px;

    margin-bottom: 24px;
    padding: 9px 14px;

    border: 1px solid var(--border-color);
    border-radius: 8px;

    background: var(--panel-bg);
    color: var(--text-color);

    font-size: 14px;
    cursor: pointer;

    transition: 0.2s;
}

.back-button:hover {
    background: var(--border-color);
}

@media (max-width: 599px) {
    .back-button {
        margin-bottom: 18px;
        padding: 8px 12px;
        font-size: 12px;
    }
}

/* =========================
   メインコンテンツ
========================= */

.appearance-content {
    margin-left: var(--sidebar-width);
    width: calc(100% - var(--sidebar-width));
    min-height: 100vh;

    padding: 40px;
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

.appearance-header {
    width: 100%;
    max-width: 900px;
    margin: 0 auto;
}

.appearance-header h1 {
    margin: 0 0 8px;
    font-size: 24px;
}

.description {
    font-size: 14px;
    color: var(--muted-text-color);
    line-height: 1.7;
}

/* =========================
   設定セクション
========================= */

.settings-section {
    width: 100%;
    max-width: 900px;

    margin: 30px auto 0;
    padding: 24px;

    box-sizing: border-box;

    background: var(--panel-bg);
    border: 1px solid var(--border-color);
    border-radius: 12px;
}

.settings-section h2 {
    margin: 0 0 10px;
    font-size: 20px;
}

.settings-section p {
    margin: 0;
    font-size: 14px;
    color: var(--muted-text-color);
    line-height: 1.7;
}

/* =========================
   テーマ選択ボタン
========================= */

.theme-options {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 20px;
}

.theme-options button {
    display: flex;
    align-items: center;
    justify-content: center;

    padding: 14px 20px;

    border: 1px solid var(--border-color);
    border-radius: 8px;

    background: var(--panel-bg);
    color: var(--text-color);

    font-size: 14px;
    cursor: pointer;

    transition:
        background 0.2s,
        color 0.2s,
        border-color 0.2s,
        opacity 0.2s;
}

.theme-options button.active {
    background: var(--accent-color);
    color: white;
    border-color: var(--accent-color);
}

.theme-options button:hover {
    opacity: 0.8;
}

.theme-options span {
    margin-right: 6px;
}

/* =========================
   少し狭いPC
   900px〜1199px
========================= */

@media (min-width: 900px) and (max-width: 1199px) {
    .appearance-content {
        padding: 35px 30px;
    }
}

/* =========================
   ウィンドウ分割・タブレット
   600px〜899px
========================= */

@media (min-width: 600px) and (max-width: 899px) {
    .appearance-content {
        padding: 28px 24px;
    }

    .appearance-header h1 {
        font-size: 21px;
    }

    .settings-section {
        margin-top: 24px;
        padding: 20px;
    }

    .settings-section h2 {
        font-size: 18px;
    }

    .theme-options button {
        padding: 12px 16px;
        font-size: 13px;
    }
}

/* =========================
   スマートフォン
   599px以下
========================= */

@media (max-width: 599px) {
    .appearance-content {
        padding: 24px 16px;
    }

    .appearance-header h1 {
        font-size: 19px;
    }

    .description {
        font-size: 12px;
    }

    .settings-section {
        margin-top: 20px;
        padding: 16px;
        border-radius: 10px;
    }

    .settings-section h2 {
        font-size: 17px;
    }

    .settings-section p {
        font-size: 12px;
    }

    .theme-options {
        flex-direction: column;
        gap: 10px;
    }

    .theme-options button {
        width: 100%;
        padding: 13px 12px;
        font-size: 13px;
    }
}
</style>
