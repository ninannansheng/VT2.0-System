<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useMarketStore } from '@/stores/market'
import { useTradeStore } from '@/stores/trade'
import { Delete, Search } from '@element-plus/icons-vue'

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

const statusFilter = ref<'all' | 'pending' | 'filled'>('all')

const showOrderDetail = ref(false)
const currentOrderDetail = ref<(typeof tradeStore.orders)[0] | null>(null)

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

const marketData = computed(() => {
  return marketStore.getMarketData(selectedProductId.value)
})

const tickData = computed(() => {
  if (!marketData.value) return null
  const basePrice = marketData.value.lastPrice
  const asks = []
  const bids = []
  for (let i = 1; i <= 5; i++) {
    asks.push({ price: basePrice + i * 0.5, volume: Math.floor(Math.random() * 500) + 100 })
    bids.push({ price: basePrice - i * 0.5, volume: Math.floor(Math.random() * 500) + 100 })
  }
  return { asks, bids }
})

const filteredOrders = computed(() => {
  return tradeStore.orders.filter(order => {
    if (statusFilter.value === 'pending') {
      return order.status === 'pending' || order.status === 'partial'
    }
    if (statusFilter.value === 'filled') {
      return order.status === 'filled'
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
    const data = marketStore.getMarketData(productId)
    if (data) {
      price.value = data.lastPrice.toString()
    }
  }
}

function getMarketPrice(productId: string): number {
  const data = marketStore.getMarketData(productId)
  return data?.lastPrice || 0
}

function getStatusText(status: string): string {
  const map: Record<string, string> = {
    pending: '未成交',
    partial: '部分成交',
    filled: '全部成交',
    cancelled: '已撤单'
  }
  return map[status] || status
}

function getStatusClass(status: string): string {
  const map: Record<string, string> = {
    pending: 'status-pending',
    partial: 'status-partial',
    filled: 'status-filled',
    cancelled: 'status-cancelled'
  }
  return map[status] || ''
}

function validateOrder(): string {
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
  
  return ''
}

function submitOrder() {
  const error = validateOrder()
  if (error) {
    alert(error)
    return
  }

  const qty = parseInt(quantity.value)
  
  if (qty > 100) {
    confirmMessage.value = `您当前委托数量为${qty}，确认下单？`
    pendingAction.value = () => doSubmitOrder()
    showConfirmModal.value = true
    return
  }
  
  if (priceType.value === 'market') {
    confirmMessage.value = '市价下单可能存在滑点风险，确认下单？'
    pendingAction.value = () => doSubmitOrder()
    showConfirmModal.value = true
    return
  }
  
  doSubmitOrder()
}

function doSubmitOrder() {
  const contracts = selectedProduct.value?.contracts || []
  const success = tradeStore.submitOrder({
    productId: selectedProductId.value,
    productName: selectedProduct.value!.name,
    contract: contracts.length > 0 ? contracts[0].month : '',
    direction: direction.value,
    offset: offset.value,
    priceType: priceType.value,
    price: priceType.value === 'market' ? 0 : parseFloat(price.value),
    quantity: parseInt(quantity.value)
  })
  
  if (success) {
    alert('委托提交成功')
    resetForm()
  } else {
    alert('委托提交失败')
  }
}

function confirmAction() {
  pendingAction.value?.()
  showConfirmModal.value = false
  pendingAction.value = null
}

function cancelOrder(orderId: string) {
  confirmMessage.value = '确定要撤销该委托吗？'
  pendingAction.value = () => {
    const success = tradeStore.cancelOrder(orderId)
    if (success) {
      alert('撤单成功')
    } else {
      alert('撤单失败')
    }
  }
  showConfirmModal.value = true
}

function viewOrderDetail(order: (typeof tradeStore.orders)[0]) {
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
  <div class="trade-order-container">
    <div class="top-section">
      <div class="left-panel">
        <div class="panel product-panel">
          <div class="section-header">
            <span>品种搜索选择</span>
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
        
        <div class="panel order-form-panel">
          <div class="section-header">
            <span>下单表单</span>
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
            
            <div class="form-actions">
              <button class="btn btn-primary" @click="submitOrder">下单</button>
              <button class="btn btn-secondary" @click="resetForm">重置</button>
              <button 
                class="btn btn-danger" 
                :disabled="tradeStore.unFilledOrders.length === 0"
                @click="() => { if (tradeStore.unFilledOrders.length > 0) cancelOrder(tradeStore.unFilledOrders[0].id) }"
              >
                撤单
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="right-panel">
        <div class="panel market-panel">
          <div class="section-header">
            <span>盘口信息</span>
            <span class="product-info">{{ selectedProduct?.id || '--' }} {{ selectedProduct?.name || '请选择品种' }}</span>
          </div>
          
          <div v-if="marketData" class="market-data">
            <div class="price-section">
              <div class="current-price" :class="marketData.change >= 0 ? 'price-up' : 'price-down'">
                {{ marketData.lastPrice.toFixed(2) }}
              </div>
              <div class="price-change" :class="marketData.change >= 0 ? 'text-red' : 'text-green'">
                {{ marketData.change >= 0 ? '+' : '' }}{{ marketData.change.toFixed(2) }}
                ({{ marketData.change >= 0 ? '+' : '' }}{{ marketData.changePercent.toFixed(2) }}%)
              </div>
            </div>
            
            <div class="market-row">
              <span class="label">开盘价</span>
              <span class="value">{{ marketData.openPrice.toFixed(2) }}</span>
              <span class="label">最高价</span>
              <span class="value">{{ marketData.highPrice.toFixed(2) }}</span>
            </div>
            <div class="market-row">
              <span class="label">最低价</span>
              <span class="value">{{ marketData.lowPrice.toFixed(2) }}</span>
              <span class="label">成交量</span>
              <span class="value">{{ marketData.volume }}</span>
            </div>
            <div class="market-row">
              <span class="label">持仓量</span>
              <span class="value">{{ marketData.openInterest }}</span>
              <span class="label">昨结算</span>
              <span class="value">{{ (marketData.preSettlePrice || 0).toFixed(2) }}</span>
            </div>
          </div>
          
          <div v-if="tickData" class="tick-section">
            <div class="tick-header">
              <span>五档盘口</span>
            </div>
            
            <div class="bid-asks">
              <div class="asks">
                <div class="tick-title">卖盘</div>
                <div 
                  v-for="(ask, index) in tickData.asks.slice(0, 5).reverse()" 
                  :key="'ask-' + index"
                  class="tick-row ask-row"
                >
                  <span class="tick-price">{{ ask.price.toFixed(2) }}</span>
                  <span class="tick-volume">{{ ask.volume }}</span>
                </div>
              </div>
              
              <div class="bids">
                <div class="tick-title">买盘</div>
                <div 
                  v-for="(bid, index) in tickData.bids.slice(0, 5)" 
                  :key="'bid-' + index"
                  class="tick-row bid-row"
                >
                  <span class="tick-price">{{ bid.price.toFixed(2) }}</span>
                  <span class="tick-volume">{{ bid.volume }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div v-if="!marketData" class="empty-market">
            请选择品种查看盘口信息
          </div>
        </div>
      </div>
    </div>
    
    <div class="bottom-section">
      <div class="panel orders-panel">
        <div class="section-header">
          <span>委托记录</span>
          <select v-model="statusFilter" class="status-filter">
            <option value="all">全部</option>
            <option value="pending">未成交</option>
            <option value="filled">已成交</option>
          </select>
        </div>
        <div class="order-list">
          <div class="order-header">
            <span>委托编号</span>
            <span>品种</span>
            <span>买卖</span>
            <span>开平</span>
            <span>价格</span>
            <span>数量</span>
            <span>成交</span>
            <span>状态</span>
            <span>操作</span>
          </div>
          <div 
            v-for="order in filteredOrders" 
            :key="order.id" 
            class="order-item"
          >
            <span class="order-id">{{ order.id.slice(0, 8) }}</span>
            <span>{{ order.productName }}</span>
            <span :class="order.direction === 'buy' ? 'text-red' : 'text-green'">
              {{ order.direction === 'buy' ? '买入' : '卖出' }}
            </span>
            <span>{{ order.offset === 'open' ? '开仓' : '平仓' }}</span>
            <span>{{ order.priceType === 'market' ? '市价' : order.price.toFixed(2) }}</span>
            <span>{{ order.quantity }}</span>
            <span>{{ order.filledQuantity }}</span>
            <span :class="getStatusClass(order.status)">{{ getStatusText(order.status) }}</span>
            <span class="order-actions">
              <button 
                class="action-btn" 
                @click="viewOrderDetail(order)"
                title="查看详情"
              >
                <Search class="icon" />
              </button>
              <button 
                v-if="order.status === 'pending' || order.status === 'partial'"
                class="action-btn" 
                @click="cancelOrder(order.id)"
                title="撤单"
              >
                <Delete class="icon" />
              </button>
            </span>
          </div>
          <div v-if="filteredOrders.length === 0" class="empty-list">
            暂无委托记录
          </div>
        </div>
      </div>
    </div>
    
    <div v-if="showOrderDetail" class="modal-overlay" @click="showOrderDetail = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span>委托详情</span>
          <button class="close-btn" @click="showOrderDetail = false">×</button>
        </div>
        <div class="modal-body" v-if="currentOrderDetail">
          <div class="detail-row">
            <label>委托编号</label>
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
            <span>{{ currentOrderDetail.priceType === 'market' ? '市价' : currentOrderDetail.price.toFixed(2) }}</span>
          </div>
          <div class="detail-row">
            <label>委托数量</label>
            <span>{{ currentOrderDetail.quantity }}手</span>
          </div>
          <div class="detail-row">
            <label>成交数量</label>
            <span>{{ currentOrderDetail.filledQuantity }}手</span>
          </div>
          <div class="detail-row">
            <label>委托状态</label>
            <span :class="getStatusClass(currentOrderDetail.status)">{{ getStatusText(currentOrderDetail.status) }}</span>
          </div>
          <div class="detail-row">
            <label>委托时间</label>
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
.trade-order-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  gap: 12px;
  padding: 12px;
  box-sizing: border-box;
  background: #f5f5f5;
}

.top-section {
  display: flex;
  flex: 1;
  gap: 12px;
  min-height: 0;
  max-height: calc(100% - 292px);
}

.left-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  min-height: 0;
}

.right-panel {
  width: 360px;
  flex-shrink: 0;
  min-height: 0;
}

.bottom-section {
  height: 280px;
  flex-shrink: 0;
}

.panel {
  background: #fff;
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  height: 100%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.product-panel {
  flex: 1;
  min-height: 0;
}

.order-form-panel {
  flex: 1;
  min-height: 0;
}

.market-panel {
  height: 100%;
}

.orders-panel {
  height: 100%;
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
  
  .product-info {
    font-weight: normal;
    font-size: 12px;
    color: #666;
  }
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
  width: 90px;
  font-size: 13px;
  color: #666;
  text-align: right;
  flex-shrink: 0;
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
  gap: 24px;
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

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 12px;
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

.market-data {
  margin-bottom: 16px;
}

.price-section {
  text-align: center;
  padding: 12px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 8px;
  margin-bottom: 12px;
  
  .current-price {
    font-size: 28px;
    font-weight: bold;
    
    &.price-up {
      color: #ff4d4f;
    }
    
    &.price-down {
      color: #52c41a;
    }
  }
  
  .price-change {
    font-size: 14px;
    margin-top: 4px;
  }
}

.market-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px solid #f0f0f0;
  
  .label {
    font-size: 12px;
    color: #999;
  }
  
  .value {
    font-size: 12px;
    color: #333;
    font-weight: 500;
  }
}

.tick-section {
  border-top: 1px solid #eee;
  padding-top: 12px;
}

.tick-header {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}

.bid-asks {
  display: flex;
  gap: 16px;
}

.asks, .bids {
  flex: 1;
}

.tick-title {
  font-size: 11px;
  color: #999;
  margin-bottom: 4px;
  text-align: center;
}

.tick-row {
  display: flex;
  justify-content: space-between;
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 4px;
  
  &.ask-row {
    background: #fff2f0;
    
    .tick-price {
      color: #ff4d4f;
    }
  }
  
  &.bid-row {
    background: #f6ffed;
    
    .tick-price {
      color: #52c41a;
    }
  }
  
  .tick-price {
    font-weight: 500;
  }
  
  .tick-volume {
    color: #666;
  }
}

.empty-market {
  text-align: center;
  color: #999;
  padding: 60px 20px;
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
  grid-template-columns: 80px 100px 60px 60px 80px 60px 60px 80px 60px;
  font-size: 12px;
  color: #999;
  padding: 8px;
  background: #f5f5f5;
  border-radius: 4px;
  margin-bottom: 4px;
}

.order-item {
  display: grid;
  grid-template-columns: 80px 100px 60px 60px 80px 60px 60px 80px 60px;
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

.status-partial {
  color: #1890ff;
}

.status-filled {
  color: #52c41a;
}

.status-cancelled {
  color: #999;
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
  width: 400px;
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