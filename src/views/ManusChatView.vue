<template>
  <ChatRoom
    title="AI 超级智能体"
    icon="🤖"
    :apiUrl="apiUrl"
    welcomeTitle="你好，我是超级智能体 🤖"
    welcomeDesc="我可以调用各种工具帮你完成复杂任务：搜索信息、数据分析、文件处理等，试试问我吧！"
    placeholder="描述你需要完成的任务..."
  />
</template>

<script setup>
import ChatRoom from '../components/ChatRoom.vue'
import { API_BASE_URL } from '../config.js'

const apiUrl = `${API_BASE_URL}/ai/manus/chat`
</script>
