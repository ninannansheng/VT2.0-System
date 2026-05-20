<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTradeStore } from '../../stores/trade'

const tradeStore = useTradeStore()

const activeTab = ref<'detail' | 'flow'>('detail')
const showDetailModal = ref(false)
const currentFlow = ref<FundFlow | null>(null)
const currentDetailField = ref('')

const flowType = ref('')
const startTime = ref('')
const endTime = ref('')
const minAmount = ref('')
const maxAmount = ref('')

const currentPage = ref(1)
const pageSize = ref(20)
const sortField = ref('createTime')
const sortOrder = ref<'asc' | 'desc'>('desc')

interface FundFlow {
  id: string
  type: 'deposit' | 'withdraw' | 'fee' | 'pnl' | 'margin'
  typeName: string
  amount: number
  balance: number
  createTime: string
  remark: string
  relatedOrderId?: string
  operator?: string
  channel?: string
}

const mockFundFlows = ref<FundFlow[]>([
  { id: 'F001', type: 'deposit', typeName: '入金', amount: 200000, balance: 200000, createTime: '2024-01-15 09:00:00', remark: '初始入金', operator: 'admin', channel: '银期转账' },
  { id: 'F002', type: 'margin', typeName: '保证金调整', amount: -66900, balance: 133100, createTime: '2024-01-15 09:30:00', remark: '开仓保证金', relatedOrderId: 'ORD001' },
  { id: 'F003', type: 'pnl', typeName: '浮动盈亏', amount: 3200, balance: 136300, createTime: '2024-01-15 10:00:00', remark: '持仓盈亏' },
  { id: 'F004', type: 'fee', typeName: '手续费', amount: -100, balance: 136200, createTime: '2024-01-15 10:30:00', remark: '交易手续费', relatedOrderId: 'ORD002' },
  { id: 'F005', type: 'deposit', typeName: '入金', amount: 50000, balance: 186200, createTime: '2024-01-16 09:00:00', remark: '追加资金', operator: 'admin', channel: '银期转账' },
  { id: 'F006', type: 'margin', typeName: '保证金调整', amount: -29100, balance: 157100, createTime: '2024-01-16 10:00:00', remark: '开仓保证金', relatedOrderId: 'ORD003' },
  { id: 'F007', type: 'pnl', typeName: '浮动盈亏', amount: 1000, balance: 158100, createTime: '2024-01-16 11:00:00', remark: '持仓盈亏' },
  { id: 'F008', type: 'withdraw', typeName: '出金', amount: -30000, balance: 128100, createTime: '2024-01-17 14:00:00', remark: '提现', operator: 'admin', channel: '银期转账' },
])

const fundUsageRate = computed(() => {
  const rate = (tradeStore.fund.margin / tradeStore.fund.totalEquity) * 100
  return rate.toFixed(2)
})

const fundUsageRateColor = computed(() => {
  const rate = parseFloat(fundUsageRate.value)
  if (rate >= 90) return 'text-red-500'
  if (rate >= 80) return 'text-yellow-500'
  return 'text-white'
})

const filteredFlows = computed(() => {
  let result = [...mockFundFlows.value]
  
  if (flowType.value) {
    result = result.filter(f => f.type === flowType.value)
  }
  if (startTime.value) {
    result = result.filter(f => f.createTime >= startTime.value)
  }
  if (endTime.value) {
    result = result.filter(f => f.createTime <= endTime.value)
  }
  if (minAmount.value) {
    result = result.filter(f => Math.abs(f.amount) >= parseFloat(minAmount.value))
  }
  if (maxAmount.value) {
    result = result.filter(f => Math.abs(f.amount) <= parseFloat(maxAmount.value))
  }
  
  result.sort((a, b) => {
    const aVal = a[sortField.value as keyof FundFlow]
    const bVal = b[sortField.value as keyof FundFlow]
    if (sortOrder.value === 'asc') {
      return String(aVal) > String(bVal) ? 1 : -1
    }
    return String(aVal) < String(bVal) ? 1 : -1
  })
  
  return result
})

const paginatedFlows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredFlows.value.slice(start, start + pageSize.value)
})

const totalPages = computed(() => Math.ceil(filteredFlows.value.length / pageSize.value))

function sort(field: keyof FundFlow) {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'desc'
  }
}

function viewDetail(flow: FundFlow) {
  currentFlow.value = flow
  showDetailModal.value = true
}

function closeDetailModal() {
  showDetailModal.value = false
  currentFlow.value = null
}

function showFieldInfo(field: string) {
  currentDetailField.value = field
  showDetailModal.value = true
}

function resetFilters() {
  flowType.value = ''
  startTime.value = ''
  endTime.value = ''
  minAmount.value = ''
  maxAmount.value = ''
}

function exportData() {
  const data = filteredFlows.value.map(f => ({
    '流水编号': f.id,
    '变动时间': f.createTime,
    '变动类型': f.typeName,
    '变动金额': f.amount,
    '余额': f.balance,
    '备注': f.remark
  }))
  const csv = [Object.keys(data[0]).join(','), ...data.map(row => Object.values(row).join(','))].join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `资金流水_${new Date().toLocaleDateString()}.csv`
  link.click()
}

const flowTypeOptions = [
  { id: 'deposit', name: '入金' },
  { id: 'withdraw', name: '出金' },
  { id: 'fee', name: '手续费' },
  { id: 'pnl', name: '盈亏' },
  { id: 'margin', name: '保证金调整' }
]

const fieldDescriptions: Record<string, string> = {
  available: '可用资金 = 总权益 - 保证金占用 - 浮动盈亏',
  margin: '保证金占用 = 持仓合约按保证金比例计算的保证金总额',
  totalEquity: '总权益 = 可用资金 + 保证金占用 + 浮动盈亏',
  floatingPnL: '浮动盈亏 = 根据最新行情计算的持仓盈亏',
  positionPnL: '持仓盈亏 = 已平仓合约的实际盈亏',
  withdrawable: '可取资金 = 可用资金 - 浮动盈亏',
  fee: '手续费 = 当日交易产生的手续费用',
  deliveryMargin: '交割保证金 = 用于交割的保证金',
  usageRate: '资金使用率 = 保证金占用 / 总权益 × 100%'
}
</script>

<template>
  <div class="query-container">
    <div class="query-header">
      <div class="tabs">
        <button 
          class="tab-item" 
          :class="{ active: activeTab === 'detail' }"
          @click="activeTab = 'detail'"
        >
          资金详情
        </button>
        <button 
          class="tab-item" 
          :class="{ active: activeTab === 'flow' }"
          @click="activeTab = 'flow'"
        >
          资金流水
        </button>
      </div>
    </div>

    <div v-if="activeTab === 'detail'" class="fund-detail">
      <div class="detail-grid">
        <div class="detail-card" @click="showFieldInfo('available')">
          <div class="card-label">可用资金</div>
          <div class="card-value">¥{{ tradeStore.fund.available.toLocaleString() }}</div>
          <div class="card-hint">点击查看计算说明</div>
        </div>
        <div class="detail-card" @click="showFieldInfo('margin')">
          <div class="card-label">保证金占用</div>
          <div class="card-value">¥{{ tradeStore.fund.margin.toLocaleString() }}</div>
          <div class="card-hint">点击查看计算说明</div>
        </div>
        <div class="detail-card highlight" @click="showFieldInfo('totalEquity')">
          <div class="card-label">总权益</div>
          <div class="card-value">¥{{ tradeStore.fund.totalEquity.toLocaleString() }}</div>
          <div class="card-hint">点击查看计算说明</div>
        </div>
        <div class="detail-card" :class="{ profit: tradeStore.fund.floatingPnL > 0, loss: tradeStore.fund.floatingPnL < 0 }" @click="showFieldInfo('floatingPnL')">
          <div class="card-label">浮动盈亏</div>
          <div class="card-value">¥{{ tradeStore.fund.floatingPnL.toLocaleString() }}</div>
          <div class="card-hint">点击查看计算说明</div>
        </div>
        <div class="detail-card" :class="{ profit: tradeStore.fund.positionPnL > 0, loss: tradeStore.fund.positionPnL < 0 }" @click="showFieldInfo('positionPnL')">
          <div class="card-label">持仓盈亏</div>
          <div class="card-value">¥{{ tradeStore.fund.positionPnL.toLocaleString() }}</div>
          <div class="card-hint">点击查看计算说明</div>
        </div>
        <div class="detail-card" @click="showFieldInfo('withdrawable')">
          <div class="card-label">可取资金</div>
          <div class="card-value">¥{{ tradeStore.fund.withdrawable.toLocaleString() }}</div>
          <div class="card-hint">点击查看计算说明</div>
        </div>
        <div class="detail-card" :class="{ loss: tradeStore.fund.fee > 0 }" @click="showFieldInfo('fee')">
          <div class="card-label">手续费</div>
          <div class="card-value">-¥{{ tradeStore.fund.fee.toLocaleString() }}</div>
          <div class="card-hint">点击查看计算说明</div>
        </div>
        <div class="detail-card" @click="showFieldInfo('deliveryMargin')">
          <div class="card-label">交割保证金</div>
          <div class="card-value">¥{{ tradeStore.fund.deliveryMargin.toLocaleString() }}</div>
          <div class="card-hint">点击查看计算说明</div>
        </div>
        <div class="detail-card usage-rate" :class="fundUsageRateColor" @click="showFieldInfo('usageRate')">
          <div class="card-label">资金使用率</div>
          <div class="card-value">{{ fundUsageRate }}%</div>
          <div class="card-hint">点击查看计算说明</div>
        </div>
      </div>
    </div>

    <div v-else>
      <div class="filter-section">
        <div class="filter-row">
          <div class="filter-item">
            <label class="filter-label">流水类型</label>
            <select v-model="flowType" class="filter-select">
              <option value="">全部</option>
              <option v-for="opt in flowTypeOptions" :key="opt.id" :value="opt.id">
                {{ opt.name }}
              </option>
            </select>
          </div>
          <div class="filter-item">
            <label class="filter-label">时间范围</label>
            <input v-model="startTime" type="datetime-local" class="filter-input" />
          </div>
          <div class="filter-item">
            <label class="filter-label">至</label>
            <input v-model="endTime" type="datetime-local" class="filter-input" />
          </div>
          <div class="filter-item">
            <label class="filter-label">金额范围</label>
            <input v-model="minAmount" type="number" placeholder="最小值" class="filter-input" />
          </div>
          <div class="filter-item">
            <label class="filter-label">至</label>
            <input v-model="maxAmount" type="number" placeholder="最大值" class="filter-input" />
          </div>
          <div class="filter-actions">
            <button class="btn btn-primary" @click="resetFilters()">重置</button>
            <button class="btn btn-secondary">查询</button>
          </div>
        </div>
      </div>

      <div class="table-section">
        <table class="data-table">
          <thead>
            <tr>
              <th @click="sort('id')">流水编号</th>
              <th @click="sort('createTime')">变动时间</th>
              <th @click="sort('typeName')">变动类型</th>
              <th @click="sort('amount')">变动金额</th>
              <th @click="sort('balance')">余额</th>
              <th>备注</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="flow in paginatedFlows" :key="flow.id" @click="viewDetail(flow)">
              <td>{{ flow.id }}</td>
              <td>{{ flow.createTime }}</td>
              <td>{{ flow.typeName }}</td>
              <td :class="flow.amount > 0 ? 'text-red-500' : 'text-green-500'">
                {{ flow.amount > 0 ? '+' : '' }}{{ flow.amount.toLocaleString() }}
              </td>
              <td>{{ flow.balance.toLocaleString() }}</td>
              <td>{{ flow.remark }}</td>
              <td>
                <button class="btn btn-link" @click.stop="viewDetail(flow)">查看详情</button>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="filteredFlows.length === 0" class="empty-state">
          <span>暂无相关资金流水记录</span>
        </div>
      </div>

      <div class="pagination-section">
        <div class="pagination">
          <button class="page-btn" :disabled="currentPage <= 1" @click="currentPage--">上一页</button>
          <span class="page-info">第 {{ currentPage }} / {{ totalPages }} 页</span>
          <button class="page-btn" :disabled="currentPage >= totalPages" @click="currentPage++">下一页</button>
          <select v-model="pageSize" class="page-size">
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
            <option :value="100">100条/页</option>
          </select>
        </div>
        <button class="btn btn-export" @click="exportData()">导出数据</button>
      </div>
    </div>

    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal()">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ currentDetailField ? '计算说明' : '流水详情' }}</h3>
          <button class="modal-close" @click="closeDetailModal()">×</button>
        </div>
        <div class="modal-body">
          <div v-if="currentDetailField" class="field-info">
            <p>{{ fieldDescriptions[currentDetailField] || '暂无说明' }}</p>
          </div>
          <div v-else-if="currentFlow" class="flow-detail">
            <div class="detail-row">
              <span class="detail-label">流水编号</span>
              <span class="detail-value">{{ currentFlow.id }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">变动类型</span>
              <span class="detail-value">{{ currentFlow.typeName }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">变动金额</span>
              <span class="detail-value" :class="currentFlow.amount > 0 ? 'text-red-500' : 'text-green-500'">
                {{ currentFlow.amount > 0 ? '+' : '' }}{{ currentFlow.amount.toLocaleString() }}
              </span>
            </div>
            <div class="detail-row">
              <span class="detail-label">变动后余额</span>
              <span class="detail-value">{{ currentFlow.balance.toLocaleString() }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">变动时间</span>
              <span class="detail-value">{{ currentFlow.createTime }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">备注</span>
              <span class="detail-value">{{ currentFlow.remark }}</span>
            </div>
            <div v-if="currentFlow.relatedOrderId" class="detail-row">
              <span class="detail-label">关联委托</span>
              <span class="detail-value">{{ currentFlow.relatedOrderId }}</span>
            </div>
            <div v-if="currentFlow.operator" class="detail-row">
              <span class="detail-label">操作人</span>
              <span class="detail-value">{{ currentFlow.operator }}</span>
            </div>
            <div v-if="currentFlow.channel" class="detail-row">
              <span class="detail-label">资金渠道</span>
              <span class="detail-value">{{ currentFlow.channel }}</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="closeDetailModal()">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.query-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #0d1f35;
}

.query-header {
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.tabs {
  display: flex;
  gap: 10px;
}

.tab-item {
  padding: 10px 25px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(0, 212, 255, 0.1);
    color: #00d4ff;
  }

  &.active {
    background: rgba(0, 212, 255, 0.2);
    border-color: #00d4ff;
    color: #00d4ff;
  }
}

.fund-detail {
  flex: 1;
  padding: 20px;
  overflow: auto;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.detail-card {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: rgba(0, 212, 255, 0.3);
    box-shadow: 0 0 20px rgba(0, 212, 255, 0.1);
  }

  &.highlight {
    border-color: rgba(0, 212, 255, 0.3);
    box-shadow: 0 0 20px rgba(0, 212, 255, 0.15);
  }

  &.profit .card-value {
    color: #ef4444;
  }

  &.loss .card-value {
    color: #22c55e;
  }

  &.usage-rate.text-yellow-500 {
    border-color: rgba(234, 179, 8, 0.3);
  }

  &.usage-rate.text-red-500 {
    border-color: rgba(239, 68, 68, 0.3);
  }
}

.card-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 8px;
}

.card-value {
  font-size: 24px;
  font-weight: bold;
  color: #fff;
  margin-bottom: 5px;
}

.card-hint {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.3);
}

.text-yellow-500 {
  color: #eab308;
}

.text-red-500 {
  color: #ef4444;
}

.text-green-500 {
  color: #22c55e;
}

.text-white {
  color: #fff;
}

.filter-section {
  padding: 15px 20px;
  background: rgba(0, 0, 0, 0.2);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  white-space: nowrap;
}

.filter-input,
.filter-select {
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: #fff;
  font-size: 13px;
  min-width: 120px;
}

.filter-actions {
  display: flex;
  gap: 10px;
  margin-left: auto;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;

  &-primary {
    background: rgba(0, 212, 255, 0.2);
    color: #00d4ff;
    border: 1px solid rgba(0, 212, 255, 0.3);

    &:hover {
      background: rgba(0, 212, 255, 0.3);
    }
  }

  &-secondary {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;

    &:hover {
      background: rgba(255, 255, 255, 0.15);
    }
  }

  &-link {
    background: transparent;
    color: #00d4ff;
    text-decoration: underline;
  }

  &-export {
    background: rgba(34, 197, 94, 0.2);
    color: #22c55e;
    border: 1px solid rgba(34, 197, 94, 0.3);

    &:hover {
      background: rgba(34, 197, 94, 0.3);
    }
  }
}

.table-section {
  flex: 1;
  padding: 15px 20px;
  overflow: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.data-table th {
  background: rgba(0, 0, 0, 0.2);
  color: rgba(255, 255, 255, 0.6);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    color: #00d4ff;
  }
}

.data-table td {
  color: #fff;
  font-size: 13px;
}

.data-table tbody tr {
  transition: background 0.3s ease;

  &:hover {
    background: rgba(0, 212, 255, 0.05);
    cursor: pointer;
  }
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 150px;
  color: rgba(255, 255, 255, 0.4);
  font-size: 14px;
}

.pagination-section {
  padding: 15px 20px;
  background: rgba(0, 0, 0, 0.2);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-btn {
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 4px;
  color: #fff;
  font-size: 13px;
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

.page-info {
  color: rgba(255, 255, 255, 0.6);
  font-size: 13px;
}

.page-size {
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  color: #fff;
  font-size: 13px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  width: 450px;
  max-width: 90%;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  h3 {
    color: #fff;
    font-size: 16px;
    margin: 0;
  }
}

.modal-close {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 24px;
  cursor: pointer;

  &:hover {
    color: #fff;
  }
}

.modal-body {
  padding: 20px;
  max-height: 400px;
  overflow: auto;
}

.field-info p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  line-height: 1.6;
}

.flow-detail {
  .detail-row {
    display: flex;
    padding: 10px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);

    &:last-child {
      border-bottom: none;
    }
  }

  .detail-label {
    width: 100px;
    color: rgba(255, 255, 255, 0.5);
    font-size: 13px;
  }

  .detail-value {
    flex: 1;
    color: #fff;
    font-size: 13px;
  }
}

.modal-footer {
  padding: 15px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .detail-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>