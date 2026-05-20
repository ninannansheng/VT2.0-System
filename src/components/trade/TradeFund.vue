<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useTradeStore } from '@/stores/trade'
import { Download } from '@element-plus/icons-vue'

const tradeStore = useTradeStore()

const activeTab = ref<'fund' | 'records'>('fund')
const typeFilter = ref('')
const startDate = ref('')
const endDate = ref('')

const showDetailModal = ref(false)
const currentDetail = ref<{ label: string; value: string; desc: string } | null>(null)

const filteredRecords = computed(() => {
  return tradeStore.fundRecords.filter(record => {
    if (typeFilter.value && record.type !== typeFilter.value) {
      return false
    }
    if (startDate.value && record.time < startDate.value) {
      return false
    }
    if (endDate.value && record.time > endDate.value) {
      return false
    }
    return true
  })
})

const fundItems = computed(() => [
  { 
    label: '可用资金', 
    value: tradeStore.fund.available.toFixed(2),
    desc: '可用于开仓交易的资金'
  },
  { 
    label: '保证金占用', 
    value: tradeStore.fund.margin.toFixed(2),
    desc: '持仓合约数量×开仓均价×保证金比例，当前保证金比例为10%'
  },
  { 
    label: '总权益', 
    value: tradeStore.fund.totalEquity.toFixed(2),
    desc: '账户总资产=可用资金+保证金占用+浮动盈亏'
  },
  { 
    label: '浮动盈亏', 
    value: tradeStore.fund.floatingPnL >= 0 ? `+${tradeStore.fund.floatingPnL.toFixed(2)}` : tradeStore.fund.floatingPnL.toFixed(2),
    desc: '持仓盈亏随行情实时变动',
    isPnL: true,
    pnLValue: tradeStore.fund.floatingPnL
  },
  { 
    label: '持仓盈亏', 
    value: tradeStore.fund.positionPnL >= 0 ? `+${tradeStore.fund.positionPnL.toFixed(2)}` : tradeStore.fund.positionPnL.toFixed(2),
    desc: '已平仓部分的实际盈亏',
    isPnL: true,
    pnLValue: tradeStore.fund.positionPnL
  },
  { 
    label: '可取资金', 
    value: tradeStore.fund.withdrawable.toFixed(2),
    desc: '可取资金=可用资金-当日浮动盈亏，当日盈利需次日方可取出'
  },
  { 
    label: '手续费', 
    value: tradeStore.fund.fee.toFixed(2),
    desc: '交易产生的手续费用'
  },
  { 
    label: '交割保证金', 
    value: tradeStore.fund.deliveryMargin.toFixed(2),
    desc: '用于交割的保证金'
  }
])

const typeOptions = [
  { value: '', label: '全部' },
  { value: 'deposit', label: '入金' },
  { value: 'withdraw', label: '出金' },
  { value: 'fee', label: '手续费' },
  { value: 'pnl', label: '盈亏' },
  { value: 'margin', label: '保证金调整' }
]

function getTypeLabel(type: string): string {
  const option = typeOptions.find(o => o.value === type)
  return option?.label || type
}

function getAmountClass(amount: number): string {
  if (amount > 0) return 'amount-positive'
  if (amount < 0) return 'amount-negative'
  return ''
}

function getPnLClass(value: number): string {
  if (value > 0) return 'pnl-profit'
  if (value < 0) return 'pnl-loss'
  return 'pnl-neutral'
}

function viewDetail(item: typeof fundItems.value[0]) {
  currentDetail.value = {
    label: item.label,
    value: item.value,
    desc: item.desc
  }
  showDetailModal.value = true
}

function exportRecords() {
  const headers = ['流水编号', '变动时间', '变动类型', '变动金额', '余额', '备注']
  const rows = filteredRecords.value.map(record => [
    record.id,
    record.time,
    record.typeName,
    record.amount >= 0 ? `+${record.amount}` : record.amount.toString(),
    record.balance,
    record.remark
  ])
  
  const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n')
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `资金流水_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  alert('导出成功')
}

let updateInterval: number | null = null

onMounted(() => {
  updateInterval = window.setInterval(() => {
    tradeStore.updatePositions()
  }, 3000)
})

onUnmounted(() => {
  if (updateInterval) {
    clearInterval(updateInterval)
  }
})
</script>

<template>
  <div class="trade-fund-container">
    <div class="account-info">
      <div class="account-label">当前交易账户</div>
      <div class="account-value">12345678</div>
    </div>
    
    <div class="tabs">
      <button 
        class="tab-btn" 
        :class="{ active: activeTab === 'fund' }"
        @click="activeTab = 'fund'"
      >
        资金详情
      </button>
      <button 
        class="tab-btn" 
        :class="{ active: activeTab === 'records' }"
        @click="activeTab = 'records'"
      >
        资金流水
      </button>
    </div>
    
    <div class="tab-content" v-if="activeTab === 'fund'">
      <div class="fund-grid">
        <div 
          v-for="item in fundItems" 
          :key="item.label"
          class="fund-card"
          @click="viewDetail(item)"
        >
          <div class="fund-label">{{ item.label }}</div>
          <div class="fund-value" :class="['is-pnl', item.isPnL ? getPnLClass(item.pnLValue!) : '']">
            {{ item.value }}
          </div>
          <div class="fund-desc">{{ item.desc }}</div>
        </div>
      </div>
    </div>
    
    <div class="tab-content" v-else>
      <div class="filter-row">
        <div class="filter-item">
          <label>变动类型</label>
          <select v-model="typeFilter" class="filter-select">
            <option v-for="option in typeOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>
        <div class="filter-item">
          <label>起始日期</label>
          <input v-model="startDate" type="date" class="filter-input" />
        </div>
        <div class="filter-item">
          <label>结束日期</label>
          <input v-model="endDate" type="date" class="filter-input" />
        </div>
        <div class="filter-item right">
          <button class="btn btn-primary" @click="exportRecords">
            <Download class="btn-icon" />
            导出流水
          </button>
        </div>
      </div>
      
      <div class="records-list">
        <div class="list-header">
          <span>流水编号</span>
          <span>变动时间</span>
          <span>变动类型</span>
          <span>变动金额</span>
          <span>余额</span>
          <span>备注</span>
        </div>
        <div 
          v-for="record in filteredRecords" 
          :key="record.id" 
          class="list-item"
        >
          <span>{{ record.id }}</span>
          <span>{{ record.time }}</span>
          <span>{{ getTypeLabel(record.type) }}</span>
          <span :class="getAmountClass(record.amount)">
            {{ record.amount >= 0 ? '+' : '' }}{{ record.amount.toFixed(2) }}
          </span>
          <span>{{ record.balance.toFixed(2) }}</span>
          <span>{{ record.remark }}</span>
        </div>
        <div v-if="filteredRecords.length === 0" class="empty-list">
          暂无资金流水记录
        </div>
      </div>
    </div>
    
    <div v-if="showDetailModal" class="modal-overlay" @click="showDetailModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span>{{ currentDetail?.label }}</span>
          <button class="close-btn" @click="showDetailModal = false">×</button>
        </div>
        <div class="modal-body" v-if="currentDetail">
          <div class="detail-value">{{ currentDetail.value }}</div>
          <div class="detail-desc">{{ currentDetail.desc }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.trade-fund-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.account-info {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  
  .account-label {
    font-size: 14px;
    color: #666;
  }
  
  .account-value {
    font-size: 18px;
    font-weight: bold;
    color: #333;
    font-family: monospace;
  }
}

.tabs {
  display: flex;
  gap: 8px;
}

.tab-btn {
  padding: 8px 24px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background: #fff;
  color: #666;
  transition: all 0.2s;
  
  &:hover {
    background: #f5f5f5;
  }
  
  &.active {
    background: #1890ff;
    color: #fff;
  }
}

.tab-content {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  overflow: hidden;
}

.fund-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  height: 100%;
}

.fund-card {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #f0f0f0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }
}

.fund-label {
  font-size: 13px;
  color: #999;
  margin-bottom: 8px;
}

.fund-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
  
  &.is-pnl.pnl-profit {
    color: #ff4d4f;
  }
  
  &.is-pnl.pnl-loss {
    color: #52c41a;
  }
  
  &.is-pnl.pnl-neutral {
    color: #999;
  }
}

.fund-desc {
  font-size: 12px;
  color: #999;
  line-height: 1.4;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  
  &.right {
    margin-left: auto;
  }
  
  label {
    font-size: 13px;
    color: #666;
  }
}

.filter-input {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}

.filter-select {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  min-width: 120px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  
  &.btn-primary {
    background: #1890ff;
    color: #fff;
    
    &:hover {
      background: #40a9ff;
    }
  }
  
  .btn-icon {
    width: 16px;
    height: 16px;
  }
}

.records-list {
  height: calc(100% - 50px);
  overflow-y: auto;
}

.list-header {
  display: grid;
  grid-template-columns: 100px 140px 100px 100px 100px 1fr;
  font-size: 13px;
  color: #999;
  padding: 12px 16px;
  background: #f5f5f5;
  font-weight: bold;
  border-radius: 4px;
  margin-bottom: 4px;
}

.list-item {
  display: grid;
  grid-template-columns: 100px 140px 100px 100px 100px 1fr;
  font-size: 13px;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
  
  &:hover {
    background: #fafafa;
  }
}

.amount-positive {
  color: #ff4d4f;
}

.amount-negative {
  color: #52c41a;
}

.empty-list {
  text-align: center;
  color: #999;
  padding: 60px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #fff;
  border-radius: 8px;
  width: 400px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #eee;
  font-weight: bold;
}

.close-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
  
  &:hover {
    color: #666;
  }
}

.modal-body {
  padding: 24px;
}

.detail-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  text-align: center;
  margin-bottom: 16px;
}

.detail-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}
</style>