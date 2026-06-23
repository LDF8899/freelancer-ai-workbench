import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Project } from '@/types'
import { post } from '@/utils/http'

export const useProjectStore = defineStore('project', () => {
  const projects = ref<Project[]>([])

  const todoProjects = computed(() => projects.value.filter(p => p.status === 'todo'))
  const doingProjects = computed(() => projects.value.filter(p => p.status === 'doing'))
  const doneProjects = computed(() => projects.value.filter(p => p.status === 'done'))

  async function fetchProjects() {
    const res: any = await post('/freelance/project/page', {})
    projects.value = res?.list || []
  }

  async function addProject(project: Project) {
    await post('/freelance/project/add', project)
    await fetchProjects()
  }

  async function updateProject(project: Project) {
    await post('/freelance/project/update', project)
    await fetchProjects()
  }

  async function deleteProject(id: string) {
    await post('/freelance/project/delete', { id })
    await fetchProjects()
  }

  async function moveProject(id: string, status: Project['status']) {
    await post('/freelance/project/move', { id, status })
    const p = projects.value.find(p => p.id === id)
    if (p) p.status = status
  }

  return { projects, todoProjects, doingProjects, doneProjects, fetchProjects, addProject, updateProject, deleteProject, moveProject }
})
