<template>
  <div class="page-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold">AI角色</span>
          </template>
          <div
            v-for="role in roles"
            :key="role.id"
            class="flex items-center gap-3 p-3 rounded-lg cursor-pointer mb-2 transition-colors"
            :class="activeRole.id === role.id ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'"
            @click="selectRole(role)"
          >
            <div class="w-10 h-10 rounded-full flex items-center justify-center text-xl" :style="{ background: role.color + '20', color: role.color }">
              {{ role.icon }}
            </div>
            <div>
              <p class="font-medium text-sm">{{ role.name }}</p>
              <p class="text-xs text-gray-400">{{ role.desc }}</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="18">
        <el-card shadow="never" class="flex flex-col" style="height: calc(100vh - 180px)">
          <template #header>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">{{ activeRole.icon }}</span>
                <span class="font-semibold">{{ activeRole.name }}</span>
                <el-tag size="small" type="info">{{ activeRole.desc }}</el-tag>
              </div>
              <el-button text @click="clearChat">清空对话</el-button>
            </div>
          </template>

          <div ref="chatContainer" class="flex-1 overflow-auto px-2 space-y-4 mb-4">
            <div v-if="messages.length === 0" class="flex flex-col items-center justify-center h-full text-gray-400">
              <div class="text-5xl mb-4">{{ activeRole.icon }}</div>
              <p class="text-lg">我是你的{{ activeRole.name }}</p>
              <p class="text-sm mt-1">{{ activeRole.welcome }}</p>
            </div>
            <div
              v-for="(msg, i) in messages"
              :key="i"
              class="flex gap-3"
              :class="msg.role === 'user' ? 'flex-row-reverse' : ''"
            >
              <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm"
                :class="msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'">
                {{ msg.role === 'user' ? '李' : activeRole.icon }}
              </div>
              <div class="max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed"
                :class="msg.role === 'user' ? 'bg-blue-500 text-white rounded-tr-md' : 'bg-gray-100 text-gray-700 rounded-tl-md'">
                <div style="white-space: pre-wrap;">{{ msg.content }}</div>
              </div>
            </div>
            <div v-if="loading" class="flex gap-3">
              <div class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm">{{ activeRole.icon }}</div>
              <div class="bg-gray-100 px-4 py-3 rounded-2xl rounded-tl-md">
                <span class="inline-block animate-pulse">思考中...</span>
              </div>
            </div>
          </div>

          <div class="flex gap-2 border-t pt-4">
            <el-input
              v-model="inputText"
              placeholder="输入你的问题..."
              size="large"
              @keyup.enter="sendMessage"
              :disabled="loading"
            >
              <template #prefix>
                <el-icon><Edit /></el-icon>
              </template>
            </el-input>
            <el-button type="primary" size="large" @click="sendMessage" :loading="loading" :disabled="!inputText.trim()">
              <el-icon class="mr-1"><Promotion /></el-icon>发送
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, reactive } from 'vue'
import { streamChat } from '@/utils/stream'

interface Role { id: string; name: string; icon: string; desc: string; color: string; welcome: string; systemPrompt: string }
interface ChatMsg { role: 'user' | 'assistant'; content: string }

const roles = reactive<Role[]>([
  { id: 'copywriter', name: '文案写手', icon: '✍️', desc: '撰写各类文案', color: '#8b5cf6', welcome: '我可以帮你写文章、广告语、产品描述、社交媒体文案等。告诉我你需要什么？', systemPrompt: '你是一位资深文案写手' },
  { id: 'coder', name: '代码助手', icon: '💻', desc: '编程与调试', color: '#3b82f6', welcome: '我可以帮你写代码、review、调试、解释技术概念。支持主流编程语言。', systemPrompt: '你是一位全栈开发专家' },
  { id: 'translator', name: '翻译官', icon: '🌐', desc: '多语言翻译', color: '#10b981', welcome: '支持中英日韩法德等多语言互译，注重语境和专业术语。', systemPrompt: '你是一位专业翻译' },
  { id: 'secretary', name: '会议秘书', icon: '📋', desc: '会议纪要整理', color: '#f59e0b', welcome: '把会议录音或文字记录发给我，我帮你整理成结构化纪要和待办事项。', systemPrompt: '你是一位专业的会议秘书' }
])

const activeRole = ref(roles[0])
const messages = ref<ChatMsg[]>([])
const inputText = ref('')
const loading = ref(false)
const chatContainer = ref<HTMLElement>()
let currentController: AbortController | null = null

function selectRole(role: Role) {
  activeRole.value = role
  messages.value = []
}

function clearChat() {
  currentController?.abort()
  messages.value = []
}

async function sendMessage() {
  const text = inputText.value.trim()
  if (!text || loading.value) return

  messages.value.push({ role: 'user', content: text })
  inputText.value = ''
  loading.value = true
  await nextTick()
  scrollToBottom()

  const assistantMsg: ChatMsg = { role: 'assistant', content: '' }
  messages.value.push(assistantMsg)

  currentController = streamChat({
    url: '/api/freelance/ai/stream',
    body: {
      role: activeRole.value.id,
      systemPrompt: activeRole.value.systemPrompt,
      message: text,
      history: messages.value.slice(0, -1)
    },
    onMessage(chunk) {
      assistantMsg.content += chunk
      nextTick(() => scrollToBottom())
    },
    onDone() {
      loading.value = false
      currentController = null
    },
    onError() {
      assistantMsg.content += '\n\n[请求出错，请重试]'
      loading.value = false
      currentController = null
    }
  })
}

function scrollToBottom() {
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}
</script>
