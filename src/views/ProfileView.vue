<template>
    <div class="profile-page">

        <SidePanel />

        <main class="profile-content">
            <header class="profile-header">
                <button class="back-button" @click="goTimeline">  
                    ←
                </button> 
                    <div>
                        <h1>プロフィール</h1>
                        <span class="post-count">0件のポスト</span>
                    </div>
            </header>
                <div class="cover">
                </div>
                    <section class="profile-info">

                        <div class="profile-icon">
                            👤
                        </div>

                        <button class="profile-edit">
                            プロフィールを編集
                        </button>
                            <div class="user-info">
                                <h2>名前</h2>
                                <p class="username">
                                @username
                                </p>
                                <p class="bio">
                                AIT COMMUNITYを利用しています。
                                </p>
                                <div class="user-detail">
                                    <span> 愛知県 </span>  
                                    <span> 2026年8月から参加 </span> 
                                </div>
                                <div class="follow-info">
                                    <span>
                                        <strong>0</strong> フォロー中
                                    </span>
                                    <span>
                                        <strong>0</strong> フォロワー
                                    </span>
                                </div>
                            </div>
                    </section>

                    <nav class="profile-tabs">
                        <button class="tab active">
                            ポスト
                        </button>
                        <button class="tab">
                            返信
                        </button>
                        <button class="tab">
                            リポスト
                        </button>
                        <button class="tab">
                            いいね
                        </button>
                    </nav>
                    <section class="posts">
                        <div class="empty-post">
                            <h2>まだポストがありません</h2>
                            <p>ポストするとここに表示されます。</p>
                        </div>
                    </section>
        </main>
    </div>
</template>

<script setup>
import { useRouter } from "vue-router"
import SidePanel from "@/components/SidePanel.vue"

const router = useRouter()
const goTimeline = () => {
    router.push("/timeline")
}  
</script>
    
<style scoped>
.profile-page {
    min-height: 100vh;
    background: #ffffff;
}
.profile-content {
    margin-left: 300px;
    width: calc(100% - 300px);
    min-height: 100vh;
    border-left: 1px solid #e5e7eb;
}
.profile-header {
    position: sticky;
    top: 0;
    z-index: 10;
    height: 70px;
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 0 20px;
    background: rgba(255,255,255,0.9);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid #e5e7eb
}
profile-header h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
}
.post-count {
    font-size: 13px;
    color: #6b7280;
}
.back-button {
    width: 40px;
    height: 40px;
    border: none;
    border-radius: 50%;
    background: transparent;
    font-size: 25px;
    cursor: pointer;
}
.back-button:hover {
    background: #f3f4f6;
}
.cover {
    height: 220px;
    background: linear-gradient(
    135deg,
    #60a5fa,
    #a78bfa,
    #34d399
  );
}
.profile-info {
    position: relative;
    padding: 20px 30px 25px;
}
.profile-icon {
    position: absolute;
    top: -75px;
    left: 30px;
    width: 150px;
    height: 150px;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 5px solid white;
    border-radius: 50%;
    background: #27272a;
    color: white;
    font-size: 80px;
}
.profile-edit {
    float: right;
    padding: 10px 20px;
    border: 1px solid #d1d5db;
    border-radius: 999px;
    background: white;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
}
.edit-profile:hover {
    background: #f3f4f6;
}
.user-info {
    margin-top: 65px;
}
.user-info h2 {
    margin: 0;
    font-size: 25px;
    font-weight: 800;
}
.username {
    margin: 3px 0 20px;
    color: #6b7280;
}
.bio {
    font-size: 16px;
    margin-bottom: 18px;
}
.user-detail {
    display: flex;
    gap: 20px;
    color: #6b7280;
    font-size: 14px;
    margin-bottom: 18px;
}
.follow-info {
    display: flex;
    gap: 20px;
    font-size: 14px;
    color: #6b7280;
}
.follow-info strong {
    color: #111827;
}
.profile-tabs {
    display: flex;
    height: 60px;
    border-bottom: 1px solid #e5e7eb;
}
.tab {
    flex: 1;
    border: none;
    background: transparent;
    color: #6b7280;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    position: relative;
}
.tab:hover {
    background: #f3f4f6;
}
.tab.active {
    color: #111827;
}
.tab.active::after {
    content: "";
    position: absolute;
    bottom: 0;
    left: 25%;
    width: 50%;
    height: 4px;
    border-radius: 999px;
    background: #1d9bf0;
}
.posts {
    min-height: 300px;
}
.empty-post {
    padding: 60px 30px;
    text-align: center;
}
.empty-post h2 {
    margin-bottom: 10px;
    font-size: 24px;
}
.empty-post p {
    color: #6b7280;
}
@media (max-width: 900px) {
  .profile-content {
    margin-left: 300px;
    width: calc(100% - 300px);
  }
}
</style>
        



                    
                        


                                        




