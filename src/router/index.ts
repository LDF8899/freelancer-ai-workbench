import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const userRoutes: RouteRecordRaw[] = [
  { path: '', name: 'Home', component: () => import('@/views/user/Home.vue'), meta: { title: '今日概览' } },
  { path: 'ai-assist', name: 'AIAssist', component: () => import('@/views/user/AIAssist.vue'), meta: { title: 'AI助手' } },
  { path: 'kanban', name: 'Kanban', component: () => import('@/views/user/Kanban.vue'), meta: { title: '项目看板' } },
  { path: 'finance', name: 'Finance', component: () => import('@/views/user/Finance.vue'), meta: { title: '收支管理' } },
  { path: 'crm', name: 'CRM', component: () => import('@/views/user/CRM.vue'), meta: { title: '客户管理' } },
  { path: 'meeting', name: 'MeetingMinutes', component: () => import('@/views/user/MeetingMinutes.vue'), meta: { title: '会议纪要' } }
]

const adminRoutes: RouteRecordRaw[] = [
  { path: '', name: 'AdminDashboard', component: () => import('@/views/admin/Dashboard.vue'), meta: { title: '平台大盘' } },
  { path: 'ai-usage', name: 'AIUsage', component: () => import('@/views/admin/AIUsage.vue'), meta: { title: 'AI用量统计' } },
  { path: 'pricing', name: 'Pricing', component: () => import('@/views/admin/Pricing.vue'), meta: { title: '套餐管理' } },
  { path: 'feedback', name: 'Feedback', component: () => import('@/views/admin/Feedback.vue'), meta: { title: '用户反馈' } },
  { path: 'ai-roles', name: 'AIRoles', component: () => import('@/views/admin/AIRoles.vue'), meta: { title: 'AI角色管理' } }
]

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/user/Login.vue'),
    meta: { public: true, title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/views/user/Layout.vue'),
    children: userRoutes
  },
  {
    path: '/admin',
    component: () => import('@/views/admin/Layout.vue'),
    children: adminRoutes
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '摆渡AI'} - 摆渡AI工作台`

  const token = localStorage.getItem('token')
  if (!token && to.meta.public !== true) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
