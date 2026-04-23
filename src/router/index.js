import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/love-chat',
    name: 'LoveChat',
    component: () => import('../views/LoveChatView.vue')
  },
  {
    path: '/manus-chat',
    name: 'ManusChat',
    component: () => import('../views/ManusChatView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
