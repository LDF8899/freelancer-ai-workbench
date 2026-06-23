<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-6">
      <h1 class="page-title mb-0">客户管理</h1>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon class="mr-1"><Plus /></el-icon>添加客户
      </el-button>
    </div>

    <el-row :gutter="20">
      <el-col :span="16">
        <el-card shadow="never">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold">客户列表</span>
              <el-input v-model="searchText" placeholder="搜索客户..." clearable style="width: 240px" size="small">
                <template #prefix><el-icon><Search /></el-icon></template>
              </el-input>
            </div>
          </template>
          <el-table :data="filteredClients" stripe highlight-current-row @current-change="selectClient" style="width: 100%">
            <el-table-column prop="name" label="客户姓名" width="100">
              <template #default="{ row }">
                <div class="flex items-center gap-2">
                  <el-avatar :size="28" class="bg-blue-500 text-xs">{{ row.name.charAt(0) }}</el-avatar>
                  <span class="font-medium">{{ row.name }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="company" label="公司" width="140" />
            <el-table-column prop="email" label="邮箱" />
            <el-table-column prop="phone" label="电话" width="130" />
            <el-table-column label="标签" width="180">
              <template #default="{ row }">
                <el-tag v-for="tag in row.tags" :key="tag" size="small" class="mr-1" type="info" effect="plain">{{ tag }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastContact" label="最后联系" width="110" />
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="never" v-if="selectedClient">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold">客户详情</span>
              <el-button text type="primary" size="small">编辑</el-button>
            </div>
          </template>
          <div class="text-center mb-4">
            <el-avatar :size="56" class="bg-blue-500 text-xl">{{ selectedClient.name.charAt(0) }}</el-avatar>
            <h3 class="font-bold text-lg mt-2">{{ selectedClient.name }}</h3>
            <p class="text-gray-400 text-sm">{{ selectedClient.company }}</p>
          </div>
          <el-descriptions :column="1" size="small" border>
            <el-descriptions-item label="邮箱">{{ selectedClient.email }}</el-descriptions-item>
            <el-descriptions-item label="电话">{{ selectedClient.phone }}</el-descriptions-item>
            <el-descriptions-item label="最后联系">{{ selectedClient.lastContact }}</el-descriptions-item>
            <el-descriptions-item label="备注">{{ selectedClient.notes }}</el-descriptions-item>
          </el-descriptions>

          <div class="mt-4">
            <h4 class="font-semibold text-sm mb-3">沟通记录</h4>
            <el-timeline>
              <el-timeline-item
                v-for="(log, i) in contactLogs"
                :key="i"
                :timestamp="log.date"
                placement="top"
                :color="log.color"
              >
                <div class="bg-gray-50 rounded-lg p-3">
                  <p class="text-sm font-medium">{{ log.title }}</p>
                  <p class="text-xs text-gray-500 mt-1">{{ log.content }}</p>
                </div>
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-card>
        <el-card shadow="never" v-else>
          <div class="text-center text-gray-400 py-12">
            <el-icon class="text-4xl mb-3"><User /></el-icon>
            <p>选择客户查看详情</p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="showAddDialog" title="添加客户" width="500px">
      <el-form :model="newClient" label-width="80px">
        <el-form-item label="姓名">
          <el-input v-model="newClient.name" />
        </el-form-item>
        <el-form-item label="公司">
          <el-input v-model="newClient.company" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="newClient.email" />
        </el-form-item>
        <el-form-item label="电话">
          <el-input v-model="newClient.phone" />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="newClient.tagsStr" placeholder="多个标签用逗号分隔" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="newClient.notes" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="addClient">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import type { Client } from '@/types'
import { post } from '@/utils/http'
import { ElMessage } from 'element-plus'

const searchText = ref('')
const showAddDialog = ref(false)
const selectedClient = ref<Client | null>(null)

const clients = ref<Client[]>([])

const contactLogs = ref<{ date: string; title: string; content: string; color: string }[]>([])

const newClient = reactive({ name: '', company: '', email: '', phone: '', tagsStr: '', notes: '' })

const filteredClients = computed(() => {
  if (!searchText.value) return clients.value
  const q = searchText.value.toLowerCase()
  return clients.value.filter(c => c.name.includes(q) || c.company.includes(q))
})

async function fetchClients() {
  const res = await post<{ records: Client[] }>('/freelance/client/page', {})
  clients.value = res.records || []
}

async function addClient() {
  if (!newClient.name) return
  await post('/freelance/client/add', {
    name: newClient.name,
    company: newClient.company,
    email: newClient.email,
    phone: newClient.phone,
    tags: newClient.tagsStr.split(',').map(s => s.trim()).filter(Boolean),
    notes: newClient.notes
  })
  ElMessage.success('客户添加成功')
  showAddDialog.value = false
  Object.assign(newClient, { name: '', company: '', email: '', phone: '', tagsStr: '', notes: '' })
  await fetchClients()
}

function selectClient(row: Client | null) {
  selectedClient.value = row
}

onMounted(fetchClients)
</script>
