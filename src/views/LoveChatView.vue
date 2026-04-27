<template>
  <ChatRoom
    title="AI 恋爱大师"
    icon="💕"
    :apiUrl="apiUrl"
    :chatId="chatId"
    welcomeTitle="你好，我是恋爱大师 💕"
    welcomeDesc="无论是暗恋、表白、约会还是感情困惑，都可以跟我聊聊，我会给你最贴心的建议~"
    placeholder="说说你的感情困惑..."
  />
</template>

<script setup>
import { ref } from 'vue'
import ChatRoom from '../components/ChatRoom.vue'
import { API_BASE_URL } from '../config.js'

const apiUrl = `${API_BASE_URL}/ai/love_app/chat/sse`

function generateChatId() {
  return 'love_' + Date.now() + '_' + Math.random().toString(36).substring(2, 10)
}

const chatId = ref(generateChatId())
</script>
