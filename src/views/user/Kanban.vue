<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-6">
      <h1 class="page-title mb-0">项目看板</h1>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon class="mr-1"><Plus /></el-icon>新建项目
      </el-button>
    </div>

    <el-row :gutter="20">
      <el-col :span="8">
        <div class="bg-gray-50 rounded-xl p-4 min-h-[500px]">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-gray-400" />
              <span class="font-semibold text-gray-700">待处理</span>
              <el-badge :value="todoProjects.length" type="info" />
            </div>
          </div>
          <div ref="todoRef" class="space-y-3">
            <div
              v-for="p in todoProjects"
              :key="p.id"
              :data-id="p.id"
              class="bg-white rounded-lg p-4 shadow-sm cursor-move hover:shadow-md transition-shadow border-l-4 border-gray-400"
            >
              <div class="flex items-center justify-between mb-2">
                <h3 class="font-medium text-gray-800">{{ p.title }}</h3>
                <el-dropdown trigger="click">
                  <el-icon class="text-gray-400 cursor-pointer"><MoreFilled /></el-icon>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="editProject(p)">编辑</el-dropdown-item>
                      <el-dropdown-item divided @click="deleteProject(p.id)">删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
              <p class="text-xs text-gray-400 mb-3">{{ p.description }}</p>
              <div class="flex flex-wrap gap-1 mb-3">
                <el-tag v-for="tag in p.tags" :key="tag" size="small" type="info" effect="plain">{{ tag }}</el-tag>
              </div>
              <div class="flex items-center justify-between text-xs text-gray-400">
                <span>{{ p.client }}</span>
                <span class="text-green-500 font-semibold text-sm">¥{{ p.budget.toLocaleString() }}</span>
              </div>
              <div class="flex items-center justify-between mt-2">
                <span class="text-xs text-gray-400">截止 {{ p.deadline }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>

      <el-col :span="8">
        <div class="bg-blue-50 rounded-xl p-4 min-h-[500px]">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-blue-500" />
              <span class="font-semibold text-blue-700">进行中</span>
              <el-badge :value="doingProjects.length" type="primary" />
            </div>
          </div>
          <div ref="doingRef" class="space-y-3">
            <div
              v-for="p in doingProjects"
              :key="p.id"
              :data-id="p.id"
              class="bg-white rounded-lg p-4 shadow-sm cursor-move hover:shadow-md transition-shadow border-l-4 border-blue-500"
            >
              <div class="flex items-center justify-between mb-2">
                <h3 class="font-medium text-gray-800">{{ p.title }}</h3>
                <el-dropdown trigger="click">
                  <el-icon class="text-gray-400 cursor-pointer"><MoreFilled /></el-icon>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="editProject(p)">编辑</el-dropdown-item>
                      <el-dropdown-item divided @click="deleteProject(p.id)">删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
              <p class="text-xs text-gray-400 mb-3">{{ p.description }}</p>
              <div class="flex flex-wrap gap-1 mb-3">
                <el-tag v-for="tag in p.tags" :key="tag" size="small" type="info" effect="plain">{{ tag }}</el-tag>
              </div>
              <div class="flex items-center justify-between text-xs text-gray-400">
                <span>{{ p.client }}</span>
                <span class="text-green-500 font-semibold text-sm">¥{{ p.budget.toLocaleString() }}</span>
              </div>
              <el-progress :percentage="65" :stroke-width="4" color="#3b82f6" class="mt-2" />
            </div>
          </div>
        </div>
      </el-col>

      <el-col :span="8">
        <div class="bg-green-50 rounded-xl p-4 min-h-[500px]">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-green-500" />
              <span class="font-semibold text-green-700">已完成</span>
              <el-badge :value="doneProjects.length" type="success" />
            </div>
          </div>
          <div ref="doneRef" class="space-y-3">
            <div
              v-for="p in doneProjects"
              :key="p.id"
              :data-id="p.id"
              class="bg-white rounded-lg p-4 shadow-sm cursor-move hover:shadow-md transition-shadow border-l-4 border-green-500 opacity-80"
            >
              <div class="flex items-center justify-between mb-2">
                <h3 class="font-medium text-gray-800">{{ p.title }}</h3>
                <el-icon class="text-green-500"><CircleCheckFilled /></el-icon>
              </div>
              <p class="text-xs text-gray-400 mb-3">{{ p.description }}</p>
              <div class="flex flex-wrap gap-1 mb-3">
                <el-tag v-for="tag in p.tags" :key="tag" size="small" type="success" effect="plain">{{ tag }}</el-tag>
              </div>
              <div class="flex items-center justify-between text-xs text-gray-400">
                <span>{{ p.client }}</span>
                <span class="text-green-500 font-semibold text-sm">¥{{ p.budget.toLocaleString() }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-dialog v-model="showAddDialog" title="新建项目" width="500px">
      <el-form :model="newProject" label-width="80px">
        <el-form-item label="项目名称">
          <el-input v-model="newProject.title" placeholder="输入项目名称" />
        </el-form-item>
        <el-form-item label="客户">
          <el-input v-model="newProject.client" placeholder="输入客户名称" />
        </el-form-item>
        <el-form-item label="预算">
          <el-input-number v-model="newProject.budget" :min="0" :step="1000" />
        </el-form-item>
        <el-form-item label="截止日期">
          <el-date-picker v-model="newProject.deadline" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="newProject.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="newProject.tagsStr" placeholder="多个标签用逗号分隔" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="addNewProject">确认创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive, nextTick } from 'vue'
import { useProjectStore } from '@/stores/project'
import type { Project } from '@/types'
import Sortable from 'sortablejs'

const projectStore = useProjectStore()
const todoProjects = computed(() => projectStore.todoProjects)
const doingProjects = computed(() => projectStore.doingProjects)
const doneProjects = computed(() => projectStore.doneProjects)

const todoRef = ref<HTMLElement>()
const doingRef = ref<HTMLElement>()
const doneRef = ref<HTMLElement>()
const showAddDialog = ref(false)

const newProject = reactive({
  title: '', client: '', budget: 0, deadline: '', description: '', tagsStr: ''
})

function addNewProject() {
  if (!newProject.title) return
  projectStore.addProject({
    id: Date.now().toString(),
    title: newProject.title,
    client: newProject.client,
    status: 'todo',
    budget: newProject.budget,
    deadline: newProject.deadline,
    description: newProject.description,
    tags: newProject.tagsStr.split(',').map(s => s.trim()).filter(Boolean),
    createdAt: new Date().toISOString().split('T')[0]
  })
  showAddDialog.value = false
  Object.assign(newProject, { title: '', client: '', budget: 0, deadline: '', description: '', tagsStr: '' })
}

function editProject(p: Project) {
  newProject.title = p.title
  newProject.client = p.client
  newProject.budget = p.budget
  newProject.deadline = p.deadline
  newProject.description = p.description
  newProject.tagsStr = p.tags.join(', ')
  showAddDialog.value = true
}

function deleteProject(id: string) {
  projectStore.deleteProject(id)
}

onMounted(() => {
  projectStore.fetchProjects()
  nextTick(() => {
    const statusMap: Record<string, Project['status']> = {}
    const initSortable = (el: HTMLElement | undefined, status: Project['status']) => {
      if (!el) return
      statusMap[el.id || status] = status
      Sortable.create(el, {
        group: 'kanban',
        animation: 200,
        ghostClass: 'opacity-50',
        onEnd(evt) {
          const id = evt.item.getAttribute('data-id')
          const targetClass = evt.to.className
          let newStatus: Project['status'] = 'todo'
          if (targetClass.includes('space-y-3') && evt.to.closest('[class*="bg-blue"]')) newStatus = 'doing'
          else if (evt.to.closest('[class*="bg-green"]')) newStatus = 'done'
          if (id) projectStore.moveProject(id, newStatus)
        }
      })
    }
    initSortable(todoRef.value, 'todo')
    initSortable(doingRef.value, 'doing')
    initSortable(doneRef.value, 'done')
  })
})
</script>
