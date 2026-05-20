import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Strategy {
  id: string
  name: string
  description?: string
  status: 'running' | 'stopped' | 'error'
  createTime: string
  startTime?: string
  endTime?: string
  params?: Record<string, unknown>
}

export interface StrategyResult {
  id: string
  strategyId: string
  strategyName: string
  date: string
  profit: number
  profitPercent: number
  maxDrawdown: number
  trades: number
  winRate: number
}

export const useStrategyStore = defineStore('strategy', () => {
  const strategies = ref<Strategy[]>([
    { id: 'STR001', name: '趋势跟踪策略', description: '基于均线交叉的趋势跟踪', status: 'running', createTime: '2024-01-10 09:00:00', startTime: '2024-01-10 09:00:00' },
    { id: 'STR002', name: '均值回归策略', description: '基于布林带的均值回归', status: 'stopped', createTime: '2024-01-12 14:30:00' },
    { id: 'STR003', name: '波动率策略', description: '基于ATR的波动率突破', status: 'running', createTime: '2024-01-15 10:00:00', startTime: '2024-01-15 10:00:00' },
    { id: 'STR004', name: '套利策略', description: '跨期套利策略', status: 'error', createTime: '2024-01-14 11:00:00' }
  ])
  
  const results = ref<StrategyResult[]>([
    { id: 'RES001', strategyId: 'STR001', strategyName: '趋势跟踪策略', date: '2024-01-15', profit: 15600.00, profitPercent: 3.2, maxDrawdown: 2.1, trades: 15, winRate: 65 },
    { id: 'RES002', strategyId: 'STR002', strategyName: '均值回归策略', date: '2024-01-15', profit: -2300.00, profitPercent: -0.5, maxDrawdown: 3.5, trades: 8, winRate: 45 },
    { id: 'RES003', strategyId: 'STR003', strategyName: '波动率策略', date: '2024-01-15', profit: 8900.00, profitPercent: 1.8, maxDrawdown: 1.2, trades: 12, winRate: 70 }
  ])

  function setStrategies(newStrategies: Strategy[]) {
    strategies.value = newStrategies
  }

  function addStrategy(strategy: Omit<Strategy, 'id' | 'createTime' | 'status'>) {
    const newStrategy: Strategy = {
      ...strategy,
      id: 'STR' + Date.now(),
      createTime: new Date().toLocaleString(),
      status: 'stopped'
    }
    strategies.value.push(newStrategy)
  }

  function updateStrategy(id: string, updates: Partial<Strategy>) {
    strategies.value = strategies.value.map(s => 
      s.id === id ? { ...s, ...updates } : s
    )
  }

  function deleteStrategy(id: string) {
    strategies.value = strategies.value.filter(s => s.id !== id)
  }

  function toggleStrategy(id: string) {
    strategies.value = strategies.value.map(s => 
      s.id === id ? { ...s, status: s.status === 'running' ? 'stopped' : 'running' } : s
    )
  }

  function setResults(newResults: StrategyResult[]) {
    results.value = newResults
  }

  return { strategies, results, setStrategies, addStrategy, updateStrategy, deleteStrategy, toggleStrategy, setResults }
})