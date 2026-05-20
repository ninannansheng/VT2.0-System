<script setup lang="ts">
import { ref, computed } from 'vue'

const searchProduct = ref('')
const contractMonth = ref('')
const direction = ref('')
const offset = ref('')
const tradeNo = ref('')
const priceMin = ref('')
const priceMax = ref('')
const tradeStartTime = ref('')
const tradeEndTime = ref('')
const showDetailModal = ref(false)
const currentTrade = ref<any>(null)
const currentPage = ref(1)
const pageSize = ref(20)
const sortField = ref('tradeTime')
const sortOrder = ref<'asc' | 'desc'>('desc')

const directionOptions = [
  { id: 'buy', name: '买入' },
  { id: 'sell', name: '卖出' }
]

const offsetOptions = [
  { id: 'open', name: '开仓' },
  { id: 'close', name: '平仓' }
]

const mockTrades = ref([
  {
    id: 'TRD20240115001',
    orderId: 'ORD20240115002',
    productId: 'sc2412',
    productName: '原油2412',
    contract: '2412',
    direction: 'sell' as const,
    offset: 'close' as const,
    orderPrice: 5820,
    tradePrice: 5815,
    quantity: 5,
    tradeTime: '2024-01-15 10:15:30',
    fee: 50,
    pnl: 250,
    pnlType: 'actual',
    tradeType: 'normal'
  },
  {
    id: 'TRD20240115002',
    orderId: 'ORD20240115001',
    productId: 'rb2410',
    productName: '螺纹钢2410',
    contract: '2410',
    direction: 'buy' as const,
    offset: 'open' as const,
    orderPrice: 3780,
    tradePrice: 3778,
    quantity: 10,
    tradeTime: '2024-01-15 09:35:00',
    fee: 30,
    pnl: -200,
    pnlType: 'floating',
    tradeType: 'normal'
  },
  {
    id: 'TRD20240115003',
    orderId: 'ORD20240115003',
    productId: 'i2410',
    productName: '铁矿石2410',
    contract: '2410',
    direction: 'buy' as const,
    offset: 'open' as const,
    orderPrice: 850,
    tradePrice: 848,
    quantity: 15,
    tradeTime: '2024-01-15 11:05:00',
    fee: 45,
    pnl: -300,
    pnlType: 'floating',
    tradeType: 'counter'
  },
  {
    id: 'TRD20240115004',
    orderId: 'ORD20240115006',
    productId: 'zn2410',
    productName: '锌2410',
    contract: '2410',
    direction: 'sell' as const,
    offset: 'open' as const,
    orderPrice: 23500,
    tradePrice: 23480,
    quantity: 8,
    tradeTime: '2024-01-15 14:20:00',
    fee: 60,
    pnl: 1600,
    pnlType: 'actual',
    tradeType: 'normal'
  }
])

const filteredTrades = computed(() => {
  let result = [...mockTrades.value]
  
  if (searchProduct.value) {
    const search = searchProduct.value.toLowerCase()
    result = result.filter(t => t.productName.toLowerCase().includes(search) || t.productId.toLowerCase().includes(search))
  }
  if (contractMonth.value) {
    result = result.filter(t => t.contract === contractMonth.value)
  }
  if (direction.value) {
    result = result.filter(t => t.direction === direction.value)
  }
  if (offset.value) {
    result = result.filter(t => t.offset === offset.value)
  }
  if (tradeNo.value) {
    result = result.filter(t => t.id.toLowerCase().includes(tradeNo.value.toLowerCase()))
  }
  if (priceMin.value) {
    result = result.filter(t => t.tradePrice >= parseFloat(priceMin.value))
  }
  if (priceMax.value) {
    result = result.filter(t => t.tradePrice <= parseFloat(priceMax.value))
  }
  
  result.sort((a, b) => {
    const fieldA = a[sortField.value as keyof typeof a]
    const fieldB = b[sortField.value as keyof typeof b]
    if (typeof fieldA === 'string' && typeof fieldB === 'string') {
      return sortOrder.value === 'asc' ? fieldA.localeCompare(fieldB) : fieldB.localeCompare(fieldA)
    }
    if (typeof fieldA === 'number' && typeof fieldB === 'number') {
      return sortOrder.value === 'asc' ? fieldA - fieldB : fieldB - fieldA
    }
    return 0
  })
  
  return result
})

const totalPages = computed(() => Math.ceil(filteredTrades.value.length / pageSize.value))
const paginatedTrades = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredTrades.value.slice(start, start + pageSize.value)
})

function resetFilter() {
  searchProduct.value = ''
  contractMonth.value = ''
  direction.value = ''
  offset.value = ''
  tradeNo.value = ''
  priceMin.value = ''
  priceMax.value = ''
  tradeStartTime.value = ''
  tradeEndTime.value = ''
  currentPage.value = 1
}

function viewDetail(trade: any) {
  currentTrade.value = trade
  showDetailModal.value = true
}

function sort(field: string) {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'desc'
  }
}

function getPnlClass(pnl: number): string {
  if (pnl > 0) return 'profit'
  if (pnl < 0) return 'loss'
  return 'neutral'
}

function exportData(format: string) {
  alert(`${format}格式数据导出成功`)
}

function linkToOrder(orderId: string) {
  alert(`跳转到委托查询，委托编号：${orderId}`)
}
</script>

<template>
  <div class="query-container">
    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-item">
          <label class="filter-label">成交编号</label>
          <input 
            v-model="tradeNo" 
            type="text" 
            placeholder="输入成交编号..." 
            class="filter-input"
          />
        </div>
        <div class="filter-item">
          <label class="filter-label">品种</label>
          <input 
            v-model="searchProduct" 
            type="text" 
            placeholder="输入品种名称或代码..." 
            class="filter-input"
          />
        </div>
        <div class="filter-item">
          <label class="filter-label">合约月份</label>
          <select v-model="contractMonth" class="filter-select">
            <option value="">全部</option>
            <option value="2409">2409</option>
            <option value="2410">2410</option>
            <option value="2411">2411</option>
            <option value="2412">2412</option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label">买卖方向</label>
          <div class="radio-group">
            <label v-for="opt in directionOptions" :key="opt.id">
              <input type="radio" :value="opt.id" v-model="direction" />
              {{ opt.name }}
            </label>
          </div>
        </div>
        <div class="filter-item">
          <label class="filter-label">开平方向</label>
          <div class="radio-group">
            <label v-for="opt in offsetOptions" :key="opt.id">
              <input type="radio" :value="opt.id" v-model="offset" />
              {{ opt.name }}
            </label>
          </div>
        </div>
        <div class="filter-item">
          <label class="filter-label">成交价格范围</label>
          <div class="price-range">
            <input v-model="priceMin" type="number" placeholder="最小值" class="filter-input" />
            <span>-</span>
            <input v-model="priceMax" type="number" placeholder="最大值" class="filter-input" />
          </div>
        </div>
        <div class="filter-item date-range">
          <label class="filter-label">成交时间</label>
          <input v-model="tradeStartTime" type="datetime-local" class="filter-input" />
          <span>至</span>
          <input v-model="tradeEndTime" type="datetime-local" class="filter-input" />
        </div>
      </div>
      <div class="filter-actions">
        <button class="btn btn-primary" @click="currentPage = 1">查询</button>
        <button class="btn btn-secondary" @click="resetFilter">重置</button>
      </div>
    </div>
    
    <div class="table-section">
      <div class="section-header">
        <span>成交记录</span>
        <span class="record-count">共 {{ filteredTrades.length }} 条记录</span>
      </div>
      
      <table class="data-table">
        <thead>
          <tr>
            <th @click="sort('id')">成交编号</th>
            <th @click="sort('orderId')">委托编号</th>
            <th @click="sort('productId')">品种代码</th>
            <th @click="sort('productName')">品种名称</th>
            <th @click="sort('contract')">合约月份</th>
            <th @click="sort('direction')">买卖方向</th>
            <th @click="sort('offset')">开平方向</th>
            <th @click="sort('orderPrice')">委托价格</th>
            <th @click="sort('tradePrice')">成交价格</th>
            <th @click="sort('quantity')">成交数量</th>
            <th @click="sort('tradeTime')">成交时间</th>
            <th @click="sort('fee')">手续费</th>
            <th @click="sort('pnl')">盈亏</th>
            <th @click="sort('tradeType')">成交类型</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="trade in paginatedTrades" :key="trade.id" @click="viewDetail(trade)" class="clickable-row">
            <td>{{ trade.id }}</td>
            <td><span class="link-text" @click.stop="linkToOrder(trade.orderId)">{{ trade.orderId }}</span></td>
            <td>{{ trade.productId }}</td>
            <td>{{ trade.productName }}</td>
            <td>{{ trade.contract }}</td>
            <td>{{ trade.direction === 'buy' ? '买入' : '卖出' }}</td>
            <td>{{ trade.offset === 'open' ? '开仓' : '平仓' }}</td>
            <td>{{ trade.orderPrice.toFixed(2) }}</td>
            <td>{{ trade.tradePrice.toFixed(2) }}</td>
            <td>{{ trade.quantity }}</td>
            <td>{{ trade.tradeTime }}</td>
            <td>{{ trade.fee.toFixed(2) }}</td>
            <td :class="getPnlClass(trade.pnl)">
              {{ trade.pnlType === 'floating' ? '浮动' : '实际' }} ¥{{ trade.pnl.toLocaleString() }}
            </td>
            <td>{{ trade.tradeType === 'normal' ? '普通成交' : '对价成交' }}</td>
            <td><button class="btn btn-secondary btn-sm" @click.stop="viewDetail(trade)">详情</button></td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="filteredTrades.length === 0" class="empty-records">
        <span>暂无相关成交记录</span>
      </div>
    </div>
    
    <div class="pagination-section">
      <div class="pagination">
        <button class="btn btn-secondary btn-sm" @click="currentPage = Math.max(1, currentPage - 1)" :disabled="currentPage === 1">上一页</button>
        <span class="page-info">第 {{ currentPage }} / {{ totalPages }} 页</span>
        <button class="btn btn-secondary btn-sm" @click="currentPage = Math.min(totalPages, currentPage + 1)" :disabled="currentPage === totalPages">下一页</button>
        <select v-model="pageSize" class="page-size-select">
          <option :value="20">20条/页</option>
          <option :value="50">50条/页</option>
          <option :value="100">100条/页</option>
        </select>
      </div>
      <div class="export-section">
        <button class="btn btn-primary" @click="exportData('Excel')">导出Excel</button>
        <button class="btn btn-secondary" @click="exportData('CSV')">导出CSV</button>
      </div>
    </div>
    
    <div v-if="showDetailModal && currentTrade" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <span>成交详情</span>
          <button class="modal-close" @click="showDetailModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">成交编号</span>
              <span class="detail-value">{{ currentTrade.id }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">委托编号</span>
              <span class="detail-value link-text" @click="linkToOrder(currentTrade.orderId)">{{ currentTrade.orderId }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">品种名称</span>
              <span class="detail-value">{{ currentTrade.productName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">合约月份</span>
              <span class="detail-value">{{ currentTrade.contract }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">买卖方向</span>
              <span class="detail-value">{{ currentTrade.direction === 'buy' ? '买入' : '卖出' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">开平方向</span>
              <span class="detail-value">{{ currentTrade.offset === 'open' ? '开仓' : '平仓' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">委托价格</span>
              <span class="detail-value">{{ currentTrade.orderPrice.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">成交价格</span>
              <span class="detail-value">{{ currentTrade.tradePrice.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">成交数量</span>
              <span class="detail-value">{{ currentTrade.quantity }} 手</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">成交时间</span>
              <span class="detail-value">{{ currentTrade.tradeTime }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">手续费</span>
              <span class="detail-value">¥{{ currentTrade.fee.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">盈亏类型</span>
              <span class="detail-value">{{ currentTrade.pnlType === 'floating' ? '浮动盈亏' : '实际盈亏' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">盈亏金额</span>
              <span class="detail-value" :class="getPnlClass(currentTrade.pnl)">¥{{ currentTrade.pnl.toLocaleString() }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">成交类型</span>
              <span class="detail-value">{{ currentTrade.tradeType === 'normal' ? '普通成交' : '对价成交' }}</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="showDetailModal = false">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.query-container {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  height: calc(100vh - 60px);
}

.filter-section {
  background: #fff;
  border-radius: 8px;
  padding: 15px;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: flex-start;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  
  &.date-range, &.price-range {
    flex-direction: row;
    align-items: center;
    gap: 8px;
    
    span {
      color: #999;
    }
  }
}

.filter-label {
  font-size: 13px;
  color: #666;
}

.filter-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  min-width: 100px;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  min-width: 120px;
}

.radio-group {
  display: flex;
  gap: 15px;
}

.filter-actions {
  display: flex;
  gap: 10px;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.table-section {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 15px;
  overflow-y: auto;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
  
  span {
    font-size: 16px;
    font-weight: 600;
  }
  
  .record-count {
    font-size: 14px;
    font-weight: 400;
    color: #999;
  }
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  min-width: 1300px;
}

.data-table th, .data-table td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.data-table th {
  background: #fafafa;
  font-weight: 600;
  cursor: pointer;
  
  &:hover {
    background: #f0f0f0;
  }
}

.clickable-row {
  cursor: pointer;
  
  &:hover {
    background: #f8f9fa;
  }
}

.link-text {
  color: #1890ff;
  cursor: pointer;
  
  &:hover {
    text-decoration: underline;
  }
}

.data-table td.profit {
  color: #f5222d;
}

.data-table td.loss {
  color: #52c41a;
}

.data-table td.neutral {
  color: #666;
}

.empty-records {
  text-align: center;
  padding: 40px;
  color: #999;
}

.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-radius: 8px;
  padding: 15px;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-info {
  font-size: 14px;
  color: #666;
}

.page-size-select {
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}

.export-section {
  display: flex;
  gap: 10px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  &.btn-sm {
    padding: 4px 10px;
    font-size: 12px;
  }
  
  &.btn-primary {
    background: #1890ff;
    color: #fff;
    
    &:hover {
      background: #40a9ff;
    }
  }
  
  &.btn-secondary {
    background: #f5f5f5;
    color: #666;
    
    &:hover {
      background: #e8e8e8;
    }
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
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
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
  font-size: 16px;
  font-weight: 600;
}

.modal-close {
  width: 28px;
  height: 28px;
  border: none;
  background: #f5f5f5;
  border-radius: 50%;
  cursor: pointer;
  font-size: 20px;
  line-height: 1;
  color: #666;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  padding: 15px 20px;
  border-top: 1px solid #eee;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px;
  background: #fafafa;
  border-radius: 4px;
}

.detail-label {
  font-size: 12px;
  color: #666;
}

.detail-value {
  font-size: 14px;
  font-weight: 500;
  
  &.profit {
    color: #f5222d;
  }
  
  &.loss {
    color: #52c41a;
  }
  
  &.neutral {
    color: #666;
  }
}
</style>