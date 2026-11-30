
<template>
    <div class="appearance-page">
        <SidePanel />

        <main class="appearance-content">
            <h1>外観・テーマ設定</h1>
            <p class="description">
                アプリの表示テーマをカスタマイズできます。
            </p>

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
.appearance-page {
    min-height: 100vh;
    color: var(--text-color);
}

.appearance-content {
    margin-left: 300px;
    padding: 40px;
}

.description {
    font-size: 14px;
    color: var(--text-color);
}

.settings-section {
    margin-top: 30px;
    padding: 24px;
    background: var(--panel-bg);
    border: 1px solid var(--border-color);
    border-radius: 12px;
}

.settings-section h2 {
    margin: 0 0 10px;
    font-size: 20px;
}

.settings-section p {
    font-size: 14px;
}

.theme-options {
    display: flex;
    gap: 12px;
    margin-top: 20px;
}

.theme-options button {
    padding: 14px 20px;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background: var(--panel-bg);
    color: var(--text-color);
    cursor: pointer;
    transition: 0.2s;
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
</style>
