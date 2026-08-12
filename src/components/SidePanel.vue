<template>
    <aside class="side-panel">

        <h1 class="logo">
            Twitter Clone
        </h1>

        <nav class="menu">

            <button
                class="menu-button"
                @click="goProfile">
                👤プロフィール
            </button>
            <button
                class="menu-button"
                @click="goLikes">
                ❤️いいねした項目
            </button>
            <button
                class="menu-button"
                @click="goHelp">
                ❓ヘルプ
            </button>
            <button
                class="menu-button"
                @click="goSettings">
                ⚙️設定
            </button>
            
        </nav>

            <button
                class="logout-button"
                @click="logout">
                ログアウト
            </button>

    </aside>

</template>

<script setup>
    import { useRouter } from "vue-router"
    
    const router = useRouter()
    const goProfile = () => {
        router.push("/profile")
    }
    const goLikes = () => {
        router.push("/likes")
    }
    const goHelp = () => {
        router.push("/help")
    }
    const goSettings = () => {
        router.push("/settings")
    }
    const logout = () => {
        localStorage.removeItem("token")
        router.push("/login")
    }

</script>

<style scoped>

    .side-panel {
        position: fixed;
        top: 0;
        left: 0;
        width: 300px;
        height: 100vh;
        display: flex;
        flex-direction: column;
        padding: 40px 30px;
        box-sizing: border-box;
        background: linear-gradient(180deg, #0f1016, #171821, #1b1c26);
        border-right: 1px solid rgba(255,255,255,0.12);
        z-index: 1000;
    }
    .logo {
        color: white;
        font-size: 38px;
        font-weight: 900;
        margin: 0 0 40px 0;
        text-shadow: 0 4px 20px rgba(0,0,0,0.35);
    }
    .menu {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }
    .menu-button {
        width: 100%;
        height: 60px;
        padding: 0 20px;
        box-sizing: border-box;
        border: 1px solid #3f3f46;
        border-radius: 12px;
        background: rgba(255,255,255,0.05);
        color: white;
        font-size: 17px;
        font-weight: 600;
        text-align: left;
        cursor: pointer;
        transition: 0.2s;
    }
    .menu-button:hover {
        border-color:#0095f6;
        background: rgba(255,255,255,0.08);
        box-shadow: 0 0 0 3px rgba(0,149,246,0.15);
        transform: translateX(4px)
    }
    .menu-button:active {
        transform: scale(0.98);
    }
    .logout-button {
        margin-top: auto;
        width: 100%;
        padding: 0 20px;
        box-sizing: border-box;
        border:1px solid rgba(239,68,68,0.5);
        border-radius: 12px;
        background: rgba(239,68,68,0.12);
        color: #fca5a5;
        font-size: 17px;
        font-weight: 700;
        text-align: left;
        cursor: pointer;
        transition: 0.2s;
    }
    .logout-button:hover {
        background:rgba(239,68,68,0.2);
        border-color: #ef4444;
        color:white;
    }
    .logout-button:active {
        transform: scale(0.98);
    }

</style>