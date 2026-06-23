<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">早上好，李明 👋</h1>
        <p class="text-gray-500 mt-1">今天有 {{ doingProjects.length }} 个项目在进行中</p>
      </div>
      <el-button type="primary" @click="$router.push('/kanban')">
        <el-icon class="mr-1"><Plus /></el-icon>新建项目
      </el-button>
    </div>

    <el-row :gutter="20" class="mb-6">
      <el-col :span="6">
        <div class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-400 text-sm">本月收入</p>
              <p class="text-3xl font-bold text-green-500 mt-1">¥{{ totalIncome.toLocaleString() }}</p>
              <p class="text-green-400 text-xs mt-2">↑ 12% 较上月</p>
            </div>
            <div class="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
              <el-icon class="text-2xl text-green-500"><Wallet /></el-icon>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-400 text-sm">进行中项目</p>
              <p class="text-3xl font-bold text-blue-500 mt-1">{{ doingProjects.length }}</p>
              <p class="text-gray-400 text-xs mt-2">共 {{ projects.length }} 个项目</p>
            </div>
            <div class="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
              <el-icon class="text-2xl text-blue-500"><FolderOpened /></el-icon>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-400 text-sm">AI已用次数</p>
              <p class="text-3xl font-bold text-purple-500 mt-1">186</p>
              <p class="text-gray-400 text-xs mt-2">剩余 814 次 (Pro套餐)</p>
            </div>
            <div class="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center">
              <el-icon class="text-2xl text-purple-500"><MagicStick /></el-icon>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-400 text-sm">客户总数</p>
              <p class="text-3xl font-bold text-orange-500 mt-1">12</p>
              <p class="text-orange-400 text-xs mt-2">本月新增 2 位</p>
            </div>
            <div class="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center">
              <el-icon class="text-2xl text-orange-500"><User /></el-icon>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="16">
        <el-card shadow="never" class="mb-5">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold">进行中的项目</span>
              <el-button text type="primary" @click="$router.push('/kanban')">查看全部</el-button>
            </div>
          </template>
          <div v-for="p in doingProjects" :key="p.id" class="flex items-center justify-between py-3 border-b last:border-0">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500 font-bold">
                {{ p.title.charAt(0) }}
              </div>
              <div>
                <p class="font-medium text-gray-800">{{ p.title }}</p>
                <p class="text-xs text-gray-400">{{ p.client }}</p>
              </div>
            </div>
            <div class="flex items-center gap-4">
              <el-tag v-for="tag in p.tags" :key="tag" size="small" type="info">{{ tag }}</el-tag>
              <span class="text-sm text-gray-500">截止 {{ p.deadline }}</span>
              <span class="text-sm font-semibold text-green-500">¥{{ p.budget.toLocaleString() }}</span>
            </div>
          </div>
        </el-card>

        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">近7日收入趋势</span>
          </template>
          <div ref="incomeChartRef" class="h-64" />
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="never" class="mb-5">
          <template #header>
            <span class="font-semibold">待办事项</span>
          </template>
          <div v-for="(item, i) in todos" :key="i" class="flex items-center gap-3 py-2.5 border-b last:border-0">
            <el-checkbox v-model="item.done" />
            <span :class="item.done ? 'line-through text-gray-400' : 'text-gray-700'">{{ item.text }}</span>
            <el-tag :type="item.urgent ? 'danger' : 'info'" size="small" class="ml-auto">
              {{ item.urgent ? '紧急' : '普通' }}
            </el-tag>
          </div>
        </el-card>

        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">AI使用量</span>
          </template>
          <div ref="aiChartRef" class="h-48" />
          <div class="mt-3 text-center">
            <el-progress :percentage="18.6" :stroke-width="10" color="#8b5cf6" />
            <p class="text-xs text-gray-400 mt-1">本月已用 186 / 1000 次</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useProjectStore } from '@/stores/project'
import { useFinanceStore } from '@/stores/finance'
import * as echarts from 'echarts'

const projectStore = useProjectStore()
const financeStore = useFinanceStore()

const projects = computed(() => projectStore.projects)
const doingProjects = computed(() => projectStore.doingProjects)
const totalIncome = computed(() => financeStore.totalIncome)

const incomeChartRef = ref<HTMLElement>()
const aiChartRef = ref<HTMLElement>()

const todos = ref([
  { text: '完成企业官网首页重构', done: false, urgent: true },
  { text: '与张伟确认API文档需求', done: false, urgent: false },
  { text: '提交数据大屏第二版', done: false, urgent: true },
  { text: '回复李娜关于小程序报价', done: true, urgent: false },
  { text: '更新个人作品集', done: false, urgent: false }
])

onMounted(() => {
  projectStore.fetchProjects()
  financeStore.fetchTransactions()
  if (incomeChartRef.value) {
    const chart = echarts.init(incomeChartRef.value)
    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['6/9', '6/10', '6/11', '6/12', '6/13', '6/14', '6/15'], axisLine: { lineStyle: { color: '#e5e7eb' } }, axisLabel: { color: '#9ca3af' } },
      yAxis: { type: 'value', axisLine: { show: false }, splitLine: { lineStyle: { color: '#f3f4f6' } }, axisLabel: { color: '#9ca3af', formatter: '¥{value}' } },
      series: [{
        data: [0, 5000, 0, 8000, 0, 15000, 0],
        type: 'bar',
        barWidth: '40%',
        itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#60a5fa' }, { offset: 1, color: '#3b82f6' }]), borderRadius: [6, 6, 0, 0] }
      }]
    })
  }

  if (aiChartRef.value) {
    const chart = echarts.init(aiChartRef.value)
    chart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['50%', '75%'],
        label: { show: false },
        data: [
          { value: 68, name: '文案写手', itemStyle: { color: '#8b5cf6' } },
          { value: 52, name: '代码助手', itemStyle: { color: '#3b82f6' } },
          { value: 38, name: '翻译官', itemStyle: { color: '#10b981' } },
          { value: 28, name: '会议秘书', itemStyle: { color: '#f59e0b' } }
        ]
      }]
    })
  }
})
</script>
