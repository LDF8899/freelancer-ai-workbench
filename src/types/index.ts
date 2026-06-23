export interface User {
  id: string
  name: string
  email: string
  avatar: string
  role: 'user' | 'admin'
  plan: 'free' | 'pro' | 'enterprise'
  aiQuota: number
  aiUsed: number
  createdAt: string
}

export interface Project {
  id: string
  title: string
  client: string
  status: 'todo' | 'doing' | 'done'
  budget: number
  deadline: string
  description: string
  tags: string[]
  createdAt: string
}

export interface Transaction {
  id: string
  type: 'income' | 'expense'
  amount: number
  category: string
  description: string
  date: string
  projectId?: string
}

export interface Client {
  id: string
  name: string
  company: string
  email: string
  phone: string
  tags: string[]
  notes: string
  lastContact: string
  createdAt: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface AIRole {
  id: string
  name: string
  icon: string
  description: string
  systemPrompt: string
  category: string
  isBuiltIn: boolean
}

export interface MeetingRecord {
  id: string
  title: string
  date: string
  duration: number
  participants: string[]
  content: string
  summary: string
  actionItems: string[]
}

export interface PricingPlan {
  id: string
  name: string
  price: number
  period: 'month' | 'year'
  features: string[]
  aiQuota: number
  isPopular: boolean
}

export interface Feedback {
  id: string
  userId: string
  userName: string
  type: 'bug' | 'feature' | 'other'
  content: string
  status: 'pending' | 'processing' | 'resolved'
  reply: string
  createdAt: string
}

export interface AIUsageStat {
  date: string
  count: number
  tokens: number
  role: string
}

export interface DashboardStat {
  totalUsers: number
  activeUsers: number
  totalProjects: number
  totalRevenue: number
  aiCallsToday: number
  newUsersToday: number
}
