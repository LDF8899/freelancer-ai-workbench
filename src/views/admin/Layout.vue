<template>
  <el-container class="h-screen">
    <el-aside width="220px" class="bg-gray-900 text-white flex flex-col">
      <div class="h-16 flex items-center px-6 border-b border-gray-700">
        <el-icon class="text-2xl text-orange-400 mr-2"><Setting /></el-icon>
        <span class="text-lg font-bold tracking-wide">管理后台</span>
      </div>
      <el-menu
        :default-active="route.path"
        router
        background-color="#111827"
        text-color="#d1d5db"
        active-text-color="#fb923c"
        class="flex-1 border-r-0"
      >
        <el-menu-item index="/admin">
          <el-icon><DataAnalysis /></el-icon>
          <span>平台大盘</span>
        </el-menu-item>
        <el-menu-item index="/admin/ai-usage">
          <el-icon><TrendCharts /></el-icon>
          <span>AI用量统计</span>
        </el-menu-item>
        <el-menu-item index="/admin/pricing">
          <el-icon><PriceTag /></el-icon>
          <span>套餐管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/feedback">
          <el-icon><ChatDotSquare /></el-icon>
          <span>用户反馈</span>
        </el-menu-item>
        <el-menu-item index="/admin/ai-roles">
          <el-icon><Avatar /></el-icon>
          <span>AI角色管理</span>
        </el-menu-item>
        <div class="border-t border-gray-700 my-2" />
        <el-menu-item index="/">
          <el-icon><Back /></el-icon>
          <span>返回工作台</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="bg-white h-16 flex items-center justify-between px-6 shadow-sm border-b">
        <div class="text-lg font-medium text-gray-700">{{ route.meta.title }}</div>
        <div class="flex items-center gap-3">
          <el-tag type="warning" size="small">管理员</el-tag>
          <el-avatar :size="32" class="bg-orange-500">管</el-avatar>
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
