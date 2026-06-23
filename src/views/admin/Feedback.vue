<template>
  <div class="page-container">
    <h1 class="page-title">用户反馈</h1>

    <el-row :gutter="20" class="mb-6">
      <el-col :span="6">
        <div class="stat-card text-center">
          <p class="text-gray-400 text-sm">待处理</p>
          <p class="text-3xl font-bold text-orange-500 mt-1">{{ pendingCount }}</p>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card text-center">
          <p class="text-gray-400 text-sm">处理中</p>
          <p class="text-3xl font-bold text-blue-500 mt-1">{{ processingCount }}</p>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card text-center">
          <p class="text-gray-400 text-sm">已解决</p>
          <p class="text-3xl font-bold text-green-500 mt-1">{{ resolvedCount }}</p>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card text-center">
          <p class="text-gray-400 text-sm">满意度</p>
          <p class="text-3xl font-bold text-purple-500 mt-1">92%</p>
        </div>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-semibold">反馈列表</span>
          <div class="flex gap-2">
            <el-select v-model="filterStatus" placeholder="状态" clearable size="small" style="width: 120px">
              <el-option label="待处理" value="pending" />
              <el-option label="处理中" value="processing" />
              <el-option label="已解决" value="resolved" />
            </el-select>
            <el-select v-model="filterType" placeholder="类型" clearable size="small" style="width: 120px">
              <el-option label="Bug" value="bug" />
              <el-option label="功能建议" value="feature" />
              <el-option label="其他" value="other" />
            </el-select>
          </div>
        </div>
      </template>
      <el-table :data="filteredFeedback" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="userName" label="用户" width="100" />
        <el-table-column prop="type" label="类型" width="90">
          <template #default="{ row }">
            <el-tag :type="row.type === 'bug' ? 'danger' : row.type === 'feature' ? 'primary' : 'info'" size="small">
              {{ row.type === 'bug' ? 'Bug' : row.type === 'feature' ? '功能建议' : '其他' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'resolved' ? 'success' : row.status === 'processing' ? 'warning' : 'info'" size="small" effect="dark">
              {{ row.status === 'pending' ? '待处理' : row.status === 'processing' ? '处理中' : '已解决' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="提交时间" width="110" />
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="openReply(row)">回复</el-button>
            <el-button text type="success" size="small" v-if="row.status !== 'resolved'" @click="row.status = 'resolved'">标记解决</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="showReplyDialog" title="回复反馈" width="500px">
      <div class="mb-4 bg-gray-50 rounded-lg p-4">
        <div class="flex items-center gap-2 mb-2">
          <el-avatar :size="28" class="bg-blue-500">{{ currentFeedback?.userName?.charAt(0) }}</el-avatar>
          <span class="font-medium">{{ currentFeedback?.userName }}</span>
          <el-tag :type="currentFeedback?.type === 'bug' ? 'danger' : 'primary'" size="small">
            {{ currentFeedback?.type === 'bug' ? 'Bug' : '功能建议' }}
          </el-tag>
        </div>
        <p class="text-sm text-gray-600">{{ currentFeedback?.content }}</p>
      </div>
      <el-input v-model="replyText" type="textarea" :rows="4" placeholder="输入回复内容..." />
      <template #footer>
        <el-button @click="showReplyDialog = false">取消</el-button>
        <el-button type="primary" @click="submitReply">发送回复</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
// NOTE: 后端暂无反馈管理接口，以下均为 mock 数据
import { ref, computed, reactive } from 'vue'
import type { Feedback } from '@/types'

const filterStatus = ref('')
const filterType = ref('')
const showReplyDialog = ref(false)
const currentFeedback = ref<Feedback | null>(null)
const replyText = ref('')

const feedbacks = reactive<Feedback[]>([
  { id: '001', userId: 'u1', userName: '陈思远', type: 'bug', content: 'AI助手在生成长文本时偶尔会中断，需要手动重新发送', status: 'pending', reply: '', createdAt: '2026-06-15' },
  { id: '002', userId: 'u2', userName: '周小梅', type: 'feature', content: '希望项目看板能支持自定义列，比如增加"待验收"状态', status: 'processing', reply: '', createdAt: '2026-06-14' },
  { id: '003', userId: 'u3', userName: '吴建国', type: 'bug', content: '移动端看板拖拽功能无法使用，iOS Safari浏览器', status: 'pending', reply: '', createdAt: '2026-06-14' },
  { id: '004', userId: 'u4', userName: '林雨晴', type: 'feature', content: '建议增加AI角色的对话历史保存功能，方便回看', status: 'resolved', reply: '已加入v1.2迭代计划', createdAt: '2026-06-13' },
  { id: '005', userId: 'u5', userName: '黄志强', type: 'other', content: '请问是否支持多人协作编辑同一个项目？', status: 'resolved', reply: 'Pro版支持基础协作，企业版支持完整团队协作功能', createdAt: '2026-06-12' },
  { id: '006', userId: 'u6', userName: '张三丰', type: 'feature', content: '希望能导出AI会议纪要为Word格式', status: 'pending', reply: '', createdAt: '2026-06-11' },
  { id: '007', userId: 'u7', userName: '李小龙', type: 'bug', content: '财务页面的图表在数据为空时显示异常', status: 'processing', reply: '', createdAt: '2026-06-10' }
])

const pendingCount = computed(() => feedbacks.filter(f => f.status === 'pending').length)
const processingCount = computed(() => feedbacks.filter(f => f.status === 'processing').length)
const resolvedCount = computed(() => feedbacks.filter(f => f.status === 'resolved').length)

const filteredFeedback = computed(() => {
  return feedbacks.filter(f => {
    if (filterStatus.value && f.status !== filterStatus.value) return false
    if (filterType.value && f.type !== filterType.value) return false
    return true
  })
})

function openReply(fb: Feedback) {
  currentFeedback.value = fb
  replyText.value = fb.reply || ''
  showReplyDialog.value = true
}

function submitReply() {
  if (currentFeedback.value) {
    currentFeedback.value.reply = replyText.value
    currentFeedback.value.status = 'processing'
  }
  showReplyDialog.value = false
}
</script>
