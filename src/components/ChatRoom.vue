<template>
  <div class="chat-room">
    <!-- header -->
    <header class="chat-header">
      <router-link to="/" class="back-btn" title="返回主页">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
      </router-link>
      <div class="header-center">
        <span class="header-icon">{{ icon }}</span>
        <h1 class="header-title">{{ title }}</h1>
      </div>
      <div class="header-badge">
        <span class="status-dot"></span>
        <span class="status-text">在线</span>
      </div>
    </header>

    <!-- messages -->
    <main class="messages-area" ref="messagesContainer">
      <!-- welcome card -->
      <div v-if="messages.length === 0" class="welcome">
        <div class="welcome-icon">{{ icon }}</div>
        <h2 class="welcome-title">{{ welcomeTitle }}</h2>
        <p class="welcome-desc">{{ welcomeDesc }}</p>
      </div>

      <div
        v-for="(msg, idx) in messages"
        :key="idx"
        class="message-row"
        :class="msg.role === 'user' ? 'message-row--user' : 'message-row--ai'"
      >
        <div class="avatar" v-if="msg.role === 'ai'">
          <span>{{ icon }}</span>
        </div>
        <div class="bubble" :class="msg.role === 'user' ? 'bubble--user' : 'bubble--ai'">
          <div v-if="msg.role === 'ai'" class="md-content" v-html="renderMarkdown(msg.content)"></div>
          <div v-else class="plain-content">{{ msg.content }}</div>
        </div>
        <div class="avatar" v-if="msg.role === 'user'">
          <span>😊</span>
        </div>
      </div>

      <!-- typing indicator -->
      <div v-if="isLoading" class="message-row message-row--ai">
        <div class="avatar"><span>{{ icon }}</span></div>
        <div class="bubble bubble--ai typing-bubble">
          <div class="typing-dots">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>
    </main>

    <!-- input -->
    <footer class="input-area">
      <div class="input-wrapper">
        <textarea
          ref="inputRef"
          v-model="inputText"
          :placeholder="placeholder"
          rows="1"
          @keydown.enter.exact="handleSend"
          @input="autoResize"
          :disabled="isSending"
        ></textarea>
        <button class="send-btn" @click="handleSend" :disabled="!canSend" :class="{ active: canSend }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9z"/></svg>
        </button>
      </div>
      <p class="input-hint">按 Enter 发送，Shift + Enter 换行</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import MarkdownIt from 'markdown-it'

const props = defineProps({
  title: { type: String, required: true },
  icon: { type: String, default: '💬' },
  apiUrl: { type: String, required: true },
  chatId: { type: String, default: '' },
  welcomeTitle: { type: String, default: '你好！' },
  welcomeDesc: { type: String, default: '有什么可以帮你的？' },
  placeholder: { type: String, default: '输入你的消息...' }
})

const md = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: true,
  typographer: true
})

const messages = ref([])
const inputText = ref('')
const isLoading = ref(false)
const isSending = ref(false)
const messagesContainer = ref(null)
const inputRef = ref(null)
let currentEventSource = null

const canSend = computed(() => inputText.value.trim() && !isSending.value)

const IMAGE_URL_RE = /(^|(?<=\s))(https?:\/\/[^\s<>"']+\.(?:png|jpe?g|gif|webp|svg|bmp|ico)(?:\?[^\s<>"']*)?)(\s|$)/gim

function convertImageUrls(text) {
  return text.replace(IMAGE_URL_RE, (_, before, url, after) => {
    return `${before}![image](${url})${after}`
  })
}

function renderMarkdown(text) {
  if (!text) return ''
  const processed = convertImageUrls(text)
  return md.render(processed)
}

function scrollToBottom() {
  nextTick(() => {
    const el = messagesContainer.value
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }
  })
}

function autoResize() {
  const el = inputRef.value
  if (el) {
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 120) + 'px'
  }
}

function handleSend(e) {
  if (e.shiftKey) return
  e.preventDefault()
  if (!canSend.value) return
  sendMessage()
}

function sendMessage() {
  const text = inputText.value.trim()
  if (!text) return

  messages.value.push({ role: 'user', content: text })
  inputText.value = ''
  nextTick(() => {
    const el = inputRef.value
    if (el) el.style.height = 'auto'
  })
  scrollToBottom()

  isLoading.value = true
  isSending.value = true

  const aiMsgIndex = messages.value.length
  messages.value.push({ role: 'ai', content: '' })

  const params = new URLSearchParams({ message: text })
  if (props.chatId) {
    params.set('chatId', props.chatId)
  }
  const url = `${props.apiUrl}?${params.toString()}`

  if (currentEventSource) {
    currentEventSource.close()
  }

  const eventSource = new EventSource(url)
  currentEventSource = eventSource

  eventSource.onmessage = (event) => {
    isLoading.value = false
    const data = event.data
    if (data) {
      messages.value[aiMsgIndex].content += data
      scrollToBottom()
    }
  }

  eventSource.onerror = () => {
    eventSource.close()
    currentEventSource = null
    isLoading.value = false
    isSending.value = false
    if (!messages.value[aiMsgIndex].content) {
      messages.value[aiMsgIndex].content = '抱歉，连接出现了问题，请稍后重试。'
    }
    scrollToBottom()
  }
}

onMounted(() => {
  inputRef.value?.focus()
})

onUnmounted(() => {
  if (currentEventSource) {
    currentEventSource.close()
  }
})
</script>

<style scoped>
.chat-room {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-height: 100vh;
  background: var(--bg-base);
}

/* ── header ── */
.chat-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  background: var(--gradient-primary);
  color: var(--text-on-pink);
  box-shadow: 0 4px 20px rgba(233, 30, 99, 0.2);
  position: relative;
  z-index: 10;
  flex-shrink: 0;
}

.back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.18);
  color: white;
  transition: background var(--transition-fast);
  flex-shrink: 0;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.header-center {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.header-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.header-title {
  font-size: 1.1rem;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: var(--radius-full);
  font-size: 0.78rem;
  font-weight: 600;
  flex-shrink: 0;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #69f0ae;
  box-shadow: 0 0 6px rgba(105, 240, 174, 0.6);
}

/* ── messages ── */
.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* welcome */
.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 60px 20px;
  flex: 1;
  animation: fadeInUp 0.5s ease both;
}

.welcome-icon {
  font-size: 3.5rem;
  margin-bottom: 16px;
  filter: drop-shadow(0 4px 12px rgba(233, 30, 99, 0.15));
  animation: gentleBounce 2.5s ease-in-out infinite;
}

.welcome-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.welcome-desc {
  font-size: 0.95rem;
  color: var(--text-secondary);
  max-width: 320px;
  line-height: 1.6;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes gentleBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

/* message rows */
.message-row {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  animation: msgIn 0.3s ease both;
}

@keyframes msgIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.message-row--user {
  flex-direction: row;
  justify-content: flex-end;
}

.message-row--ai {
  flex-direction: row;
  justify-content: flex-start;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  flex-shrink: 0;
  background: var(--bg-surface);
  box-shadow: var(--shadow-sm);
  border: 1.5px solid var(--pink-100);
}

/* bubbles */
.bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: var(--radius-lg);
  line-height: 1.6;
  font-size: 0.92rem;
  word-break: break-word;
  position: relative;
}

.bubble--user {
  background: var(--gradient-primary);
  color: var(--text-on-pink);
  border-bottom-right-radius: 6px;
  box-shadow: 0 3px 12px rgba(233, 30, 99, 0.2);
}

.bubble--ai {
  background: var(--bg-surface);
  color: var(--text-primary);
  border-bottom-left-radius: 6px;
  border: 1px solid var(--pink-100);
  box-shadow: var(--shadow-sm);
}

.plain-content {
  white-space: pre-wrap;
}

/* typing indicator */
.typing-bubble {
  padding: 14px 20px;
}

.typing-dots {
  display: flex;
  gap: 5px;
}

.typing-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--pink-300);
  animation: typingPulse 1.4s ease-in-out infinite;
}

.typing-dots span:nth-child(2) { animation-delay: 0.15s; }
.typing-dots span:nth-child(3) { animation-delay: 0.3s; }

@keyframes typingPulse {
  0%, 60%, 100% { transform: scale(0.7); opacity: 0.4; }
  30% { transform: scale(1); opacity: 1; }
}

/* ── input ── */
.input-area {
  padding: 16px 20px;
  background: var(--bg-surface);
  border-top: 1px solid var(--pink-100);
  flex-shrink: 0;
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  background: var(--bg-elevated);
  border: 1.5px solid var(--pink-100);
  border-radius: var(--radius-xl);
  padding: 8px 8px 8px 18px;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}

.input-wrapper:focus-within {
  border-color: var(--pink-400);
  box-shadow: 0 0 0 3px rgba(244, 48, 112, 0.1);
}

.input-wrapper textarea {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  resize: none;
  font-size: 0.92rem;
  line-height: 1.5;
  color: var(--text-primary);
  padding: 6px 0;
  max-height: 120px;
}

.input-wrapper textarea::placeholder {
  color: var(--text-muted);
}

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--pink-100);
  color: var(--pink-300);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.send-btn.active {
  background: var(--gradient-primary);
  color: white;
  box-shadow: 0 3px 12px rgba(233, 30, 99, 0.3);
}

.send-btn.active:hover {
  transform: scale(1.06);
  box-shadow: var(--shadow-glow);
}

.input-hint {
  text-align: center;
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 8px;
}

/* ── responsive ── */
@media (max-width: 640px) {
  .messages-area {
    padding: 16px 12px;
  }
  .bubble {
    max-width: 82%;
  }
  .input-area {
    padding: 12px;
  }
}
</style>
