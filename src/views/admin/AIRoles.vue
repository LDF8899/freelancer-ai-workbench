<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-6">
      <h1 class="page-title mb-0">AI角色模板管理</h1>
      <el-button type="primary" @click="openCreate">
        <el-icon class="mr-1"><Plus /></el-icon>新建角色
      </el-button>
    </div>

    <el-row :gutter="20">
      <el-col :span="8" v-for="role in roles" :key="role.id">
        <el-card shadow="hover" class="mb-5">
          <div class="flex items-start justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" :style="{ background: roleColors[role.category] + '15' }">
                {{ role.icon }}
              </div>
              <div>
                <h3 class="font-bold text-gray-800">{{ role.name }}</h3>
                <el-tag size="small" type="info" effect="plain">{{ role.category }}</el-tag>
              </div>
            </div>
            <div class="flex gap-1">
              <el-button text size="small" @click="openEdit(role)">
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button text size="small" type="danger" @click="deleteRole(role.id)" v-if="!role.isBuiltIn">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
          <p class="text-sm text-gray-500 mb-4 line-clamp-2">{{ role.description }}</p>
          <div class="bg-gray-50 rounded-lg p-3 mb-4">
            <p class="text-xs text-gray-400 mb-1">系统提示词预览</p>
            <p class="text-xs text-gray-600 line-clamp-3 font-mono">{{ role.systemPrompt }}</p>
          </div>
          <div class="flex items-center justify-between text-xs text-gray-400">
            <span>使用次数: {{ role.usageCount }}</span>
            <el-tag v-if="role.isBuiltIn" size="small" type="success" effect="plain">内置</el-tag>
            <el-tag v-else size="small" effect="plain">自定义</el-tag>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="showDialog" :title="isEditing ? '编辑角色' : '新建AI角色'" width="600px">
      <el-form :model="formData" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="角色名称">
              <el-input v-model="formData.name" placeholder="如：文案写手" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="图标">
              <el-input v-model="formData.icon" placeholder="输入emoji" style="width: 80px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="分类">
          <el-select v-model="formData.category" placeholder="选择分类">
            <el-option label="效率工具" value="效率工具" />
            <el-option label="创作助手" value="创作助手" />
            <el-option label="开发工具" value="开发工具" />
            <el-option label="商务办公" value="商务办公" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色描述">
          <el-input v-model="formData.description" type="textarea" :rows="2" placeholder="简要描述该角色的功能" />
        </el-form-item>
        <el-form-item label="系统提示词">
          <el-input v-model="formData.systemPrompt" type="textarea" :rows="6" placeholder="定义AI角色的行为、专业领域和回复风格" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="saveRole">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
// NOTE: 后端暂无 AI 角色管理接口，以下均为 mock 数据
import { ref, reactive } from 'vue'
import type { AIRole } from '@/types'

interface RoleItem extends AIRole { usageCount: number }

const showDialog = ref(false)
const isEditing = ref(false)
const editingId = ref('')

const roleColors: Record<string, string> = {
  '效率工具': '#3b82f6',
  '创作助手': '#8b5cf6',
  '开发工具': '#10b981',
  '商务办公': '#f59e0b',
  '其他': '#6b7280'
}

const roles = reactive<RoleItem[]>([
  { id: '1', name: '文案写手', icon: '✍️', description: '撰写各类商业文案、广告语、产品描述、社交媒体内容，支持多种风格和语气调整', systemPrompt: '你是一位资深文案写手，擅长商业写作。你需要根据用户的需求，创作高质量的文案内容。回复时注意：1. 先理解目标受众 2. 确定文案风格 3. 提供多个版本供选择', category: '创作助手', isBuiltIn: true, usageCount: 12680 },
  { id: '2', name: '代码助手', icon: '💻', description: '全栈开发助手，支持代码编写、review、调试、架构设计和技术方案讨论', systemPrompt: '你是一位全栈开发专家，精通前后端技术栈。帮助用户编写高质量代码、解决技术问题。回复时：1. 先理解需求 2. 给出最优方案 3. 代码要有注释 4. 考虑边界情况', category: '开发工具', isBuiltIn: true, usageCount: 9840 },
  { id: '3', name: '翻译官', icon: '🌐', description: '支持中英日韩法德等多语言互译，注重专业术语和语境适配', systemPrompt: '你是一位专业翻译，精通多种语言。翻译时注意：1. 保持原文含义准确 2. 符合目标语言表达习惯 3. 注意专业术语 4. 必要时提供翻译说明', category: '效率工具', isBuiltIn: true, usageCount: 7520 },
  { id: '4', name: '会议秘书', icon: '📋', description: '将会议录音或文字记录整理为结构化纪要，自动生成待办事项', systemPrompt: '你是一位专业的会议秘书。将会议记录整理为结构化纪要，包括：1. 会议基本信息 2. 关键讨论点 3. 决策事项 4. 待办事项（含负责人和截止时间）', category: '商务办公', isBuiltIn: true, usageCount: 5360 },
  { id: '5', name: '设计师顾问', icon: '🎨', description: '提供UI/UX设计建议、配色方案、设计规范和用户体验优化方案', systemPrompt: '你是一位资深UI/UX设计师。提供设计建议时注意：1. 以用户体验为核心 2. 遵循设计原则 3. 给出具体可执行的方案 4. 考虑开发可行性', category: '创作助手', isBuiltIn: false, usageCount: 2180 },
  { id: '6', name: '法律顾问', icon: '⚖️', description: '提供合同审查、知识产权、劳动法等法律问题的初步建议', systemPrompt: '你是一位法律顾问。提供法律建议时注意：1. 基于常见法律知识 2. 明确说明仅供参考 3. 建议咨询专业律师 4. 关注风险点', category: '商务办公', isBuiltIn: false, usageCount: 890 }
])

const formData = reactive({ name: '', icon: '', description: '', systemPrompt: '', category: '' })

function openCreate() {
  isEditing.value = false
  Object.assign(formData, { name: '', icon: '', description: '', systemPrompt: '', category: '' })
  showDialog.value = true
}

function openEdit(role: RoleItem) {
  isEditing.value = true
  editingId.value = role.id
  Object.assign(formData, { name: role.name, icon: role.icon, description: role.description, systemPrompt: role.systemPrompt, category: role.category })
  showDialog.value = true
}

function saveRole() {
  if (isEditing.value) {
    const role = roles.find(r => r.id === editingId.value)
    if (role) Object.assign(role, formData)
  } else {
    roles.push({
      id: Date.now().toString(),
      ...formData,
      isBuiltIn: false,
      usageCount: 0
    })
  }
  showDialog.value = false
}

function deleteRole(id: string) {
  const idx = roles.findIndex(r => r.id === id)
  if (idx > -1) roles.splice(idx, 1)
}
</script>
