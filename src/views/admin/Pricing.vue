<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-6">
      <h1 class="page-title mb-0">付费套餐管理</h1>
      <el-button type="primary" @click="showEditDialog = true">
        <el-icon class="mr-1"><Plus /></el-icon>新建套餐
      </el-button>
    </div>

    <el-row :gutter="20">
      <el-col :span="8" v-for="plan in plans" :key="plan.id">
        <div class="bg-white rounded-2xl p-6 shadow-sm border-2 transition-all relative"
          :class="plan.isPopular ? 'border-blue-500 shadow-blue-100 shadow-lg' : 'border-transparent hover:border-gray-200'">
          <el-tag v-if="plan.isPopular" type="primary" class="absolute top-4 right-4" effect="dark" size="small">最受欢迎</el-tag>
          <div class="text-center mb-6">
            <h3 class="text-xl font-bold" :class="plan.isPopular ? 'text-blue-600' : 'text-gray-800'">{{ plan.name }}</h3>
            <div class="mt-4">
              <span class="text-4xl font-bold">¥{{ plan.price }}</span>
              <span class="text-gray-400">/{{ plan.period === 'month' ? '月' : '年' }}</span>
            </div>
          </div>
          <div class="border-t pt-4 mb-6">
            <p class="text-sm text-gray-500 mb-1">AI调用额度: <span class="font-semibold text-gray-800">{{ plan.aiQuota }}次/月</span></p>
          </div>
          <ul class="space-y-3 mb-6">
            <li v-for="(feat, i) in plan.features" :key="i" class="flex items-center gap-2 text-sm text-gray-600">
              <el-icon class="text-green-500"><CircleCheck /></el-icon>
              {{ feat }}
            </li>
          </ul>
          <div class="flex gap-2">
            <el-button class="flex-1" @click="editPlan(plan)">编辑</el-button>
            <el-button type="danger" text @click="deletePlan(plan.id)">删除</el-button>
          </div>
          <div class="text-center mt-3 text-xs text-gray-400">
            当前订阅用户: {{ plan.userCount }} 人
          </div>
        </div>
      </el-col>
    </el-row>

    <el-card shadow="never" class="mt-6">
      <template #header>
        <span class="font-semibold">订阅数据概览</span>
      </template>
      <div ref="chartRef" class="h-64" />
    </el-card>

    <el-dialog v-model="showEditDialog" :title="editingPlan ? '编辑套餐' : '新建套餐'" width="500px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="套餐名称">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="价格(元)">
          <el-input-number v-model="formData.price" :min="0" :step="10" />
        </el-form-item>
        <el-form-item label="计费周期">
          <el-radio-group v-model="formData.period">
            <el-radio value="month">月付</el-radio>
            <el-radio value="year">年付</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="AI调用额度">
          <el-input-number v-model="formData.aiQuota" :min="0" :step="100" />
        </el-form-item>
        <el-form-item label="功能特性">
          <el-input v-model="formData.featuresStr" type="textarea" :rows="4" placeholder="每行一个特性" />
        </el-form-item>
        <el-form-item label="推荐标记">
          <el-switch v-model="formData.isPopular" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="showEditDialog = false">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
// NOTE: 后端暂无套餐管理接口，以下均为 mock 数据
import { ref, reactive, onMounted } from 'vue'
import * as echarts from 'echarts'

interface PlanItem {
  id: string; name: string; price: number; period: 'month' | 'year'; features: string[]; aiQuota: number; isPopular: boolean; userCount: number
}

const showEditDialog = ref(false)
const editingPlan = ref<PlanItem | null>(null)
const chartRef = ref<HTMLElement>()

const plans = reactive<PlanItem[]>([
  { id: '1', name: '免费版', price: 0, period: 'month', features: ['每月100次AI调用', '基础文案写手', '最多3个项目', '社区支持'], aiQuota: 100, isPopular: false, userCount: 8934 },
  { id: '2', name: 'Pro版', price: 99, period: 'month', features: ['每月1000次AI调用', '全部AI角色', '无限项目', '优先客服', '数据导出', 'API访问'], aiQuota: 1000, isPopular: true, userCount: 3213 },
  { id: '3', name: '企业版', price: 399, period: 'month', features: ['每月10000次AI调用', '自定义AI角色', '团队协作', '专属客服', 'SLA保障', '私有化部署', '数据安全审计'], aiQuota: 10000, isPopular: false, userCount: 700 }
])

const formData = reactive({ name: '', price: 0, period: 'month' as 'month' | 'year', aiQuota: 0, featuresStr: '', isPopular: false })

function editPlan(plan: PlanItem) {
  editingPlan.value = plan
  Object.assign(formData, { ...plan, featuresStr: plan.features.join('\n') })
  showEditDialog.value = true
}

function deletePlan(id: string) {
  const idx = plans.findIndex(p => p.id === id)
  if (idx > -1) plans.splice(idx, 1)
}

onMounted(() => {
  if (chartRef.value) {
    const chart = echarts.init(chartRef.value)
    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['免费版', 'Pro版', '企业版'], top: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f3f4f6' } } },
      series: [
        { name: '免费版', type: 'bar', stack: 'total', data: [6200, 6800, 7100, 7800, 8400, 8934], itemStyle: { color: '#94a3b8' } },
        { name: 'Pro版', type: 'bar', stack: 'total', data: [1800, 2100, 2400, 2700, 3000, 3213], itemStyle: { color: '#f59e0b' } },
        { name: '企业版', type: 'bar', stack: 'total', data: [300, 380, 420, 520, 600, 700], itemStyle: { color: '#8b5cf6', borderRadius: [4, 4, 0, 0] } }
      ]
    })
  }
})
</script>
