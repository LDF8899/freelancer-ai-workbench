<template>
  <div class="page-container">
    <h1 class="page-title">AI使用量统计</h1>

    <el-row :gutter="20" class="mb-6">
      <el-col :span="6">
        <div class="stat-card text-center">
          <p class="text-gray-400 text-sm">今日调用</p>
          <p class="text-3xl font-bold text-blue-500 mt-1">18,432</p>
          <p class="text-green-500 text-xs mt-2">↑ 8.2% 较昨日</p>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card text-center">
          <p class="text-gray-400 text-sm">本月调用</p>
          <p class="text-3xl font-bold text-purple-500 mt-1">486,210</p>
          <p class="text-green-500 text-xs mt-2">↑ 15.6% 较上月</p>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card text-center">
          <p class="text-gray-400 text-sm">Token消耗</p>
          <p class="text-3xl font-bold text-orange-500 mt-1">12.6M</p>
          <p class="text-gray-400 text-xs mt-2">本月累计</p>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card text-center">
          <p class="text-gray-400 text-sm">平均响应</p>
          <p class="text-3xl font-bold text-green-500 mt-1">1.2s</p>
          <p class="text-green-500 text-xs mt-2">↓ 0.3s 较上周</p>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mb-6">
      <el-col :span="16">
        <el-card shadow="never">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold">每日调用量趋势</span>
              <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" size="small" />
            </div>
          </template>
          <div ref="dailyChartRef" class="h-72" />
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">角色使用占比</span>
          </template>
          <div ref="rolePieRef" class="h-72" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">Top 10 活跃用户</span>
          </template>
          <el-table :data="topUsers" stripe size="small">
            <el-table-column type="index" label="#" width="50" />
            <el-table-column prop="name" label="用户" width="100" />
            <el-table-column prop="plan" label="套餐" width="80">
              <template #default="{ row }">
                <el-tag :type="row.plan === '企业版' ? 'danger' : row.plan === 'Pro' ? 'warning' : 'info'" size="small">{{ row.plan }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="calls" label="调用次数" />
            <el-table-column prop="tokens" label="Token数" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">小时级调用热力</span>
          </template>
          <div ref="heatmapRef" class="h-72" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
// NOTE: 后端暂无 AI 使用量统计接口，以下均为 mock 数据
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'

const dateRange = ref<[Date, Date] | null>(null)
const dailyChartRef = ref<HTMLElement>()
const rolePieRef = ref<HTMLElement>()
const heatmapRef = ref<HTMLElement>()

const topUsers = [
  { name: '林雨晴', plan: '企业版', calls: 2840, tokens: '1.2M' },
  { name: '陈思远', plan: 'Pro', calls: 1560, tokens: '680K' },
  { name: '吴建国', plan: 'Pro', calls: 1230, tokens: '520K' },
  { name: '周小梅', plan: '免费版', calls: 890, tokens: '340K' },
  { name: '黄志强', plan: '免费版', calls: 760, tokens: '290K' },
  { name: '张三丰', plan: 'Pro', calls: 650, tokens: '260K' },
  { name: '李小龙', plan: '企业版', calls: 580, tokens: '240K' },
  { name: '王大锤', plan: '免费版', calls: 420, tokens: '180K' },
  { name: '赵小云', plan: 'Pro', calls: 380, tokens: '150K' },
  { name: '孙大圣', plan: '免费版', calls: 310, tokens: '120K' }
]

onMounted(() => {
  if (dailyChartRef.value) {
    const chart = echarts.init(dailyChartRef.value)
    const days = Array.from({ length: 30 }, (_, i) => `6/${i + 1}`)
    const data = days.map(() => Math.floor(Math.random() * 10000 + 12000))
    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: days, axisLabel: { interval: 4 } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f3f4f6' } } },
      series: [{
        type: 'line',
        data,
        smooth: true,
        itemStyle: { color: '#3b82f6' },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(59,130,246,0.2)' }, { offset: 1, color: 'rgba(59,130,246,0)' }]) }
      }]
    })
  }

  if (rolePieRef.value) {
    const chart = echarts.init(rolePieRef.value)
    chart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        label: { formatter: '{b}\n{d}%' },
        data: [
          { value: 35, name: '文案写手', itemStyle: { color: '#8b5cf6' } },
          { value: 28, name: '代码助手', itemStyle: { color: '#3b82f6' } },
          { value: 20, name: '翻译官', itemStyle: { color: '#10b981' } },
          { value: 17, name: '会议秘书', itemStyle: { color: '#f59e0b' } }
        ]
      }]
    })
  }

  if (heatmapRef.value) {
    const chart = echarts.init(heatmapRef.value)
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    const heatData: [number, number, number][] = []
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) {
        const val = h >= 9 && h <= 18 && d < 5 ? Math.floor(Math.random() * 800 + 200) : Math.floor(Math.random() * 100)
        heatData.push([h, d, val])
      }
    }
    chart.setOption({
      tooltip: { formatter: (p: any) => `${days[p.value[1]]} ${hours[p.value[0]]}<br/>调用量: ${p.value[2]}` },
      grid: { left: '10%', right: '10%', bottom: '15%', top: '5%' },
      xAxis: { type: 'category', data: hours, splitArea: { show: true }, axisLabel: { interval: 2 } },
      yAxis: { type: 'category', data: days, splitArea: { show: true } },
      visualMap: { min: 0, max: 1000, calculable: true, orient: 'horizontal', left: 'center', bottom: '0%', inRange: { color: ['#f0f9ff', '#3b82f6', '#1e40af'] } },
      series: [{ type: 'heatmap', data: heatData, label: { show: false }, emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.5)' } } }]
    })
  }
})
</script>
