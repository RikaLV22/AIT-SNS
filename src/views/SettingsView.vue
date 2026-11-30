
<template>
    <div class="setting-page">
        <SidePanel />

        <main class="settings-content">
            <h1>設定</h1>
            <p class="description">
                アカウントとアプリの設定を管理できます
            </p>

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
import SidePanel from "@/components/SidePanel.vue"
</script>

<style scoped>
.setting-page {
    min-height: 100vh;
    color: var(--text-color);
}

.settings-content {
    margin-left: 300px;
    padding: 40px;
}

.description {
    color: var(--text-color);
    font-size: 14px;
}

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
    font-size: 14px;
}

.settings-item span {
    font-size: 28px;
}
</style>
