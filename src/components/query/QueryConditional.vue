<script setup lang="ts">
import { ref, computed } from 'vue'

const searchProduct = ref('')
const contractMonth = ref('')
const direction = ref('')
const offset = ref('')
const status = ref<string[]>([])
const conditionType = ref('')
const startTime = ref('')
const endTime = ref('')
const showDetailModal = ref(false)
const showConfirmModal = ref(false)
const confirmMessage = ref('')
const pendingAction = ref<(() => void) | null>(null)
const currentOrder = ref<any>(null)
const currentPage = ref(1)
const pageSize = ref(20)
const sortField = ref('createTime')
const sortOrder = ref<'asc' | 'desc'>('desc')

const statusOptions = [
  { id: 'pending', name: '未触发' },
  { id: 'triggered', name: '已触发' },
  { id: 'cancelled', name: '已撤销' },
  { id: 'expired', name: '已失效' },
  { id: 'failed', name: '触发失败' }
]

const directionOptions = [
  { id: 'buy', name: '买入' },
  { id: 'sell', name: '卖出' }
]

const offsetOptions = [
  { id: 'open', name: '开仓' },
  { id: 'close', name: '平仓' }
]

const conditionTypeOptions = [
  { id: 'price', name: '价格条件' },
  { id: 'time', name: '时间条件' }
]

const mockOrders = ref([
  {
    id: 'CDL20240115001',
    orderId: '',
    productId: 'rb2410',
    productName: '螺纹钢2410',
    contract: '2410',
    direction: 'buy' as const,
    offset: 'open' as const,
    priceType: 'limit' as const,
    price: 3750,
    quantity: 10,
    conditionType: 'price' as const,
    triggerPrice: 3750,
    triggerTime: '',
    validUntil: '2024-01-20 15:00:00',
    status: 'pending' as const,
    createTime: '2024-01-15 09:30:00',
    triggerTimeActual: '',
    remark: ''
  },
  {
    id: 'CDL20240115002',
    orderId: 'ORD20240115007',
    productId: 'sc2412',
    productName: '原油2412',
    contract: '2412',
    direction: 'sell' as const,
    offset: 'close' as const,
    priceType: 'limit' as const,
    price: 5850,
    quantity: 5,
    conditionType: 'price' as const,
    triggerPrice: 5850,
    triggerTime: '',
    validUntil: '2024-01-18 15:00:00',
    status: 'triggered' as const,
    createTime: '2024-01-15 10:00:00',
    triggerTimeActual: '2024-01-15 11:30:00',
    remark: ''
  },
  {
    id: 'CDL20240115003',
    orderId: '',
    productId: 'i2410',
    productName: '铁矿石2410',
    contract: '2410',
    direction: 'buy' as const,
    offset: 'open' as const,
    priceType: 'limit' as const,
    price: 830,
    quantity: 15,
    conditionType: 'price' as const,
    triggerPrice: 830,
    triggerTime: '',
    validUntil: '2024-01-17 15:00:00',
    status: 'cancelled' as const,
    createTime: '2024-01-15 08:00:00',
    triggerTimeActual: '',
    remark: '用户撤销'
  },
  {
    id: 'CDL20240115004',
    orderId: '',
    productId: 'zn2410',
    productName: '锌2410',
    contract: '2410',
    direction: 'sell' as const,
    offset: 'open' as const,
    priceType: 'limit' as const,
    price: 23300,
    quantity: 8,
    conditionType: 'time' as const,
    triggerPrice: undefined,
    triggerTime: '2024-01-15 14:00:00',
    validUntil: '2024-01-15 15:00:00',
    status: 'expired' as const,
    createTime: '2024-01-14 16:00:00',
    triggerTimeActual: '',
    remark: '未在有效期内触发'
  },
  {
    id: 'CDL20240115005',
    orderId: '',
    productId: 'cu2410',
    productName: '铜2410',
    contract: '2410',
    direction: 'buy' as const,
    offset: 'open' as const,
    priceType: 'limit' as const,
    price: 71500,
    quantity: 3,
    conditionType: 'price' as const,
    triggerPrice: 71500,
    triggerTime: '',
    validUntil: '2024-01-25 15:00:00',
    status: 'failed' as const,
    createTime: '2024-01-15 13:00:00',
    triggerTimeActual: '2024-01-15 13:30:00',
    remark: '触发失败'
  }
])

const filteredOrders = computed(() => {
  let result = [...mockOrders.value]
  
  if (searchProduct.value) {
    const search = searchProduct.value.toLowerCase()
    result = result.filter(o => o.productName.toLowerCase().includes(search) || o.productId.toLowerCase().includes(search))
  }
  if (contractMonth.value) {
    result = result.filter(o => o.contract === contractMonth.value)
  }
  if (direction.value) {
    result = result.filter(o => o.direction === direction.value)
  }
  if (offset.value) {
    result = result.filter(o => o.offset === offset.value)
  }
  if (status.value.length > 0) {
    result = result.filter(o => status.value.includes(o.status))
  }
  if (conditionType.value) {
    result = result.filter(o => o.conditionType === conditionType.value)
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

const totalPages = computed(() => Math.ceil(filteredOrders.value.length / pageSize.value))
const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredOrders.value.slice(start, start + pageSize.value)
})

function toggleStatus(e: Event) {
  const target = e.target as HTMLInputElement
  const value = target.value
  if (target.checked) {
    status.value.push(value)
  } else {
    status.value = status.value.filter(s => s !== value)
  }
}

function resetFilter() {
  searchProduct.value = ''
  contractMonth.value = ''
  direction.value = ''
  offset.value = ''
  status.value = []
  conditionType.value = ''
  startTime.value = ''
  endTime.value = ''
  currentPage.value = 1
}

function viewDetail(order: any) {
  currentOrder.value = order
  showDetailModal.value = true
}

function confirmCancel(order: any) {
  if (order.status !== 'pending') return
  confirmMessage.value = `确定要撤销条件单 "${order.id}" 吗？`
  pendingAction.value = () => {
    const index = mockOrders.value.findIndex(o => o.id === order.id)
    if (index !== -1) {
      mockOrders.value[index].status = 'cancelled'
    }
    alert('条件单已撤销')
  }
  showConfirmModal.value = true
}

function executePendingAction() {
  pendingAction.value?.()
  showConfirmModal.value = false
  pendingAction.value = null
}

function cancelAction() {
  showConfirmModal.value = false
  pendingAction.value = null
}

function sort(field: string) {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'desc'
  }
}

function getStatusText(status: string): string {
  const option = statusOptions.find(o => o.id === status)
  return option?.name || status
}

function getStatusClass(status: string): string {
  switch (status) {
    case 'pending': return 'status-pending'
    case 'triggered': return 'status-triggered'
    case 'cancelled': return 'status-cancelled'
    case 'expired': return 'status-expired'
    case 'failed': return 'status-failed'
    default: return ''
  }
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
          <label class="filter-label">条件类型</label>
          <select v-model="conditionType" class="filter-select">
            <option value="">全部</option>
            <option v-for="type in conditionTypeOptions" :key="type.id" :value="type.id">
              {{ type.name }}
            </option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label">条件单状态</label>
          <div class="checkbox-group">
            <label v-for="opt in statusOptions" :key="opt.id">
              <input type="checkbox" :value="opt.id" @change="toggleStatus" />
              {{ opt.name }}
            </label>
          </div>
        </div>
        <div class="filter-item date-range">
          <label class="filter-label">提交时间</label>
          <input v-model="startTime" type="datetime-local" class="filter-input" />
          <span>至</span>
          <input v-model="endTime" type="datetime-local" class="filter-input" />
        </div>
      </div>
      <div class="filter-actions">
        <button class="btn btn-primary" @click="currentPage = 1">查询</button>
        <button class="btn btn-secondary" @click="resetFilter">重置</button>
      </div>
    </div>
    
    <div class="table-section">
      <div class="section-header">
        <span>条件单记录</span>
        <span class="record-count">共 {{ filteredOrders.length }} 条记录</span>
      </div>
      
      <table class="data-table">
        <thead>
          <tr>
            <th @click="sort('id')">条件单编号</th>
            <th @click="sort('orderId')">委托编号</th>
            <th @click="sort('productId')">品种代码</th>
            <th @click="sort('productName')">品种名称</th>
            <th @click="sort('contract')">合约月份</th>
            <th @click="sort('direction')">买卖方向</th>
            <th @click="sort('offset')">开平方向</th>
            <th @click="sort('conditionType')">条件类型</th>
            <th>触发条件</th>
            <th @click="sort('price')">委托价格</th>
            <th @click="sort('quantity')">委托数量</th>
            <th @click="sort('status')">条件单状态</th>
            <th @click="sort('createTime')">提交时间</th>
            <th>触发时间</th>
            <th>失效时间</th>
            <th>备注</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in paginatedOrders" :key="order.id" @click="viewDetail(order)" class="clickable-row">
            <td>{{ order.id }}</td>
            <td>{{ order.orderId || '-' }}</td>
            <td>{{ order.productId }}</td>
            <td>{{ order.productName }}</td>
            <td>{{ order.contract }}</td>
            <td>{{ order.direction === 'buy' ? '买入' : '卖出' }}</td>
            <td>{{ order.offset === 'open' ? '开仓' : '平仓' }}</td>
            <td>{{ order.conditionType === 'price' ? '价格条件' : '时间条件' }}</td>
            <td>
              <template v-if="order.conditionType === 'price'">
                {{ order.triggerPrice }}
              </template>
              <template v-else>
                {{ order.triggerTime }}
              </template>
            </td>
            <td>{{ order.price.toFixed(2) }}</td>
            <td>{{ order.quantity }}</td>
            <td><span class="status-badge" :class="getStatusClass(order.status)">{{ getStatusText(order.status) }}</span></td>
            <td>{{ order.createTime }}</td>
            <td>{{ order.triggerTimeActual || '-' }}</td>
            <td>{{ order.validUntil }}</td>
            <td>{{ order.remark || '-' }}</td>
            <td>
              <button 
                v-if="order.status === 'pending'" 
                class="btn btn-danger btn-sm" 
                @click.stop="confirmCancel(order)"
              >
                撤销
              </button>
              <button 
                v-else 
                class="btn btn-secondary btn-sm" 
                @click.stop="viewDetail(order)"
              >
                详情
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="filteredOrders.length === 0" class="empty-records">
        <span>暂无相关条件单记录</span>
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
    
    <div v-if="showDetailModal && currentOrder" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <span>条件单详情</span>
          <button class="modal-close" @click="showDetailModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">条件单编号</span>
              <span class="detail-value">{{ currentOrder.id }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">委托编号</span>
              <span class="detail-value">{{ currentOrder.orderId || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">品种名称</span>
              <span class="detail-value">{{ currentOrder.productName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">合约月份</span>
              <span class="detail-value">{{ currentOrder.contract }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">买卖方向</span>
              <span class="detail-value">{{ currentOrder.direction === 'buy' ? '买入' : '卖出' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">开平方向</span>
              <span class="detail-value">{{ currentOrder.offset === 'open' ? '开仓' : '平仓' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">条件类型</span>
              <span class="detail-value">{{ currentOrder.conditionType === 'price' ? '价格条件' : '时间条件' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">触发条件</span>
              <span class="detail-value">
                <template v-if="currentOrder.conditionType === 'price'">
                  价格触发: {{ currentOrder.triggerPrice }}
                </template>
                <template v-else>
                  时间触发: {{ currentOrder.triggerTime }}
                </template>
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">委托价格</span>
              <span class="detail-value">{{ currentOrder.price.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">委托数量</span>
              <span class="detail-value">{{ currentOrder.quantity }} 手</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">条件单状态</span>
              <span class="detail-value"><span class="status-badge" :class="getStatusClass(currentOrder.status)">{{ getStatusText(currentOrder.status) }}</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">提交时间</span>
              <span class="detail-value">{{ currentOrder.createTime }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">触发时间</span>
              <span class="detail-value">{{ currentOrder.triggerTimeActual || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">失效时间</span>
              <span class="detail-value">{{ currentOrder.validUntil }}</span>
            </div>
            <div class="detail-item full-width">
              <span class="detail-label">备注</span>
              <span class="detail-value">{{ currentOrder.remark || '无' }}</span>
            </div>
          </div>
          <div v-if="currentOrder.status === 'triggered'" class="trigger-logs">
            <div class="section-title">触发日志</div>
            <div class="log-item">
              <span class="log-time">{{ currentOrder.triggerTimeActual }}</span>
              <span class="log-content">条件触发成功，委托已提交</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="showDetailModal = false">关闭</button>
        </div>
      </div>
    </div>
    
    <div v-if="showConfirmModal" class="modal-overlay">
      <div class="modal-content confirm-modal">
        <div class="modal-header">
          <span>确认操作</span>
        </div>
        <div class="modal-body">
          <p>{{ confirmMessage }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="cancelAction">取消</button>
          <button class="btn btn-danger" @click="executePendingAction">确定</button>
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
  
  &.date-range {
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
  min-width: 120px;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  min-width: 120px;
}

.radio-group, .checkbox-group {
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
  min-width: 1400px;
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

.status-badge {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 12px;
  
  &.status-pending {
    background: #e6f7ff;
    color: #1890ff;
  }
  
  &.status-triggered {
    background: #f6ffed;
    color: #52c41a;
  }
  
  &.status-cancelled {
    background: #f5f5f5;
    color: #666;
  }
  
  &.status-expired {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  &.status-failed {
    background: #fff2e8;
    color: #ff4d4f;
  }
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
  
  &.btn-danger {
    background: #ff4d4f;
    color: #fff;
    
    &:hover {
      background: #ff7875;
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
  
  &.confirm-modal {
    max-width: 400px;
  }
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
  gap: 10px;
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
  
  &.full-width {
    grid-column: span 2;
  }
}

.detail-label {
  font-size: 12px;
  color: #666;
}

.detail-value {
  font-size: 14px;
  font-weight: 500;
}

.trigger-logs {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 15px;
}

.log-item {
  display: flex;
  gap: 15px;
  padding: 10px;
  background: #fafafa;
  border-radius: 4px;
  margin-bottom: 10px;
}

.log-time {
  font-size: 13px;
  color: #999;
  min-width: 120px;
}

.log-content {
  font-size: 13px;
}
</style>