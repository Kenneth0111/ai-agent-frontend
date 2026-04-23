<template>
  <div class="home">
    <!-- floating hearts background -->
    <div class="hearts-bg" aria-hidden="true">
      <span v-for="i in 18" :key="i" class="heart" :style="heartStyle(i)">♥</span>
    </div>

    <!-- header -->
    <header class="hero">
      <h1 class="brand">
        <span class="brand-icon">✨</span>
        <span class="brand-text">AI Agent</span>
        <span class="brand-script">Hub</span>
      </h1>
      <p class="subtitle">选择一个 AI 应用，开始你的智能对话之旅</p>
    </header>

    <!-- app cards -->
    <section class="cards">
      <router-link to="/love-chat" class="card card--love">
        <div class="card-glow"></div>
        <div class="card-icon">💕</div>
        <h2 class="card-title">AI 恋爱大师</h2>
        <p class="card-desc">
          你的专属情感顾问，帮你解读心事、出谋划策，让爱情不再迷茫
        </p>
        <div class="card-cta">
          <span>开始聊天</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </div>
      </router-link>

      <router-link to="/manus-chat" class="card card--manus">
        <div class="card-glow"></div>
        <div class="card-icon">🤖</div>
        <h2 class="card-title">AI 超级智能体</h2>
        <p class="card-desc">
          全能型 AI 助手，具备工具调用能力，帮你解决各种复杂任务
        </p>
        <div class="card-cta">
          <span>开始聊天</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </div>
      </router-link>
    </section>

    <footer class="footer">
      <p>Powered by Spring AI · Built with Vue 3</p>
    </footer>
  </div>
</template>

<script setup>
function heartStyle(i) {
  const left = ((i * 37 + 13) % 100)
  const delay = ((i * 1.3) % 6).toFixed(1)
  const duration = (4 + (i % 5) * 1.5).toFixed(1)
  const size = 10 + (i % 4) * 6
  const opacity = 0.06 + (i % 5) * 0.025
  return {
    left: `${left}%`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    fontSize: `${size}px`,
    opacity
  }
}
</script>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(ellipse 70% 50% at 20% 10%, rgba(255, 192, 212, 0.35) 0%, transparent 60%),
    radial-gradient(ellipse 60% 50% at 80% 80%, rgba(255, 143, 174, 0.2) 0%, transparent 60%),
    var(--bg-base);
}

/* ── floating hearts ── */
.hearts-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.heart {
  position: absolute;
  bottom: -30px;
  color: var(--pink-300);
  animation: floatUp linear infinite;
  will-change: transform;
}

@keyframes floatUp {
  0% {
    transform: translateY(0) rotate(0deg) scale(1);
    opacity: var(--opacity, 0.1);
  }
  50% {
    opacity: calc(var(--opacity, 0.1) + 0.04);
  }
  100% {
    transform: translateY(-105vh) rotate(360deg) scale(0.6);
    opacity: 0;
  }
}

/* ── hero ── */
.hero {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 80px 20px 24px;
}

.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.brand-icon {
  font-size: 2rem;
  filter: drop-shadow(0 2px 6px rgba(233, 30, 99, 0.3));
}

.brand-text {
  font-size: 2.6rem;
  font-weight: 700;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.5px;
}

.brand-script {
  font-family: var(--font-display);
  font-size: 3.2rem;
  color: var(--pink-500);
  margin-top: -4px;
}

.subtitle {
  margin-top: 12px;
  font-size: 1.05rem;
  color: var(--text-secondary);
  font-weight: 500;
}

/* ── cards ── */
.cards {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 28px;
  max-width: 740px;
  width: 100%;
  padding: 40px 24px 60px;
}

.card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 44px 32px 36px;
  background: var(--bg-surface);
  border-radius: var(--radius-xl);
  border: 1.5px solid var(--pink-100);
  box-shadow: var(--shadow-md);
  transition:
    transform var(--transition-slow),
    box-shadow var(--transition-slow),
    border-color var(--transition-base);
  overflow: hidden;
  cursor: pointer;
}

.card-glow {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  opacity: 0;
  transition: opacity var(--transition-slow);
  pointer-events: none;
}

.card--love .card-glow {
  background: radial-gradient(circle at 50% 0%, rgba(244, 48, 112, 0.08), transparent 70%);
}

.card--manus .card-glow {
  background: radial-gradient(circle at 50% 0%, rgba(224, 64, 160, 0.08), transparent 70%);
}

.card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-xl);
  border-color: var(--pink-200);
}

.card:hover .card-glow {
  opacity: 1;
}

.card-icon {
  font-size: 3.2rem;
  margin-bottom: 16px;
  filter: drop-shadow(0 4px 10px rgba(233, 30, 99, 0.15));
  transition: transform var(--transition-slow);
}

.card:hover .card-icon {
  transform: scale(1.12) rotate(-4deg);
}

.card-title {
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.card-desc {
  font-size: 0.92rem;
  color: var(--text-secondary);
  line-height: 1.65;
  margin-bottom: 24px;
  max-width: 260px;
}

.card-cta {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 24px;
  border-radius: var(--radius-full);
  background: var(--gradient-primary);
  color: var(--text-on-pink);
  font-weight: 600;
  font-size: 0.92rem;
  box-shadow: 0 4px 16px rgba(233, 30, 99, 0.25);
  transition: box-shadow var(--transition-base), transform var(--transition-fast);
}

.card:hover .card-cta {
  box-shadow: var(--shadow-glow);
  transform: translateX(2px);
}

/* ── footer ── */
.footer {
  position: relative;
  z-index: 1;
  padding: 20px;
  margin-top: auto;
}

.footer p {
  font-size: 0.8rem;
  color: var(--text-muted);
}

/* ── responsive ── */
@media (max-width: 680px) {
  .hero {
    padding-top: 52px;
  }
  .brand-text {
    font-size: 2rem;
  }
  .brand-script {
    font-size: 2.4rem;
  }
  .cards {
    padding: 28px 16px 40px;
    gap: 20px;
  }
  .card {
    padding: 36px 24px 30px;
  }
}
</style>
