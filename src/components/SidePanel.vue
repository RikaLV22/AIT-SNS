<template>
    <aside class="side-panel">

        <h1 class="logo">
            <span class="logo-main">AIT</span>
            <span class="logo-sub">- COMMUNITY -</span>
        </h1>

        <nav class="menu">

            <button
                class="menu-button"
                @click="goProfile">
                
                    プロフィール
            </button>
            <button
                class="menu-button"
                @click="goLikes">
                <Heart class="menu-icon"/>
                    いいねしたツイート
            </button>
            <button
                class="menu-button"
                @click="goHelp">
                <CircleHelp class="menu-icon"/>
                    ヘルプ
            </button>
            <button
                class="menu-button"
                @click="goSettings">
                <Settings class="menu-icon"/>
                    設定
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
    import api from "@/api/axios"
    import { useRouter } from "vue-router"
    import {
        Heart,
        CircleHelp,
        Settings
    } from "lucide-vue-next"
    
    const router = useRouter()
    const goProfile = async () => {
  console.log("プロフィールボタン押された")

  try {
    const res = await api.get("/me")

    console.log("現在のユーザー:", res.data)

    router.push(`/users/${res.data.id}`)
  } catch (error) {
    console.error("プロフィール取得エラー:", error)
  }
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
        font-family: 'Roboto Condensed', sans-serif;
        margin: 0 0 45px 0;
        line-height: 0.85;
        white-space: nowrap;
        transform: scaleX(1.12);
        transform-origin: left center;
        text-shadow:
            0 2px 12px rgba(0, 0, 0, 0.45);
    }

    .logo-main {
        font-size: 46px;
        font-weight: 300;
        letter-spacing: -3px;
        color: #ffffff;
    }

    .logo-sub {
        margin-left: 8px;
        font-size: 30px;
        font-weight: 300;
        letter-spacing: -1px;
        color: #00cfff;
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

    .menu-icon {
        width: 20px;
        height: 20px;
        vertical-align: middle;
        margin-right: 8px;
        stroke-width: 2;
    }
</style>