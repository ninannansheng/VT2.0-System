<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useTradeStore } from '@/stores/trade'

const tradeStore = useTradeStore()

const searchText = ref('')
const contractFilter = ref('')
const directionFilter = ref<'all' | 'long' | 'short'>('all')

const showCloseModal = ref(false)
const showDetailModal = ref(false)
const currentPosition = ref<(typeof tradeStore.positions)[0] | null>(null)
const closeQuantity = ref('')
const closePriceType = ref<'limit' | 'market'>('limit')
const closePrice = ref('')

const showConfirmModal = ref(false)
const confirmMessage = ref('')
const pendingAction = ref<(() => void) | null>(null)

const showContextMenu = ref(false)
const contextMenuPosition = ref({ x: 0, y: 0 })
const contextMenuPositionData = ref<(typeof tradeStore.positions)[0] | null>(null)

const filteredPositions = computed(() => {
  return tradeStore.positions.filter(pos => {
    if (searchText.value) {
      const text = searchText.value.toLowerCase()
      if (!pos.productId.toLowerCase().includes(text) && !pos.productName.toLowerCase().includes(text)) {
        return false
      }
    }
    if (contractFilter.value && pos.contract !== contractFilter.value) {
      return false
    }
    if (directionFilter.value !== 'all' && pos.direction !== directionFilter.value) {
      return false
    }
    return true
  })
})

const totalQuantity = computed(() => {
  return tradeStore.positions.reduce((sum, p) => sum + p.quantity, 0)
})

const totalFloatingPnL = computed(() => {
  return tradeStore.positions.reduce((sum, p) => sum + p.floatingPnL, 0)
})

const totalPositionPnL = computed(() => {
  return tradeStore.positions.reduce((sum, p) => sum + p.positionPnL, 0)
})

const totalMargin = computed(() => {
  return tradeStore.positions.reduce((sum, p) => sum + p.margin, 0)
})

const contracts = computed(() => {
  const set = new Set(tradeStore.positions.map(p => p.contract))
  return Array.from(set)
})

function getDirectionText(direction: string): string {
  return direction === 'long' ? '多单' : '空单'
}

function getDirectionClass(direction: string): string {
  return direction === 'long' ? 'direction-long' : 'direction-short'
}

function getPnLClass(value: number): string {
  if (value > 0) return 'pnl-profit'
  if (value < 0) return 'pnl-loss'
  return 'pnl-neutral'
}

function openCloseModal(position: (typeof tradeStore.positions)[0]) {
  currentPosition.value = position
  closeQuantity.value = position.quantity.toString()
  closePriceType.value = 'limit'
  closePrice.value = position.currentPrice.toString()
  showCloseModal.value = true
}

function closePosition() {
  if (!currentPosition.value) return
  
  const qty = parseInt(closeQuantity.value)
  if (qty > currentPosition.value.availableQuantity) {
    alert('平仓数量不能超过可平仓数量')
    return
  }
  
  if (closePriceType.value === 'limit' && (!closePrice.value || parseFloat(closePrice.value) <= 0)) {
    alert('请填写委托价格')
    return
  }
  
  confirmMessage.value = `确认平仓 ${currentPosition.value.productName} ${qty}手？`
  pendingAction.value = () => {
    const success = tradeStore.closePosition(
      currentPosition.value!.productId,
      qty,
      closePriceType.value,
      closePriceType.value === 'limit' ? parseFloat(closePrice.value) : undefined
    )
    
    if (success) {
      alert('平仓委托提交成功')
      showCloseModal.value = false
    } else {
      alert('平仓失败')
    }
  }
  showConfirmModal.value = true
}

function viewDetail(position: (typeof tradeStore.positions)[0]) {
  currentPosition.value = position
  showDetailModal.value = true
}

function confirmAction() {
  pendingAction.value?.()
  showConfirmModal.value = false
  pendingAction.value = null
}

function handleContextMenu(event: MouseEvent, position: (typeof tradeStore.positions)[0]) {
  event.preventDefault()
  contextMenuPosition.value = { x: event.clientX, y: event.clientY }
  contextMenuPositionData.value = position
  showContextMenu.value = true
}

function closeContextMenu() {
  showContextMenu.value = false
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
  <div class="trade-position-container">
    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-item">
          <label>品种搜索</label>
          <input 
            v-model="searchText" 
            type="text" 
            placeholder="搜索品种代码/名称"
            class="filter-input"
          />
        </div>
        <div class="filter-item">
          <label>合约月份</label>
          <select v-model="contractFilter" class="filter-select">
            <option value="">全部合约</option>
            <option v-for="contract in contracts" :key="contract" :value="contract">
              {{ contract }}
            </option>
          </select>
        </div>
        <div class="filter-item">
          <label>持仓方向</label>
          <select v-model="directionFilter" class="filter-select">
            <option value="all">全部</option>
            <option value="long">多单</option>
            <option value="short">空单</option>
          </select>
        </div>
      </div>
    </div>
    
    <div class="position-list">
      <div class="list-header">
        <span>品种</span>
        <span>合约</span>
        <span>持仓方向</span>
        <span>持仓数量</span>
        <span>开仓均价</span>
        <span>最新价</span>
        <span>浮动盈亏</span>
        <span>持仓盈亏</span>
        <span>保证金</span>
        <span>可用数量</span>
        <span>操作</span>
      </div>
      <div 
        v-for="position in filteredPositions" 
        :key="position.productId"
        class="list-item"
        @contextmenu="(e) => handleContextMenu(e, position)"
      >
        <span class="product-name">{{ position.productName }}</span>
        <span>{{ position.contract }}</span>
        <span :class="getDirectionClass(position.direction)">{{ getDirectionText(position.direction) }}</span>
        <span>{{ position.quantity }}手</span>
        <span>{{ position.openPrice.toFixed(2) }}</span>
        <span>{{ position.currentPrice.toFixed(2) }}</span>
        <span :class="getPnLClass(position.floatingPnL)">{{ position.floatingPnL >= 0 ? '+' : '' }}{{ position.floatingPnL.toFixed(2) }}</span>
        <span :class="getPnLClass(position.positionPnL)">{{ position.positionPnL >= 0 ? '+' : '' }}{{ position.positionPnL.toFixed(2) }}</span>
        <span>{{ position.margin.toFixed(2) }}</span>
        <span>{{ position.availableQuantity }}手</span>
        <span class="actions">
          <button class="action-btn btn-close" @click="openCloseModal(position)">平仓</button>
          <button class="action-btn btn-detail" @click="viewDetail(position)">详情</button>
        </span>
      </div>
      <div v-if="filteredPositions.length === 0" class="empty-list">
        暂无持仓
      </div>
    </div>
    
    <div class="summary-section">
      <div class="summary-card">
        <div class="summary-item">
          <span class="label">总持仓数量</span>
          <span class="value">{{ totalQuantity }}手</span>
        </div>
        <div class="summary-item">
          <span class="label">总浮动盈亏</span>
          <span class="value" :class="getPnLClass(totalFloatingPnL)">
            {{ totalFloatingPnL >= 0 ? '+' : '' }}{{ totalFloatingPnL.toFixed(2) }}
          </span>
        </div>
        <div class="summary-item">
          <span class="label">总持仓盈亏</span>
          <span class="value" :class="getPnLClass(totalPositionPnL)">
            {{ totalPositionPnL >= 0 ? '+' : '' }}{{ totalPositionPnL.toFixed(2) }}
          </span>
        </div>
        <div class="summary-item">
          <span class="label">总保证金占用</span>
          <span class="value">{{ totalMargin.toFixed(2) }}</span>
        </div>
      </div>
    </div>
    
    <div v-if="showCloseModal" class="modal-overlay" @click="showCloseModal = false">
      <div class="modal-content close-modal" @click.stop>
        <div class="modal-header">
          <span>平仓操作</span>
          <button class="close-btn" @click="showCloseModal = false">×</button>
        </div>
        <div class="modal-body" v-if="currentPosition">
          <div class="form-row">
            <label class="form-label">品种</label>
            <input 
              v-model="currentPosition.productName" 
              type="text" 
              readonly 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">合约</label>
            <input 
              v-model="currentPosition.contract" 
              type="text" 
              readonly 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">持仓方向</label>
            <input 
              :value="getDirectionText(currentPosition.direction)" 
              type="text" 
              readonly 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">可平仓数量</label>
            <input 
              v-model="currentPosition.availableQuantity" 
              type="text" 
              readonly 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">平仓数量（手）</label>
            <input 
              v-model="closeQuantity" 
              type="number" 
              class="form-input"
              :max="currentPosition.availableQuantity"
            />
          </div>
          <div class="form-row">
            <label class="form-label">价格类型</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" v-model="closePriceType" value="limit" />
                <span>限价</span>
              </label>
              <label class="radio-label">
                <input type="radio" v-model="closePriceType" value="market" />
                <span>市价</span>
              </label>
            </div>
          </div>
          <div class="form-row" v-if="closePriceType === 'limit'">
            <label class="form-label">委托价格</label>
            <input 
              v-model="closePrice" 
              type="number" 
              class="form-input"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showCloseModal = false">取消</button>
          <button class="btn btn-primary" @click="closePosition">确认平仓</button>
        </div>
      </div>
    </div>
    
    <div v-if="showDetailModal" class="modal-overlay" @click="showDetailModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span>持仓详情</span>
          <button class="close-btn" @click="showDetailModal = false">×</button>
        </div>
        <div class="modal-body" v-if="currentPosition">
          <div class="detail-row">
            <label>品种</label>
            <span>{{ currentPosition.productName }}</span>
          </div>
          <div class="detail-row">
            <label>合约</label>
            <span>{{ currentPosition.contract }}</span>
          </div>
          <div class="detail-row">
            <label>持仓方向</label>
            <span :class="getDirectionClass(currentPosition.direction)">{{ getDirectionText(currentPosition.direction) }}</span>
          </div>
          <div class="detail-row">
            <label>持仓数量</label>
            <span>{{ currentPosition.quantity }}手</span>
          </div>
          <div class="detail-row">
            <label>开仓均价</label>
            <span>{{ currentPosition.openPrice.toFixed(2) }}</span>
          </div>
          <div class="detail-row">
            <label>最新价</label>
            <span>{{ currentPosition.currentPrice.toFixed(2) }}</span>
          </div>
          <div class="detail-row">
            <label>浮动盈亏</label>
            <span :class="getPnLClass(currentPosition.floatingPnL)">
              {{ currentPosition.floatingPnL >= 0 ? '+' : '' }}{{ currentPosition.floatingPnL.toFixed(2) }}
            </span>
          </div>
          <div class="detail-row">
            <label>持仓盈亏</label>
            <span :class="getPnLClass(currentPosition.positionPnL)">
              {{ currentPosition.positionPnL >= 0 ? '+' : '' }}{{ currentPosition.positionPnL.toFixed(2) }}
            </span>
          </div>
          <div class="detail-row">
            <label>保证金</label>
            <span>{{ currentPosition.margin.toFixed(2) }}</span>
          </div>
          <div class="detail-row">
            <label>可用数量</label>
            <span>{{ currentPosition.availableQuantity }}手</span>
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
    
    <div 
      v-if="showContextMenu" 
      class="context-menu"
      :style="{ left: contextMenuPosition.x + 'px', top: contextMenuPosition.y + 'px' }"
      @click="closeContextMenu"
    >
      <button class="menu-item" @click="openCloseModal(contextMenuPositionData!)">平仓</button>
      <button class="menu-item" @click="viewDetail(contextMenuPositionData!)">查看开仓记录</button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.trade-position-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-section {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
}

.filter-row {
  display: flex;
  gap: 24px;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  
  label {
    font-size: 13px;
    color: #666;
    width: 70px;
  }
}

.filter-input {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  width: 200px;
}

.filter-select {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  width: 150px;
}

.position-list {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.list-header {
  display: grid;
  grid-template-columns: 120px 60px 80px 80px 90px 90px 100px 100px 100px 80px 100px;
  font-size: 13px;
  color: #999;
  padding: 12px 16px;
  background: #f5f5f5;
  font-weight: bold;
}

.list-item {
  display: grid;
  grid-template-columns: 120px 60px 80px 80px 90px 90px 100px 100px 100px 80px 100px;
  font-size: 13px;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
  
  &:hover {
    background: #fafafa;
  }
}

.product-name {
  font-weight: 500;
  color: #333;
}

.direction-long {
  color: #ff4d4f;
}

.direction-short {
  color: #52c41a;
}

.pnl-profit {
  color: #ff4d4f;
}

.pnl-loss {
  color: #52c41a;
}

.pnl-neutral {
  color: #999;
}

.actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 4px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  
  &.btn-close {
    background: #ff4d4f;
    color: #fff;
    
    &:hover {
      background: #ff7875;
    }
  }
  
  &.btn-detail {
    background: #1890ff;
    color: #fff;
    
    &:hover {
      background: #40a9ff;
    }
  }
}

.empty-list {
  text-align: center;
  color: #999;
  padding: 60px;
}

.summary-section {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
}

.summary-card {
  display: flex;
  justify-content: space-around;
}

.summary-item {
  text-align: center;
  
  .label {
    display: block;
    font-size: 12px;
    color: #999;
    margin-bottom: 4px;
  }
  
  .value {
    display: block;
    font-size: 18px;
    font-weight: bold;
    color: #333;
    
    &.pnl-profit {
      color: #ff4d4f;
    }
    
    &.pnl-loss {
      color: #52c41a;
    }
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
  width: 450px;
  
  &.close-modal {
    width: 400px;
  }
  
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

.form-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.form-label {
  width: 100px;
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

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 16px;
  border-top: 1px solid #eee;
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

.context-menu {
  position: fixed;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  padding: 8px;
  z-index: 1001;
}

.menu-item {
  display: block;
  width: 120px;
  padding: 8px 12px;
  border: none;
  background: none;
  text-align: left;
  font-size: 13px;
  cursor: pointer;
  border-radius: 4px;
  
  &:hover {
    background: #f5f5f5;
  }
}
</style>