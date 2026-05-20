<script setup lang="ts">
import { ref, computed } from 'vue'
import { useMarketStore } from '@/stores/market'
import { useTradeStore } from '@/stores/trade'
import { Delete } from '@element-plus/icons-vue'

const marketStore = useMarketStore()
const tradeStore = useTradeStore()

const searchText = ref('')
const selectedExchange = ref('')
const selectedProductId = ref('')
const selectedContractMonth = ref('')

const direction = ref<'buy' | 'sell'>('buy')
const offset = ref<'open' | 'close'>('open')
const priceType = ref<'limit' | 'market'>('limit')
const price = ref('')
const quantity = ref('')

const conditionType = ref<'price' | 'time'>('price')
const triggerPrice = ref('')
const triggerTime = ref('')
const validUntil = ref('today')
const customValidUntil = ref('')

const statusFilter = ref<'all' | 'pending' | 'triggered'>('all')

const showOrderDetail = ref(false)
const currentOrderDetail = ref<(typeof tradeStore.conditionalOrders)[0] | null>(null)

const showConfirmModal = ref(false)
const confirmMessage = ref('')
const pendingAction = ref<(() => void) | null>(null)

const filteredProducts = computed(() => {
  let products = marketStore.products
  if (selectedExchange.value) {
    products = products.filter(p => p.exchange === selectedExchange.value)
  }
  if (searchText.value) {
    const text = searchText.value.toLowerCase()
    products = products.filter(p => 
      p.id.toLowerCase().includes(text) || p.name.toLowerCase().includes(text)
    )
  }
  return products
})

const groupedProducts = computed(() => {
  const groups: Record<string, typeof marketStore.products> = {}
  filteredProducts.value.forEach(p => {
    if (!groups[p.exchange]) {
      groups[p.exchange] = []
    }
    groups[p.exchange].push(p)
  })
  return groups
})

const selectedProduct = computed(() => {
  return marketStore.getProductById(selectedProductId.value)
})

const filteredConditionalOrders = computed(() => {
  return tradeStore.conditionalOrders.filter(order => {
    if (statusFilter.value === 'pending') {
      return order.status === 'pending'
    }
    if (statusFilter.value === 'triggered') {
      return order.status === 'triggered'
    }
    return true
  })
})

const contractMonths = computed(() => {
  if (!selectedProduct.value?.contracts) return []
  return selectedProduct.value.contracts.map(c => c.month)
})

function selectProduct(productId: string) {
  selectedProductId.value = productId
  const product = marketStore.getProductById(productId)
  if (product && product.contracts && product.contracts.length > 0) {
    selectedContractMonth.value = product.contracts[0].month
  }
  const marketData = marketStore.getMarketData(productId)
  if (marketData) {
    price.value = marketData.lastPrice.toString()
  }
}

function getMarketPrice(productId: string): number {
  const data = marketStore.getMarketData(productId)
  return data?.lastPrice || 0
}

function getStatusText(status: string): string {
  const map: Record<string, string> = {
    pending: '未触发',
    triggered: '已触发',
    cancelled: '已撤销',
    expired: '已失效'
  }
  return map[status] || status
}

function getStatusClass(status: string): string {
  const map: Record<string, string> = {
    pending: 'status-pending',
    triggered: 'status-triggered',
    cancelled: 'status-cancelled',
    expired: 'status-expired'
  }
  return map[status] || ''
}

function validateConditionalOrder(): string {
  if (!selectedProductId.value) return '请选择品种'
  if (!quantity.value || parseInt(quantity.value) <= 0) return '请填写委托数量'
  
  const qty = parseInt(quantity.value)
  const product = selectedProduct.value
  if (product && product.minLot && qty % product.minLot !== 0) {
    return `委托数量需为${product.minLot}的整数倍`
  }
  
  if (priceType.value === 'limit') {
    if (!price.value || parseFloat(price.value) <= 0) return '请填写委托价格'
  }
  
  if (conditionType.value === 'price') {
    if (!triggerPrice.value || parseFloat(triggerPrice.value) <= 0) return '请填写触发价格'
  } else {
    if (!triggerTime.value) return '请选择触发时间'
  }
  
  if (validUntil.value === 'custom' && !customValidUntil.value) {
    return '请选择自定义有效期'
  }
  
  return ''
}

function getValidUntilDate(): string {
  if (validUntil.value === 'today') {
    return new Date().toLocaleDateString('zh-CN')
  } else if (validUntil.value === '7days') {
    const date = new Date()
    date.setDate(date.getDate() + 7)
    return date.toLocaleDateString('zh-CN')
  } else {
    return customValidUntil.value
  }
}

function submitConditionalOrder() {
  const error = validateConditionalOrder()
  if (error) {
    alert(error)
    return
  }

  confirmMessage.value = '确认提交该条件单吗？'
  pendingAction.value = () => doSubmitConditionalOrder()
  showConfirmModal.value = true
}

function doSubmitConditionalOrder() {
  const contracts = selectedProduct.value?.contracts || []
  const orderPrice = priceType.value === 'market' ? 0 : parseFloat(price.value)
  const success = tradeStore.submitConditionalOrder({
    productId: selectedProductId.value,
    productName: selectedProduct.value!.name,
    contract: contracts.length > 0 ? contracts[0].month : '',
    direction: direction.value,
    offset: offset.value,
    priceType: priceType.value,
    price: orderPrice,
    quantity: parseInt(quantity.value),
    conditionType: conditionType.value,
    triggerType: conditionType.value,
    triggerPrice: conditionType.value === 'price' ? parseFloat(triggerPrice.value) : 0,
    orderPrice,
    triggerTime: conditionType.value === 'time' ? triggerTime.value : '',
    validUntil: getValidUntilDate()
  })
  
  if (success) {
    alert('条件单提交成功')
    resetForm()
  } else {
    alert('条件单提交失败')
  }
}

function confirmAction() {
  pendingAction.value?.()
  showConfirmModal.value = false
  pendingAction.value = null
}

function cancelConditionalOrder(orderId: string) {
  confirmMessage.value = '确定要撤销该条件单吗？'
  pendingAction.value = () => {
    const success = tradeStore.cancelConditionalOrder(orderId)
    if (success) {
      alert('条件单撤销成功')
    } else {
      alert('条件单撤销失败')
    }
  }
  showConfirmModal.value = true
}

function viewOrderDetail(order: (typeof tradeStore.conditionalOrders)[0]) {
  currentOrderDetail.value = order
  showOrderDetail.value = true
}

function resetForm() {
  selectedProductId.value = ''
  direction.value = 'buy'
  offset.value = 'open'
  priceType.value = 'limit'
  price.value = ''
  quantity.value = ''
  conditionType.value = 'price'
  triggerPrice.value = ''
  triggerTime.value = ''
  validUntil.value = 'today'
  customValidUntil.value = ''
}
</script>

<template>
  <div class="trade-conditional-container">
    <div class="order-left">
      <div class="section-header">
        <span>品种选择</span>
      </div>
      <div class="search-box">
        <input 
          v-model="searchText" 
          type="text" 
          placeholder="搜索品种代码/名称"
          class="search-input"
        />
      </div>
      <div class="exchange-filter">
        <select v-model="selectedExchange" class="exchange-select">
          <option value="">全部交易所</option>
          <option v-for="exchange in marketStore.exchanges" :key="exchange.toString()" :value="exchange">
            {{ typeof exchange === 'object' ? exchange.name : exchange }}
          </option>
        </select>
      </div>
      <div class="product-list">
        <div 
          v-for="(products, exchange) in groupedProducts" 
          :key="exchange" 
          class="product-group"
        >
          <div class="group-title">{{ exchange }}</div>
          <div 
            v-for="product in products" 
            :key="product.id"
            class="product-item"
            :class="{ selected: selectedProductId === product.id }"
            @click="selectProduct(product.id)"
          >
            <span class="product-id">{{ product.id }}</span>
            <span class="product-name">{{ product.name }}</span>
            <span class="product-price" :class="getMarketPrice(product.id) >= 0 ? 'price-up' : 'price-down'">
              {{ getMarketPrice(product.id).toFixed(2) }}
            </span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="order-center">
      <div class="section-header">
        <span>条件单表单</span>
      </div>
      <div class="form-container">
        <div class="form-row">
          <label class="form-label">品种</label>
          <input 
            :value="selectedProduct?.name" 
            type="text" 
            readonly 
            class="form-input"
            :class="{ 'input-empty': !selectedProduct }"
          />
        </div>
        
        <div class="form-row">
          <label class="form-label">合约月份</label>
          <select v-model="selectedContractMonth" class="form-select">
            <option v-for="month in contractMonths" :key="month" :value="month">
              {{ month }}
            </option>
          </select>
        </div>
        
        <div class="form-row">
          <label class="form-label">买卖方向</label>
          <div class="radio-group">
            <label class="radio-label">
              <input type="radio" v-model="direction" value="buy" />
              <span>买入</span>
            </label>
            <label class="radio-label">
              <input type="radio" v-model="direction" value="sell" />
              <span>卖出</span>
            </label>
          </div>
        </div>
        
        <div class="form-row">
          <label class="form-label">开平方向</label>
          <div class="radio-group">
            <label class="radio-label">
              <input type="radio" v-model="offset" value="open" />
              <span>开仓</span>
            </label>
            <label class="radio-label">
              <input type="radio" v-model="offset" value="close" />
              <span>平仓</span>
            </label>
          </div>
        </div>
        
        <div class="form-row">
          <label class="form-label">价格类型</label>
          <div class="radio-group">
            <label class="radio-label">
              <input type="radio" v-model="priceType" value="limit" />
              <span>限价</span>
            </label>
            <label class="radio-label">
              <input type="radio" v-model="priceType" value="market" />
              <span>市价</span>
            </label>
          </div>
        </div>
        
        <div class="form-row">
          <label class="form-label">委托价格</label>
          <input 
            v-model="price" 
            type="number" 
            class="form-input"
            :disabled="priceType === 'market'"
            :class="{ 'input-disabled': priceType === 'market' }"
          />
        </div>
        
        <div class="form-row">
          <label class="form-label">委托数量（手）</label>
          <input 
            v-model="quantity" 
            type="number" 
            class="form-input"
            :placeholder="selectedProduct ? `最小${selectedProduct.minLot}手` : ''"
          />
        </div>
        
        <div class="condition-section">
          <div class="section-title">条件设置</div>
          
          <div class="form-row">
            <label class="form-label">条件类型</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" v-model="conditionType" value="price" />
                <span>价格条件</span>
              </label>
              <label class="radio-label">
                <input type="radio" v-model="conditionType" value="time" />
                <span>时间条件</span>
              </label>
            </div>
          </div>
          
          <div class="form-row" v-if="conditionType === 'price'">
            <label class="form-label">触发价格</label>
            <input 
              v-model="triggerPrice" 
              type="number" 
              class="form-input"
            />
          </div>
          
          <div class="form-row" v-else>
            <label class="form-label">触发时间</label>
            <input 
              v-model="triggerTime" 
              type="datetime-local" 
              class="form-input"
            />
          </div>
          
          <div class="form-row">
            <label class="form-label">有效期</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" v-model="validUntil" value="today" />
                <span>当日有效</span>
              </label>
              <label class="radio-label">
                <input type="radio" v-model="validUntil" value="7days" />
                <span>7日内有效</span>
              </label>
              <label class="radio-label">
                <input type="radio" v-model="validUntil" value="custom" />
                <span>自定义</span>
              </label>
            </div>
          </div>
          
          <div class="form-row" v-if="validUntil === 'custom'">
            <label class="form-label">自定义有效期</label>
            <input 
              v-model="customValidUntil" 
              type="date" 
              class="form-input"
            />
          </div>
        </div>
        
        <div class="form-actions">
          <button class="btn btn-primary" @click="submitConditionalOrder">提交条件单</button>
          <button class="btn btn-secondary" @click="resetForm">重置</button>
          <button 
            class="btn btn-danger" 
            :disabled="tradeStore.pendingConditionalOrders.length === 0"
            @click="() => { if (tradeStore.pendingConditionalOrders.length > 0) cancelConditionalOrder(tradeStore.pendingConditionalOrders[0].id) }"
          >
            撤销条件单
          </button>
        </div>
      </div>
    </div>
    
    <div class="order-right">
      <div class="section-header">
        <span>条件单记录</span>
        <select v-model="statusFilter" class="status-filter">
          <option value="all">全部</option>
          <option value="pending">未触发</option>
          <option value="triggered">已触发</option>
        </select>
      </div>
      <div class="order-list">
        <div class="order-header">
          <span>条件单编号</span>
          <span>品种</span>
          <span>买卖</span>
          <span>开平</span>
          <span>价格</span>
          <span>数量</span>
          <span>条件类型</span>
          <span>触发值</span>
          <span>状态</span>
          <span>操作</span>
        </div>
        <div 
          v-for="order in filteredConditionalOrders" 
          :key="order.id" 
          class="order-item"
        >
          <span class="order-id">{{ order.id.slice(0, 8) }}</span>
          <span>{{ order.productName }}</span>
          <span :class="order.direction === 'buy' ? 'text-red' : 'text-green'">
            {{ order.direction === 'buy' ? '买入' : '卖出' }}
          </span>
          <span>{{ order.offset === 'open' ? '开仓' : '平仓' }}</span>
          <span>{{ order.priceType === 'market' ? '市价' : (order.price || 0).toFixed(2) }}</span>
          <span>{{ order.quantity }}</span>
          <span>{{ order.conditionType === 'price' ? '价格条件' : '时间条件' }}</span>
          <span>{{ order.conditionType === 'price' ? order.triggerPrice?.toFixed(2) : order.triggerTime }}</span>
          <span :class="getStatusClass(order.status)">{{ getStatusText(order.status) }}</span>
          <span class="order-actions">
            <button 
              class="action-btn" 
              @click="viewOrderDetail(order)"
              title="查看详情"
            >
              <Eye class="icon" />
            </button>
            <button 
              v-if="order.status === 'pending'"
              class="action-btn" 
              @click="cancelConditionalOrder(order.id)"
              title="撤销"
            >
              <Delete class="icon" />
            </button>
          </span>
        </div>
        <div v-if="filteredConditionalOrders.length === 0" class="empty-list">
          暂无条件单记录
        </div>
      </div>
    </div>
    
    <div v-if="showOrderDetail" class="modal-overlay" @click="showOrderDetail = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span>条件单详情</span>
          <button class="close-btn" @click="showOrderDetail = false">×</button>
        </div>
        <div class="modal-body" v-if="currentOrderDetail">
          <div class="detail-row">
            <label>条件单编号</label>
            <span>{{ currentOrderDetail.id }}</span>
          </div>
          <div class="detail-row">
            <label>品种</label>
            <span>{{ currentOrderDetail.productName }}</span>
          </div>
          <div class="detail-row">
            <label>合约</label>
            <span>{{ currentOrderDetail.contract }}</span>
          </div>
          <div class="detail-row">
            <label>买卖方向</label>
            <span>{{ currentOrderDetail.direction === 'buy' ? '买入' : '卖出' }}</span>
          </div>
          <div class="detail-row">
            <label>开平方向</label>
            <span>{{ currentOrderDetail.offset === 'open' ? '开仓' : '平仓' }}</span>
          </div>
          <div class="detail-row">
            <label>价格类型</label>
            <span>{{ currentOrderDetail.priceType === 'limit' ? '限价' : '市价' }}</span>
          </div>
          <div class="detail-row">
            <label>委托价格</label>
            <span>{{ currentOrderDetail.priceType === 'market' ? '市价' : (currentOrderDetail.price || 0).toFixed(2) }}</span>
          </div>
          <div class="detail-row">
            <label>委托数量</label>
            <span>{{ currentOrderDetail.quantity }}手</span>
          </div>
          <div class="detail-row">
            <label>条件类型</label>
            <span>{{ currentOrderDetail.conditionType === 'price' ? '价格条件' : '时间条件' }}</span>
          </div>
          <div class="detail-row">
            <label>触发条件</label>
            <span>{{ currentOrderDetail.conditionType === 'price' ? `价格达到 ${currentOrderDetail.triggerPrice}` : `时间达到 ${currentOrderDetail.triggerTime}` }}</span>
          </div>
          <div class="detail-row">
            <label>有效期</label>
            <span>{{ currentOrderDetail.validUntil }}</span>
          </div>
          <div class="detail-row">
            <label>条件单状态</label>
            <span :class="getStatusClass(currentOrderDetail.status)">{{ getStatusText(currentOrderDetail.status) }}</span>
          </div>
          <div class="detail-row">
            <label>提交时间</label>
            <span>{{ currentOrderDetail.createTime }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <div v-if="showConfirmModal" class="modal-overlay" @click="showConfirmModal = false">
      <div class="modal-content confirm-modal" @click.stop>
        <div class="modal-header">
          <span>确认操作</span>
          <button class="close-btn" @click="showConfirmModal = false">×</button>
        </div>
        <div class="modal-body">
          <p>{{ confirmMessage }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showConfirmModal = false">取消</button>
          <button class="btn btn-primary" @click="confirmAction">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.trade-conditional-container {
  display: flex;
  height: 100%;
  gap: 16px;
}

.order-left {
  width: 280px;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.order-center {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
}

.order-right {
  width: 500px;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
  margin-bottom: 12px;
}

.search-box {
  margin-bottom: 12px;
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}

.exchange-filter {
  margin-bottom: 12px;
}

.exchange-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}

.product-list {
  flex: 1;
  overflow-y: auto;
}

.product-group {
  margin-bottom: 12px;
}

.group-title {
  font-size: 12px;
  color: #999;
  padding: 4px 8px;
  background: #f5f5f5;
  border-radius: 4px;
  margin-bottom: 4px;
}

.product-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: #f5f5f5;
  }
  
  &.selected {
    background: #e6f7ff;
    border: 1px solid #91d5ff;
  }
}

.product-id {
  font-size: 13px;
  font-weight: 500;
  color: #333;
}

.product-name {
  font-size: 12px;
  color: #666;
  flex: 1;
  text-align: center;
}

.product-price {
  font-size: 13px;
  font-weight: 500;
  
  &.price-up {
    color: #ff4d4f;
  }
  
  &.price-down {
    color: #52c41a;
  }
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.form-label {
  width: 110px;
  font-size: 13px;
  color: #666;
  text-align: right;
}

.form-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  
  &.input-empty {
    background: #fafafa;
    color: #ccc;
  }
  
  &.input-disabled {
    background: #f5f5f5;
    color: #999;
  }
}

.form-select {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}

.radio-group {
  display: flex;
  gap: 16px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #333;
  
  input {
    margin: 0;
  }
}

.condition-section {
  background: #f9f9f9;
  padding: 12px;
  border-radius: 8px;
  margin-top: 8px;
}

.section-title {
  font-weight: bold;
  font-size: 13px;
  color: #333;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 16px;
}

.btn {
  padding: 8px 24px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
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
    
    &:hover:not(:disabled) {
      background: #ff7875;
    }
    
    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}

.status-filter {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
}

.order-list {
  flex: 1;
  overflow-y: auto;
}

.order-header {
  display: grid;
  grid-template-columns: 60px 70px 40px 40px 60px 40px 70px 80px 60px 40px;
  font-size: 12px;
  color: #999;
  padding: 8px;
  background: #f5f5f5;
  border-radius: 4px;
  margin-bottom: 4px;
}

.order-item {
  display: grid;
  grid-template-columns: 60px 70px 40px 40px 60px 40px 70px 80px 60px 40px;
  font-size: 12px;
  padding: 8px;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
  
  &:hover {
    background: #fafafa;
  }
}

.order-id {
  font-family: monospace;
  font-size: 11px;
}

.text-red {
  color: #ff4d4f;
}

.text-green {
  color: #52c41a;
}

.status-pending {
  color: #faad14;
}

.status-triggered {
  color: #1890ff;
}

.status-cancelled {
  color: #999;
}

.status-expired {
  color: #d9d9d9;
}

.order-actions {
  display: flex;
  gap: 4px;
}

.action-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #e8e8e8;
  }
  
  .icon {
    width: 14px;
    height: 14px;
  }
}

.empty-list {
  text-align: center;
  color: #999;
  padding: 40px;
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
  width: 450px;
  max-height: 80vh;
  overflow-y: auto;
  
  &.confirm-modal {
    width: 350px;
  }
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
  padding: 16px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  
  label {
    color: #999;
    font-size: 13px;
  }
  
  span {
    font-size: 13px;
    color: #333;
  }
}

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 16px;
  border-top: 1px solid #eee;
}
</style>