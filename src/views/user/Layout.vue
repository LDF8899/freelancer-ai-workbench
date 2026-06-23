<template>
  <el-container class="h-screen">
    <el-aside width="220px" class="bg-gray-900 text-white flex flex-col">
      <div class="h-16 flex items-center px-6 border-b border-gray-700">
        <el-icon class="text-2xl text-blue-400 mr-2"><Ship /></el-icon>
        <span class="text-lg font-bold tracking-wide">摆渡AI</span>
      </div>
      <el-menu
        :default-active="route.path"
        router
        background-color="#111827"
        text-color="#d1d5db"
        active-text-color="#60a5fa"
        class="flex-1 border-r-0"
      >
        <el-menu-item index="/">
          <el-icon><HomeFilled /></el-icon>
          <span>今日概览</span>
        </el-menu-item>
        <el-menu-item index="/ai-assist">
          <el-icon><MagicStick /></el-icon>
          <span>AI助手</span>
        </el-menu-item>
        <el-menu-item index="/kanban">
          <el-icon><Grid /></el-icon>
          <span>项目看板</span>
        </el-menu-item>
        <el-menu-item index="/finance">
          <el-icon><Wallet /></el-icon>
          <span>收支管理</span>
        </el-menu-item>
        <el-menu-item index="/crm">
          <el-icon><User /></el-icon>
          <span>客户管理</span>
        </el-menu-item>
        <el-menu-item index="/meeting">
          <el-icon><Microphone /></el-icon>
          <span>会议纪要</span>
        </el-menu-item>
        <div class="border-t border-gray-700 my-2" />
        <el-menu-item index="/admin">
          <el-icon><Setting /></el-icon>
          <span>管理后台</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="bg-white h-16 flex items-center justify-between px-6 shadow-sm border-b">
        <div class="text-lg font-medium text-gray-700">{{ route.meta.title }}</div>
        <div class="flex items-center gap-4">
          <el-badge :value="3" :max="99">
            <el-icon class="text-xl cursor-pointer"><Bell /></el-icon>
          </el-badge>
          <el-dropdown>
            <div class="flex items-center gap-2 cursor-pointer">
              <el-avatar :size="32" src="" class="bg-blue-500">李</el-avatar>
              <span class="text-sm text-gray-600">李明</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人设置</el-dropdown-item>
                <el-dropdown-item divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="bg-gray-50 p-6 overflow-auto">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
const route = useRoute()
</script>
