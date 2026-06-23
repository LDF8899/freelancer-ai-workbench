<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-6">
      <h1 class="page-title mb-0">收支管理</h1>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon class="mr-1"><Plus /></el-icon>记一笔
      </el-button>
    </div>

    <el-row :gutter="20" class="mb-6">
      <el-col :span="8">
        <div class="stat-card border-l-4 border-green-500">
          <p class="text-gray-400 text-sm">总收入</p>
          <p class="text-3xl font-bold text-green-500 mt-1">¥{{ totalIncome.toLocaleString() }}</p>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="stat-card border-l-4 border-red-500">
          <p class="text-gray-400 text-sm">总支出</p>
          <p class="text-3xl font-bold text-red-500 mt-1">¥{{ totalExpense.toLocaleString() }}</p>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="stat-card border-l-4 border-blue-500">
          <p class="text-gray-400 text-sm">净收入</p>
          <p class="text-3xl font-bold text-blue-500 mt-1">¥{{ balance.toLocaleString() }}</p>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mb-6">
      <el-col :span="14">
        <el-card shadow="never">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold">月度收支趋势</span>
              <el-radio-group v-model="chartType" size="small">
                <el-radio-button label="bar">柱状图</el-radio-button>
                <el-radio-button label="line">折线图</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="h-72" />
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">支出分类</span>
          </template>
          <div ref="pieChartRef" class="h-72" />
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-semibold">交易记录</span>
          <div class="flex gap-2">
            <el-select v-model="filterType" placeholder="类型" clearable size="small" style="width: 100px">
              <el-option label="收入" value="income" />
              <el-option label="支出" value="expense" />
            </el-select>
            <el-select v-model="filterCategory" placeholder="分类" clearable size="small" style="width: 120px">
              <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
            </el-select>
          </div>
        </div>
      </template>
      <el-table :data="filteredTransactions" stripe style="width: 100%">
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="row.type === 'income' ? 'success' : 'danger'" size="small">
              {{ row.type === 'income' ? '收入' : '支出' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="amount" label="金额" width="140" align="right">
          <template #default="{ row }">
            <span :class="row.type === 'income' ? 'text-green-500 font-semibold' : 'text-red-500 font-semibold'">
              {{ row.type === 'income' ? '+' : '-' }}¥{{ row.amount.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="showAddDialog" title="记账" width="450px">
      <el-form :model="newTx" label-width="80px">
        <el-form-item label="类型">
          <el-radio-group v-model="newTx.type">
            <el-radio value="income">收入</el-radio>
            <el-radio value="expense">支出</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="金额">
          <el-input-number v-model="newTx.amount" :min="0" :step="100" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="newTx.category" placeholder="选择分类">
            <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="newTx.description" placeholder="输入描述" />
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker v-model="newTx.date" type="date" value-format="YYYY-MM-DD" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="addNewTx">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive, watch } from 'vue'
import { useFinanceStore } from '@/stores/finance'
import * as echarts from 'echarts'

const financeStore = useFinanceStore()
const totalIncome = computed(() => financeStore.totalIncome)
const totalExpense = computed(() => financeStore.totalExpense)
const balance = computed(() => financeStore.balance)

const chartType = ref('bar')
const filterType = ref('')
const filterCategory = ref('')
const showAddDialog = ref(false)
const trendChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()

const categories = ['项目收入', '工具订阅', '云服务', 'AI服务', '办公', '其他']

const newTx = reactive({
  type: 'income' as 'income' | 'expense',
  amount: 0,
  category: '',
  description: '',
  date: ''
})

const filteredTransactions = computed(() => {
  return financeStore.transactions.filter(t => {
    if (filterType.value && t.type !== filterType.value) return false
    if (filterCategory.value && t.category !== filterCategory.value) return false
    return true
  })
})

function addNewTx() {
  if (!newTx.amount || !newTx.category) return
  financeStore.addTransaction({
    id: Date.now().toString(),
    ...newTx,
    date: newTx.date || new Date().toISOString().split('T')[0]
  })
  showAddDialog.value = false
  Object.assign(newTx, { type: 'income', amount: 0, category: '', description: '', date: '' })
}

function renderCharts() {
  if (trendChartRef.value) {
    const chart = echarts.init(trendChartRef.value)
    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['收入', '支出'], top: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'], axisLine: { lineStyle: { color: '#e5e7eb' } } },
      yAxis: { type: 'value', axisLabel: { formatter: '¥{value}' }, splitLine: { lineStyle: { color: '#f3f4f6' } } },
      series: [
        { name: '收入', type: chartType.value, data: [12000, 19000, 35000, 52000, 47000, 28000], smooth: true, itemStyle: { color: '#10b981' }, areaStyle: chartType.value === 'line' ? { color: 'rgba(16,185,129,0.1)' } : undefined },
        { name: '支出', type: chartType.value, data: [1500, 1800, 2200, 1900, 1766, 1766], smooth: true, itemStyle: { color: '#ef4444' }, areaStyle: chartType.value === 'line' ? { color: 'rgba(239,68,68,0.1)' } : undefined }
      ]
    })
  }

  if (pieChartRef.value) {
    const chart = echarts.init(pieChartRef.value)
    chart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        label: { formatter: '{b}\n¥{c}' },
        data: [
          { value: 299, name: '工具订阅', itemStyle: { color: '#8b5cf6' } },
          { value: 68, name: '云服务', itemStyle: { color: '#3b82f6' } },
          { value: 199, name: 'AI服务', itemStyle: { color: '#f59e0b' } },
          { value: 1200, name: '办公', itemStyle: { color: '#ef4444' } }
        ]
      }]
    })
  }
}

onMounted(() => {
  financeStore.fetchTransactions()
  renderCharts()
})
watch(chartType, renderCharts)
</script>
