import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Transaction } from '@/types'
import { post } from '@/utils/http'

export const useFinanceStore = defineStore('finance', () => {
  const transactions = ref<Transaction[]>([])

  const totalIncome = computed(() =>
    transactions.value.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  )
  const totalExpense = computed(() =>
    transactions.value.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  )
  const balance = computed(() => totalIncome.value - totalExpense.value)

  async function fetchTransactions() {
    const res: any = await post('/freelance/finance/page', {})
    transactions.value = res?.list || []
  }

  async function addTransaction(t: Transaction) {
    await post('/freelance/finance/add', t)
    await fetchTransactions()
  }

  return { transactions, totalIncome, totalExpense, balance, fetchTransactions, addTransaction }
})
