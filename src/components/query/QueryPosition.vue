<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTradeStore } from '../../stores/trade'

const tradeStore = useTradeStore()

const searchProduct = ref('')
const contractMonth = ref('')
const direction = ref('')
const positionStatus = ref('')
const showDetailModal = ref(false)
const currentPosition = ref<any>(null)
const currentPage = ref(1)
const pageSize = ref(20)
const sortField = ref('productId')
const sortOrder = ref<'asc' | 'desc'>('desc')

const directionOptions = [
  { id: 'long', name: '多单' },
  { id: 'short', name: '空单' }
]

const statusOptions = [
  { id: 'normal', name: '正常' },
  { id: 'frozen', name: '冻结' }
]

const filteredPositions = computed(() => {
  let result = [...tradeStore.positions]
  
  if (searchProduct.value) {
    const search = searchProduct.value.toLowerCase()
    result = result.filter(p => p.productName.toLowerCase().includes(search) || p.productId.toLowerCase().includes(search))
  }
  if (contractMonth.value) {
    result = result.filter(p => p.contract === contractMonth.value)
  }
  if (direction.value) {
    result = result.filter(p => p.direction === direction.value)
  }
  if (positionStatus.value) {
    result = result.filter(() => true)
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

const summaryStats = computed(() => {
  const positions = filteredPositions.value
  return {
    totalQuantity: positions.reduce((sum, p) => sum + p.quantity, 0),
    totalFloatingPnL: positions.reduce((sum, p) => sum + p.floatingPnL, 0),
    totalPositionPnL: positions.reduce((sum, p) => sum + p.positionPnL, 0),
    totalMargin: positions.reduce((sum, p) => sum + p.margin, 0)
  }
})

const totalPages = computed(() => Math.ceil(filteredPositions.value.length / pageSize.value))
const paginatedPositions = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredPositions.value.slice(start, start + pageSize.value)
})

function resetFilter() {
  searchProduct.value = ''
  contractMonth.value = ''
  direction.value = ''
  positionStatus.value = ''
  currentPage.value = 1
}

function viewDetail(position: any) {
  currentPosition.value = position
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

function getDirectionIcon(direction: string): string {
  return direction === 'long' ? '↑' : '↓'
}

function getDirectionClass(direction: string): string {
  return direction === 'long' ? 'direction-long' : 'direction-short'
}

function getPnlClass(pnl: number): string {
  if (pnl > 0) return 'profit'
  if (pnl < 0) return 'loss'
  return 'neutral'
}

function exportData(format: string) {
  alert(`${format}格式数据导出成功`)
}
</script>

<template>
  <div class="query-container">
    <div class="filter-section">
      <div class="filter-row">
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
          <label class="filter-label">持仓方向</label>
          <div class="radio-group">
            <label v-for="opt in directionOptions" :key="opt.id">
              <input type="radio" :value="opt.id" v-model="direction" />
              {{ opt.name }}
            </label>
          </div>
        </div>
        <div class="filter-item">
          <label class="filter-label">持仓状态</label>
          <select v-model="positionStatus" class="filter-select">
            <option value="">全部</option>
            <option v-for="status in statusOptions" :key="status.id" :value="status.id">
              {{ status.name }}
            </option>
          </select>
        </div>
      </div>
      <div class="filter-actions">
        <button class="btn btn-primary" @click="currentPage = 1">查询</button>
        <button class="btn btn-secondary" @click="resetFilter">重置</button>
      </div>
    </div>
    
    <div class="summary-section">
      <div class="summary-card">
        <div class="summary-label">总持仓数量</div>
        <div class="summary-value">{{ summaryStats.totalQuantity }} 手</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">总浮动盈亏</div>
        <div class="summary-value" :class="getPnlClass(summaryStats.totalFloatingPnL)">
          ¥{{ summaryStats.totalFloatingPnL.toLocaleString() }}
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-label">总持仓盈亏</div>
        <div class="summary-value" :class="getPnlClass(summaryStats.totalPositionPnL)">
          ¥{{ summaryStats.totalPositionPnL.toLocaleString() }}
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-label">总保证金占用</div>
        <div class="summary-value">¥{{ summaryStats.totalMargin.toLocaleString() }}</div>
      </div>
    </div>
    
    <div class="table-section">
      <div class="section-header">
        <span>持仓记录</span>
        <span class="record-count">共 {{ filteredPositions.length }} 条记录</span>
      </div>
      
      <table class="data-table">
        <thead>
          <tr>
            <th @click="sort('productId')">品种代码</th>
            <th @click="sort('productName')">品种名称</th>
            <th @click="sort('contract')">合约月份</th>
            <th @click="sort('direction')">持仓方向</th>
            <th @click="sort('quantity')">持仓数量</th>
            <th @click="sort('availableQuantity')">可用数量</th>
            <th @click="sort('openPrice')">开仓均价</th>
            <th @click="sort('currentPrice')">最新价</th>
            <th @click="sort('floatingPnL')">浮动盈亏</th>
            <th @click="sort('positionPnL')">持仓盈亏</th>
            <th @click="sort('margin')">保证金占用</th>
            <th>持仓编号</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="position in paginatedPositions" :key="position.productId" @click="viewDetail(position)" class="clickable-row">
            <td>{{ position.productId }}</td>
            <td>{{ position.productName }}</td>
            <td>{{ position.contract }}</td>
            <td>
              <span class="direction-badge" :class="getDirectionClass(position.direction)">
                <span class="direction-icon">{{ getDirectionIcon(position.direction) }}</span>
                {{ position.direction === 'long' ? '多单' : '空单' }}
              </span>
            </td>
            <td>{{ position.quantity }}</td>
            <td>{{ position.availableQuantity }}</td>
            <td>{{ position.openPrice.toFixed(2) }}</td>
            <td>{{ position.currentPrice.toFixed(2) }}</td>
            <td :class="getPnlClass(position.floatingPnL)">¥{{ position.floatingPnL.toLocaleString() }}</td>
            <td :class="getPnlClass(position.positionPnL)">¥{{ position.positionPnL.toLocaleString() }}</td>
            <td>¥{{ position.margin.toLocaleString() }}</td>
            <td>{{ position.productId }}-{{ position.contract }}</td>
            <td><button class="btn btn-secondary btn-sm" @click.stop="viewDetail(position)">详情</button></td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="filteredPositions.length === 0" class="empty-records">
        <span>暂无持仓记录</span>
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
    
    <div v-if="showDetailModal && currentPosition" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <span>持仓详情</span>
          <button class="modal-close" @click="showDetailModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">品种名称</span>
              <span class="detail-value">{{ currentPosition.productName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">合约月份</span>
              <span class="detail-value">{{ currentPosition.contract }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">持仓方向</span>
              <span class="detail-value">
                <span class="direction-badge" :class="getDirectionClass(currentPosition.direction)">
                  <span class="direction-icon">{{ getDirectionIcon(currentPosition.direction) }}</span>
                  {{ currentPosition.direction === 'long' ? '多单' : '空单' }}
                </span>
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">持仓数量</span>
              <span class="detail-value">{{ currentPosition.quantity }} 手</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">可用数量</span>
              <span class="detail-value">{{ currentPosition.availableQuantity }} 手</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">开仓均价</span>
              <span class="detail-value">{{ currentPosition.openPrice.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">最新价</span>
              <span class="detail-value">{{ currentPosition.currentPrice.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">浮动盈亏</span>
              <span class="detail-value" :class="getPnlClass(currentPosition.floatingPnL)">¥{{ currentPosition.floatingPnL.toLocaleString() }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">持仓盈亏</span>
              <span class="detail-value" :class="getPnlClass(currentPosition.positionPnL)">¥{{ currentPosition.positionPnL.toLocaleString() }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">保证金占用</span>
              <span class="detail-value">¥{{ currentPosition.margin.toLocaleString() }}</span>
            </div>
          </div>
          <div class="open-records">
            <div class="section-title">开仓记录</div>
            <table class="detail-table">
              <thead>
                <tr>
                  <th>开仓时间</th>
                  <th>开仓价格</th>
                  <th>开仓数量</th>
                  <th>成交编号</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>2024-01-15 09:30:00</td>
                  <td>{{ currentPosition.openPrice.toFixed(2) }}</td>
                  <td>{{ currentPosition.quantity }}</td>
                  <td>TRD20240115001</td>
                </tr>
              </tbody>
            </table>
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
  min-width: 150px;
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

.summary-section {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.summary-card {
  flex: 1;
  min-width: 150px;
  background: #fff;
  border-radius: 8px;
  padding: 15px;
  text-align: center;
}

.summary-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 20px;
  font-weight: 600;
  
  &.profit {
    color: #f5222d;
  }
  
  &.loss {
    color: #52c41a;
  }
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
  min-width: 1200px;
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

.direction-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 13px;
  
  &.direction-long {
    background: #fff2f0;
    color: #f5222d;
  }
  
  &.direction-short {
    background: #f6ffed;
    color: #52c41a;
  }
}

.direction-icon {
  font-size: 14px;
  font-weight: bold;
}

.data-table td.profit {
  color: #f5222d;
}

.data-table td.loss {
  color: #52c41a;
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
}

.open-records {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 15px;
}

.detail-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.detail-table th, .detail-table td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.detail-table th {
  background: #fafafa;
  font-weight: 600;
}
</style>