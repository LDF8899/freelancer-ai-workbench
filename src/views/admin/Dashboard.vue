<template>
  <div class="page-container">
    <h1 class="page-title">平台运营大盘</h1>

    <el-row :gutter="20" class="mb-6">
      <el-col :span="4" v-for="(stat, i) in topStats" :key="i">
        <div class="stat-card text-center">
          <div class="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center" :style="{ background: stat.bgColor }">
            <el-icon class="text-xl" :style="{ color: stat.color }"><component :is="stat.icon" /></el-icon>
          </div>
          <p class="text-gray-400 text-xs">{{ stat.label }}</p>
          <p class="text-2xl font-bold mt-1" :style="{ color: stat.color }">{{ stat.value }}</p>
          <p class="text-xs mt-1" :class="stat.trend > 0 ? 'text-green-500' : 'text-red-500'">
            {{ stat.trend > 0 ? '↑' : '↓' }} {{ Math.abs(stat.trend) }}% 较昨日
          </p>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mb-6">
      <el-col :span="16">
        <el-card shadow="never">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold">用户增长趋势</span>
              <el-radio-group v-model="growthPeriod" size="small">
                <el-radio-button label="week">近7天</el-radio-button>
                <el-radio-button label="month">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="growthChartRef" class="h-72" />
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">用户分布</span>
          </template>
          <div ref="pieChartRef" class="h-72" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">最近注册用户</span>
          </template>
          <div v-for="user in recentUsers" :key="user.id" class="flex items-center justify-between py-3 border-b last:border-0">
            <div class="flex items-center gap-3">
              <el-avatar :size="36" class="bg-blue-500">{{ user.name.charAt(0) }}</el-avatar>
              <div>
                <p class="font-medium text-sm">{{ user.name }}</p>
                <p class="text-xs text-gray-400">{{ user.email }}</p>
              </div>
            </div>
            <div class="text-right">
              <el-tag :type="user.plan === 'pro' ? 'warning' : 'info'" size="small">{{ user.planLabel }}</el-tag>
              <p class="text-xs text-gray-400 mt-1">{{ user.date }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">实时AI调用</span>
          </template>
          <div ref="realtimeChartRef" class="h-64" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import * as echarts from 'echarts'
import { post } from '@/utils/http'

const growthPeriod = ref('week')
const growthChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()
const realtimeChartRef = ref<HTMLElement>()

const topStats = reactive([
  { label: '总用户数', value: '0', icon: 'User', color: '#3b82f6', bgColor: '#eff6ff', trend: 5.2 },
  { label: '日活用户', value: '-', icon: 'UserFilled', color: '#10b981', bgColor: '#ecfdf5', trend: 8.1 },
  { label: '总项目数', value: '0', icon: 'FolderOpened', color: '#8b5cf6', bgColor: '#f5f3ff', trend: 3.4 },
  { label: '总营收(万)', value: '¥0', icon: 'Wallet', color: '#f59e0b', bgColor: '#fffbeb', trend: 12.6 },
  { label: '今日AI调用', value: '-', icon: 'MagicStick', color: '#ec4899', bgColor: '#fdf2f8', trend: -2.1 },
  { label: '今日新用户', value: '-', icon: 'Plus', color: '#06b6d4', bgColor: '#ecfeff', trend: 15.3 }
])

const recentUsers = ref<any[]>([])

async function loadDashboardData() {
  try {
    const [projRes, clientRes, financeRes] = await Promise.all([
      post<any>('/freelance/project/page', {}),
      post<any>('/freelance/client/page', {}),
      post<any>('/freelance/finance/page', {})
    ])

    const projects = projRes?.list || []
    const clients = clientRes?.list || []
    const finances = financeRes?.list || []

    topStats[0].value = (clientRes?.pagination?.total ?? clients.length).toLocaleString()
    topStats[2].value = (projRes?.pagination?.total ?? projects.length).toLocaleString()

    const totalRevenue = finances.reduce((sum: number, item: any) => sum + (item.amount || 0), 0)
    topStats[3].value = `¥${(totalRevenue / 10000).toFixed(1)}`

    recentUsers.value = clients.slice(0, 5).map((c: any) => ({
      id: c.id,
      name: c.name || c.username || '未知',
      email: c.email || '',
      plan: c.plan || 'free',
      planLabel: c.plan === 'pro' ? 'Pro' : c.plan === 'enterprise' ? '企业版' : '免费版',
      date: c.createdAt || ''
    }))
  } catch (e) {
    console.error('加载仪表盘数据失败:', e)
  }
}

onMounted(() => {
  loadDashboardData()
  if (growthChartRef.value) {
    const chart = echarts.init(growthChartRef.value)
    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['新增用户', '活跃用户'], top: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['6/9', '6/10', '6/11', '6/12', '6/13', '6/14', '6/15'] },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f3f4f6' } } },
      series: [
        { name: '新增用户', type: 'bar', data: [120, 132, 101, 134, 190, 230, 156], itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] } },
        { name: '活跃用户', type: 'line', data: [2200, 2800, 3100, 2900, 3300, 3100, 3265], smooth: true, itemStyle: { color: '#10b981' }, areaStyle: { color: 'rgba(16,185,129,0.08)' } }
      ]
    })
  }

  if (pieChartRef.value) {
    const chart = echarts.init(pieChartRef.value)
    chart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        label: { formatter: '{b}\n{d}%' },
        data: [
          { value: 8934, name: '免费版', itemStyle: { color: '#94a3b8' } },
          { value: 3213, name: 'Pro版', itemStyle: { color: '#f59e0b' } },
          { value: 700, name: '企业版', itemStyle: { color: '#8b5cf6' } }
        ]
      }]
    })
  }

  if (realtimeChartRef.value) {
    const chart = echarts.init(realtimeChartRef.value)
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: hours, axisLabel: { interval: 3 } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f3f4f6' } } },
      series: [{
        type: 'line',
        data: [320, 180, 90, 45, 30, 60, 280, 890, 1560, 2100, 2400, 2200, 1800, 2100, 2300, 2500, 2100, 1800, 1200, 900, 750, 600, 480, 400],
        smooth: true,
        itemStyle: { color: '#ec4899' },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(236,72,153,0.3)' }, { offset: 1, color: 'rgba(236,72,153,0)' }]) }
      }]
    })
  }
})
</script>
