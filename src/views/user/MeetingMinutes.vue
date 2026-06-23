<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-6">
      <h1 class="page-title mb-0">AI会议纪要</h1>
      <el-button type="primary" @click="showUploadDialog = true">
        <el-icon class="mr-1"><Upload /></el-icon>上传录音/文字
      </el-button>
    </div>

    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">历史会议</span>
          </template>
          <div
            v-for="meeting in meetings"
            :key="meeting.id"
            class="p-3 rounded-lg cursor-pointer mb-2 transition-colors"
            :class="activeMeeting?.id === meeting.id ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'"
            @click="activeMeeting = meeting"
          >
            <div class="flex items-center justify-between">
              <h3 class="font-medium text-sm">{{ meeting.title }}</h3>
              <el-tag size="small" type="info">{{ meeting.duration }}分钟</el-tag>
            </div>
            <p class="text-xs text-gray-400 mt-1">{{ meeting.date }}</p>
            <div class="flex items-center gap-1 mt-2">
              <el-avatar v-for="p in meeting.participants.slice(0, 3)" :key="p" :size="20" class="bg-gray-200 text-xs text-gray-600">{{ p.charAt(0) }}</el-avatar>
              <span v-if="meeting.participants.length > 3" class="text-xs text-gray-400">+{{ meeting.participants.length - 3 }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-card shadow="never" v-if="activeMeeting">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold">{{ activeMeeting.title }}</span>
              <div class="flex gap-2">
                <el-button size="small" text>
                  <el-icon class="mr-1"><Download /></el-icon>导出PDF
                </el-button>
                <el-button size="small" text>
                  <el-icon class="mr-1"><CopyDocument /></el-icon>复制
                </el-button>
              </div>
            </div>
          </template>

          <el-descriptions :column="3" size="small" border class="mb-4">
            <el-descriptions-item label="日期">{{ activeMeeting.date }}</el-descriptions-item>
            <el-descriptions-item label="时长">{{ activeMeeting.duration }}分钟</el-descriptions-item>
            <el-descriptions-item label="参会人">{{ activeMeeting.participants.join('、') }}</el-descriptions-item>
          </el-descriptions>

          <el-divider content-position="left">AI摘要</el-divider>
          <div class="bg-blue-50 rounded-lg p-4 mb-4 text-sm leading-relaxed text-gray-700">
            {{ activeMeeting.summary }}
          </div>

          <el-divider content-position="left">会议详情</el-divider>
          <div class="bg-gray-50 rounded-lg p-4 mb-4 text-sm leading-relaxed text-gray-600 whitespace-pre-wrap">{{ activeMeeting.content }}</div>

          <el-divider content-position="left">待办事项</el-divider>
          <div class="space-y-2">
            <div v-for="(item, i) in activeMeeting.actionItems" :key="i" class="flex items-center gap-3 bg-green-50 rounded-lg p-3">
              <el-checkbox />
              <span class="text-sm">{{ item }}</span>
            </div>
          </div>
        </el-card>

        <el-card shadow="never" v-else>
          <div class="text-center text-gray-400 py-16">
            <el-icon class="text-5xl mb-4"><Microphone /></el-icon>
            <p class="text-lg">选择历史会议查看纪要</p>
            <p class="text-sm mt-2">或上传新的录音/文字记录，AI自动生成结构化纪要</p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="showUploadDialog" title="上传会议记录" width="500px">
      <el-form label-width="80px">
        <el-form-item label="会议主题">
          <el-input placeholder="输入会议主题" />
        </el-form-item>
        <el-form-item label="上传方式">
          <el-radio-group>
            <el-radio value="file">上传录音文件</el-radio>
            <el-radio value="text">粘贴文字记录</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="录音文件">
          <el-upload drag action="" :auto-upload="false" accept=".mp3,.wav,.m4a">
            <el-icon class="el-icon--upload text-3xl"><UploadFilled /></el-icon>
            <div class="el-upload__text">拖拽文件到此处，或 <em>点击上传</em></div>
            <template #tip>
              <div class="el-upload__tip text-xs text-gray-400">支持 mp3/wav/m4a，最大 50MB</div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showUploadDialog = false">取消</el-button>
        <el-button type="primary">开始AI分析</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { MeetingRecord } from '@/types'
import { post } from '@/utils/http'

const showUploadDialog = ref(false)
const meetings = ref<MeetingRecord[]>([])
const activeMeeting = ref<MeetingRecord | null>(null)

async function fetchMeetings() {
  const res = await post<{ records: MeetingRecord[] }>('/freelance/meeting/page', {})
  meetings.value = res.records || []
  if (meetings.value.length > 0 && !activeMeeting.value) {
    activeMeeting.value = meetings.value[0]
  }
}

onMounted(fetchMeetings)
</script>
