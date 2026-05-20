<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useStrategyStore } from '../../stores/strategy'
import { useMarketStore } from '../../stores/market'
import type { Strategy } from '../../stores/strategy'

const strategyStore = useStrategyStore()
const marketStore = useMarketStore()

const searchText = ref('')
const selectedStrategyId = ref('')
const showCreateModal = ref(false)
const showConfirmModal = ref(false)
const confirmMessage = ref('')
const pendingAction = ref<(() => void) | null>(null)
const showBacktestDetail = ref(false)
const currentBacktestResult = ref<ReturnType<typeof strategyStore.runBacktest> | null>(null)
const isBacktesting = ref(false)
const isSimulating = ref(false)
const backtestStartTime = ref('2024-01-01')
const backtestEndTime = ref('2024-06-30')

const newStrategyName = ref('')
const newStrategyDesc = ref('')
const newStrategyType = ref<'trend' | 'oscillation' | 'arbitrage'>('trend')
const newStrategyTypeName = ref('趋势策略')
const newStrategyProducts = ref<string[]>([])
const newStrategyCycle = ref('day')
const newMaPeriods = ref('')
const newEntryCondition = ref('')
const newKdjThreshold = ref(0)
const newTakeProfit = ref(0)
const newStopLoss = ref(0)
const newPositionRatio = ref(0)
const newMaxPosition = ref(0)

const editStrategyName = ref('')
const editStrategyDesc = ref('')
const editMaPeriods = ref('')
const editEntryCondition = ref('')
const editKdjThreshold = ref(0)
const editTakeProfit = ref(0)
const editStopLoss = ref(0)
const editPositionRatio = ref(0)
const editMaxPosition = ref(0)

const editingStrategyId = ref('')
const showEditModal = ref(false)

const filteredSystemStrategies = computed(() => 
  strategyStore.systemStrategies.filter(s => s.name.toLowerCase().includes(searchText.value.toLowerCase()))
)

const filteredCustomStrategies = computed(() => 
  strategyStore.customStrategies.filter(s => s.name.toLowerCase().includes(searchText.value.toLowerCase()))
)

const selectedStrategy = computed(() => strategyStore.getStrategyById(selectedStrategyId.value))

const products = computed(() => marketStore.products)

const tradingCycles = [
  { id: '1min', name: '1分钟' },
  { id: '5min', name: '5分钟' },
  { id: '15min', name: '15分钟' },
  { id: 'hour', name: '1小时' },
  { id: 'day', name: '日K' },
  { id: 'week', name: '周K' }
]

watch(selectedStrategyId, (id) => {
  if (id) {
    const strategy = strategyStore.getStrategyById(id)
    if (strategy) {
      editStrategyName.value = strategy.name
      editStrategyDesc.value = strategy.description
      editMaPeriods.value = strategy.entryParams.maPeriods || ''
      editEntryCondition.value = strategy.entryParams.entryCondition || ''
      editKdjThreshold.value = strategy.entryParams.kdjThreshold || 0
      editTakeProfit.value = strategy.exitParams.takeProfit || 0
      editStopLoss.value = strategy.exitParams.stopLoss || 0
      editPositionRatio.value = strategy.moneyManagement.positionRatio || 0
      editMaxPosition.value = strategy.moneyManagement.maxPosition || 0
      editingStrategyId.value = id
    }
  }
})

function selectStrategy(id: string) {
  selectedStrategyId.value = id
}

function openCreateModal() {
  newStrategyName.value = ''
  newStrategyDesc.value = ''
  newStrategyType.value = 'trend'
  newStrategyTypeName.value = '趋势策略'
  newStrategyProducts.value = []
  newStrategyCycle.value = 'day'
  newMaPeriods.value = ''
  newEntryCondition.value = ''
  newKdjThreshold.value = 0
  newTakeProfit.value = 0
  newStopLoss.value = 0
  newPositionRatio.value = 0
  newMaxPosition.value = 0
  showCreateModal.value = true
}

function selectStrategyType(type: string) {
  newStrategyType.value = type as 'trend' | 'oscillation' | 'arbitrage'
  const typeInfo = strategyStore.strategyTypes.find(t => t.id === type)
  newStrategyTypeName.value = typeInfo?.name || ''
}

function handleProductSelect(e: Event) {
  const target = e.target as HTMLSelectElement
  newStrategyProducts.value = Array.from(target.selectedOptions).map(o => o.value)
}

function saveNewStrategy() {
  if (!newStrategyName.value || !newStrategyDesc.value) {
    alert('请填写策略名称和描述')
    return
  }
  
  const strategy: Strategy = {
    id: '',
    name: newStrategyName.value,
    description: newStrategyDesc.value,
    type: newStrategyType.value,
    typeName: newStrategyTypeName.value,
    status: 'disabled',
    applicableProducts: newStrategyProducts.value,
    tradingCycle: newStrategyCycle.value,
    entryParams: {
      maPeriods: newMaPeriods.value || undefined,
      entryCondition: newEntryCondition.value || undefined,
      kdjThreshold: newKdjThreshold.value || undefined
    },
    exitParams: {
      takeProfit: newTakeProfit.value || undefined,
      stopLoss: newStopLoss.value || undefined
    },
    moneyManagement: {
      positionRatio: newPositionRatio.value || undefined,
      maxPosition: newMaxPosition.value || undefined
    },
    isSystem: false,
    createdAt: new Date().toLocaleString(),
    updatedAt: new Date().toLocaleString()
  }
  
  strategyStore.createStrategy(strategy)
  showCreateModal.value = false
  alert('策略创建成功')
}

function openEditModal() {
  if (!selectedStrategy.value) return
  editStrategyName.value = selectedStrategy.value.name
  editStrategyDesc.value = selectedStrategy.value.description
  editMaPeriods.value = selectedStrategy.value.entryParams.maPeriods || ''
  editEntryCondition.value = selectedStrategy.value.entryParams.entryCondition || ''
  editKdjThreshold.value = selectedStrategy.value.entryParams.kdjThreshold || 0
  editTakeProfit.value = selectedStrategy.value.exitParams.takeProfit || 0
  editStopLoss.value = selectedStrategy.value.exitParams.stopLoss || 0
  editPositionRatio.value = selectedStrategy.value.moneyManagement.positionRatio || 0
  editMaxPosition.value = selectedStrategy.value.moneyManagement.maxPosition || 0
  editingStrategyId.value = selectedStrategy.value.id
  showEditModal.value = true
}

function saveEditStrategy() {
  if (!editStrategyName.value || !editStrategyDesc.value) {
    alert('请填写策略名称和描述')
    return
  }
  
  strategyStore.updateStrategy(editingStrategyId.value, {
    name: editStrategyName.value,
    description: editStrategyDesc.value,
    entryParams: {
      maPeriods: editMaPeriods.value || undefined,
      entryCondition: editEntryCondition.value || undefined,
      kdjThreshold: editKdjThreshold.value || undefined
    },
    exitParams: {
      takeProfit: editTakeProfit.value || undefined,
      stopLoss: editStopLoss.value || undefined
    },
    moneyManagement: {
      positionRatio: editPositionRatio.value || undefined,
      maxPosition: editMaxPosition.value || undefined
    }
  })
  
  showEditModal.value = false
  alert('配置保存成功')
}

function confirmDelete() {
  if (!selectedStrategy.value) return
  confirmMessage.value = `确定要删除策略 "${selectedStrategy.value.name}" 吗？`
  pendingAction.value = () => {
    strategyStore.deleteStrategy(selectedStrategy.value!.id)
    selectedStrategyId.value = ''
    alert('策略删除成功')
  }
  showConfirmModal.value = true
}

function confirmToggleStatus() {
  if (!selectedStrategy.value) return
  const action = selectedStrategy.value.status === 'enabled' ? '禁用' : '启用'
  confirmMessage.value = `确定要${action}策略 "${selectedStrategy.value.name}" 吗？${action}后将${action === '启用' ? '按策略规则自动交易' : '停止自动交易'}`
  pendingAction.value = () => {
    strategyStore.toggleStrategyStatus(selectedStrategy.value!.id)
    alert(`${action}成功`)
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

function startBacktest() {
  if (!selectedStrategy.value) {
    alert('请先选择策略')
    return
  }
  isBacktesting.value = true
  setTimeout(() => {
    try {
      currentBacktestResult.value = strategyStore.runBacktest(selectedStrategy.value!.id, backtestStartTime.value, backtestEndTime.value)
      isBacktesting.value = false
      showBacktestDetail.value = true
    } catch (e) {
      alert('回测失败：' + (e as Error).message)
      isBacktesting.value = false
    }
  }, 1500)
}

function startSimulation() {
  if (!selectedStrategy.value) {
    alert('请先选择策略')
    return
  }
  isSimulating.value = true
}

function stopSimulation() {
  isSimulating.value = false
  alert('模拟运行已停止')
}

function getProductName(id: string): string {
  return marketStore.getProductById(id)?.name || id
}
</script>

<template>
  <div class="strategy-config-container">
    <div class="config-left">
      <div class="section-header">
        <span>策略列表</span>
        <button class="btn btn-primary" @click="openCreateModal">新建策略</button>
      </div>
      
      <div class="search-box">
        <input 
          v-model="searchText" 
          type="text" 
          placeholder="搜索策略名称..." 
          class="search-input"
        />
      </div>
      
      <div class="strategy-group">
        <div class="group-header">系统内置策略</div>
        <div 
          v-for="strategy in filteredSystemStrategies" 
          :key="strategy.id"
          class="strategy-item"
          :class="{ active: selectedStrategyId === strategy.id }"
          @click="selectStrategy(strategy.id)"
        >
          <div class="strategy-info">
            <div class="strategy-name">{{ strategy.name }}</div>
            <div class="strategy-desc">{{ strategy.description }}</div>
          </div>
          <span 
            class="status-tag" 
            :class="strategy.status"
          >
            {{ strategy.status === 'enabled' ? '启用' : '禁用' }}
          </span>
        </div>
        <div v-if="filteredSystemStrategies.length === 0" class="empty-tip">暂无系统策略</div>
      </div>
      
      <div class="strategy-group">
        <div class="group-header">用户自定义策略</div>
        <div 
          v-for="strategy in filteredCustomStrategies" 
          :key="strategy.id"
          class="strategy-item"
          :class="{ active: selectedStrategyId === strategy.id }"
          @click="selectStrategy(strategy.id)"
        >
          <div class="strategy-info">
            <div class="strategy-name">{{ strategy.name }}</div>
            <div class="strategy-desc">{{ strategy.description }}</div>
          </div>
          <span 
            class="status-tag" 
            :class="strategy.status"
          >
            {{ strategy.status === 'enabled' ? '启用' : '禁用' }}
          </span>
        </div>
        <div v-if="filteredCustomStrategies.length === 0" class="empty-tip">暂无自定义策略</div>
      </div>
      
      <div v-if="selectedStrategy" class="action-buttons">
        <button 
          v-if="!selectedStrategy.isSystem" 
          class="btn btn-secondary" 
          @click="openEditModal"
        >
          编辑策略
        </button>
        <button 
          v-if="!selectedStrategy.isSystem" 
          class="btn btn-danger" 
          @click="confirmDelete"
        >
          删除策略
        </button>
        <button 
          class="btn" 
          :class="selectedStrategy.status === 'enabled' ? 'btn-warning' : 'btn-success'"
          @click="confirmToggleStatus"
        >
          {{ selectedStrategy.status === 'enabled' ? '禁用策略' : '启用策略' }}
        </button>
      </div>
    </div>
    
    <div class="config-center">
      <div class="section-header">
        <span>策略配置面板</span>
      </div>
      
      <div v-if="selectedStrategy" class="config-panel">
        <div class="config-section">
          <div class="section-title">基础参数</div>
          <div class="form-row">
            <label class="form-label">策略名称</label>
            <input 
              :value="selectedStrategy.name" 
              type="text" 
              class="form-input"
              :disabled="selectedStrategy.isSystem"
              @input="editStrategyName = ($event.target as HTMLInputElement).value"
            />
          </div>
          <div class="form-row">
            <label class="form-label">策略描述</label>
            <textarea 
              :value="selectedStrategy.description" 
              class="form-input"
              :disabled="selectedStrategy.isSystem"
              @input="editStrategyDesc = ($event.target as HTMLTextAreaElement).value"
            ></textarea>
          </div>
          <div class="form-row">
            <label class="form-label">适用品种</label>
            <div class="product-tags">
              <span 
                v-for="productId in selectedStrategy.applicableProducts" 
                :key="productId"
                class="product-tag"
              >
                {{ getProductName(productId) }}
              </span>
            </div>
          </div>
          <div class="form-row">
            <label class="form-label">交易周期</label>
            <span class="form-value">{{ tradingCycles.find(c => c.id === selectedStrategy?.tradingCycle)?.name || selectedStrategy?.tradingCycle }}</span>
          </div>
        </div>
        
        <div class="config-section">
          <div class="section-title">入场条件参数</div>
          <div v-if="selectedStrategy.type === 'trend'" class="form-row">
            <label class="form-label">MA均线周期</label>
            <input 
              :value="selectedStrategy.entryParams.maPeriods || ''" 
              type="text" 
              class="form-input"
              :disabled="selectedStrategy.isSystem"
              @input="editMaPeriods = ($event.target as HTMLInputElement).value"
              placeholder="如：5日、10日"
            />
          </div>
          <div v-if="selectedStrategy.type === 'trend'" class="form-row">
            <label class="form-label">入场条件</label>
            <input 
              :value="selectedStrategy.entryParams.entryCondition || ''" 
              type="text" 
              class="form-input"
              :disabled="selectedStrategy.isSystem"
              @input="editEntryCondition = ($event.target as HTMLInputElement).value"
              placeholder="如：5日均线上穿10日均线"
            />
          </div>
          <div v-if="selectedStrategy.type === 'oscillation'" class="form-row">
            <label class="form-label">KDJ阈值</label>
            <input 
              :value="selectedStrategy.entryParams.kdjThreshold || 0" 
              type="number" 
              class="form-input"
              :disabled="selectedStrategy.isSystem"
              @input="editKdjThreshold = Number(($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>
        
        <div class="config-section">
          <div class="section-title">出场条件参数</div>
          <div class="form-row">
            <label class="form-label">止盈点位(%)</label>
            <input 
              :value="selectedStrategy.exitParams.takeProfit || 0" 
              type="number" 
              class="form-input"
              :disabled="selectedStrategy.isSystem"
              @input="editTakeProfit = Number(($event.target as HTMLInputElement).value)"
            />
          </div>
          <div class="form-row">
            <label class="form-label">止损点位(%)</label>
            <input 
              :value="selectedStrategy.exitParams.stopLoss || 0" 
              type="number" 
              class="form-input"
              :disabled="selectedStrategy.isSystem"
              @input="editStopLoss = Number(($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>
        
        <div class="config-section">
          <div class="section-title">资金管理参数</div>
          <div class="form-row">
            <label class="form-label">单次开仓比例(%)</label>
            <input 
              :value="selectedStrategy.moneyManagement.positionRatio || 0" 
              type="number" 
              class="form-input"
              :disabled="selectedStrategy.isSystem"
              @input="editPositionRatio = Number(($event.target as HTMLInputElement).value)"
            />
          </div>
          <div class="form-row">
            <label class="form-label">最大持仓数量(手)</label>
            <input 
              :value="selectedStrategy.moneyManagement.maxPosition || 0" 
              type="number" 
              class="form-input"
              :disabled="selectedStrategy.isSystem"
              @input="editMaxPosition = Number(($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>
        
        <div v-if="!selectedStrategy.isSystem" class="config-actions">
          <button class="btn btn-primary" @click="saveEditStrategy">保存配置</button>
          <button class="btn btn-secondary">恢复默认参数</button>
        </div>
      </div>
      
      <div v-else class="empty-panel">
        <span>请选择策略进行配置</span>
      </div>
    </div>
    
    <div class="config-right">
      <div class="section-header">
        <span>策略预览/测试</span>
      </div>
      
      <div v-if="selectedStrategy" class="test-panel">
        <div class="test-tabs">
          <button 
            class="tab-btn" 
            :class="{ active: !isSimulating }"
            @click="isSimulating = false"
          >回测</button>
          <button 
            class="tab-btn" 
            :class="{ active: isSimulating }"
            @click="startSimulation"
          >模拟运行</button>
        </div>
        
        <div v-if="isBacktesting" class="loading-panel">
          <div class="loading-spinner"></div>
          <span>正在回测中...</span>
        </div>
        
        <div v-else-if="isSimulating" class="simulation-panel">
          <div class="simulation-info">
            <span>策略 {{ selectedStrategy.name }} 正在模拟运行中...</span>
          </div>
          <div class="simulation-results">
            <div class="result-item">
              <span class="result-label">模拟收益率</span>
              <span class="result-value profit">8.5%</span>
            </div>
            <div class="result-item">
              <span class="result-label">模拟交易次数</span>
              <span class="result-value">15</span>
            </div>
            <div class="result-item">
              <span class="result-label">模拟盈亏</span>
              <span class="result-value profit">¥12,000</span>
            </div>
          </div>
          <button class="btn btn-warning" @click="stopSimulation">停止模拟</button>
        </div>
        
        <div v-else class="backtest-panel">
          <div class="backtest-config">
            <div class="form-row">
              <label class="form-label">回测时间范围</label>
              <div class="date-range">
                <input 
                  v-model="backtestStartTime" 
                  type="date" 
                  class="form-input date-input"
                />
                <span class="date-separator">至</span>
                <input 
                  v-model="backtestEndTime" 
                  type="date" 
                  class="form-input date-input"
                />
              </div>
            </div>
            <button class="btn btn-primary" @click="startBacktest">开始回测</button>
          </div>
          
          <div v-if="currentBacktestResult" class="backtest-results">
            <div class="results-grid">
              <div class="result-card">
                <div class="result-label">收益率</div>
                <div class="result-value" :class="currentBacktestResult.totalReturn >= 0 ? 'profit' : 'loss'">
                  {{ currentBacktestResult.totalReturn }}%
                </div>
              </div>
              <div class="result-card">
                <div class="result-label">最大回撤</div>
                <div class="result-value loss">{{ currentBacktestResult.maxDrawdown }}%</div>
              </div>
              <div class="result-card">
                <div class="result-label">胜率</div>
                <div class="result-value">{{ currentBacktestResult.winRate }}%</div>
              </div>
              <div class="result-card">
                <div class="result-label">交易次数</div>
                <div class="result-value">{{ currentBacktestResult.tradeCount }}</div>
              </div>
            </div>
            <button class="btn btn-secondary" @click="showBacktestDetail = true">查看明细</button>
          </div>
        </div>
      </div>
      
      <div v-else class="empty-panel">
        <span>请选择策略进行预览或测试</span>
      </div>
    </div>
    
    <div v-if="showCreateModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <span>新建策略</span>
          <button class="modal-close" @click="showCreateModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <label class="form-label">策略类型</label>
            <div class="radio-group">
              <label v-for="type in strategyStore.strategyTypes" :key="type.id">
                <input 
                  type="radio" 
                  :value="type.id" 
                  v-model="newStrategyType"
                  @change="selectStrategyType(type.id)"
                />
                {{ type.name }}
              </label>
            </div>
          </div>
          <div class="form-row">
            <label class="form-label">策略名称</label>
            <input 
              v-model="newStrategyName" 
              type="text" 
              class="form-input"
              placeholder="请输入策略名称"
            />
          </div>
          <div class="form-row">
            <label class="form-label">策略描述</label>
            <textarea 
              v-model="newStrategyDesc" 
              class="form-input"
              placeholder="请输入策略描述"
            ></textarea>
          </div>
          <div class="form-row">
            <label class="form-label">适用品种</label>
            <select 
              multiple 
              class="form-select"
              @change="handleProductSelect"
            >
              <option v-for="product in products" :key="product.id" :value="product.id">
                {{ product.name }}
              </option>
            </select>
          </div>
          <div class="form-row">
            <label class="form-label">交易周期</label>
            <select v-model="newStrategyCycle" class="form-select">
              <option v-for="cycle in tradingCycles" :key="cycle.id" :value="cycle.id">
                {{ cycle.name }}
              </option>
            </select>
          </div>
          <div class="form-row">
            <label class="form-label">MA均线周期</label>
            <input 
              v-model="newMaPeriods" 
              type="text" 
              class="form-input"
              placeholder="如：5日、10日"
            />
          </div>
          <div class="form-row">
            <label class="form-label">入场条件</label>
            <input 
              v-model="newEntryCondition" 
              type="text" 
              class="form-input"
              placeholder="如：5日均线上穿10日均线"
            />
          </div>
          <div class="form-row">
            <label class="form-label">止盈点位(%)</label>
            <input 
              v-model.number="newTakeProfit" 
              type="number" 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">止损点位(%)</label>
            <input 
              v-model.number="newStopLoss" 
              type="number" 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">单次开仓比例(%)</label>
            <input 
              v-model.number="newPositionRatio" 
              type="number" 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">最大持仓数量(手)</label>
            <input 
              v-model.number="newMaxPosition" 
              type="number" 
              class="form-input"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showCreateModal = false">取消</button>
          <button class="btn btn-primary" @click="saveNewStrategy">保存</button>
        </div>
      </div>
    </div>
    
    <div v-if="showEditModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <span>编辑策略</span>
          <button class="modal-close" @click="showEditModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <label class="form-label">策略名称</label>
            <input 
              v-model="editStrategyName" 
              type="text" 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">策略描述</label>
            <textarea 
              v-model="editStrategyDesc" 
              class="form-input"
            ></textarea>
          </div>
          <div class="form-row">
            <label class="form-label">入场条件</label>
            <input 
              v-model="editEntryCondition" 
              type="text" 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">止盈点位(%)</label>
            <input 
              v-model.number="editTakeProfit" 
              type="number" 
              class="form-input"
            />
          </div>
          <div class="form-row">
            <label class="form-label">止损点位(%)</label>
            <input 
              v-model.number="editStopLoss" 
              type="number" 
              class="form-input"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showEditModal = false">取消</button>
          <button class="btn btn-primary" @click="saveEditStrategy">保存配置</button>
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
          <button class="btn btn-primary" @click="executePendingAction">确定</button>
        </div>
      </div>
    </div>
    
    <div v-if="showBacktestDetail && currentBacktestResult" class="modal-overlay">
      <div class="modal-content large-modal">
        <div class="modal-header">
          <span>回测明细</span>
          <button class="modal-close" @click="showBacktestDetail = false">×</button>
        </div>
        <div class="modal-body">
          <div class="results-summary">
            <div class="summary-item">
              <span>收益率:</span>
              <span :class="currentBacktestResult.totalReturn >= 0 ? 'profit' : 'loss'">
                {{ currentBacktestResult.totalReturn }}%
              </span>
            </div>
            <div class="summary-item">
              <span>最大回撤:</span>
              <span class="loss">{{ currentBacktestResult.maxDrawdown }}%</span>
            </div>
            <div class="summary-item">
              <span>胜率:</span>
              <span>{{ currentBacktestResult.winRate }}%</span>
            </div>
            <div class="summary-item">
              <span>总盈亏:</span>
              <span :class="currentBacktestResult.profitAmount >= 0 ? 'profit' : 'loss'">
                ¥{{ currentBacktestResult.profitAmount.toLocaleString() }}
              </span>
            </div>
          </div>
          <table class="detail-table">
            <thead>
              <tr>
                <th>交易时间</th>
                <th>品种</th>
                <th>合约</th>
                <th>方向</th>
                <th>开平</th>
                <th>成交价格</th>
                <th>数量</th>
                <th>盈亏</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="trade in currentBacktestResult.trades" :key="trade.id">
                <td>{{ trade.time }}</td>
                <td>{{ getProductName(trade.product) }}</td>
                <td>{{ trade.contract }}</td>
                <td>{{ trade.direction === 'buy' ? '买入' : '卖出' }}</td>
                <td>{{ trade.offset === 'open' ? '开仓' : '平仓' }}</td>
                <td>{{ trade.price.toFixed(2) }}</td>
                <td>{{ trade.quantity }}</td>
                <td :class="trade.profit >= 0 ? 'profit' : 'loss'">
                  ¥{{ trade.profit.toFixed(2) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="showBacktestDetail = false">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.strategy-config-container {
  display: flex;
  height: calc(100vh - 60px);
  gap: 15px;
  padding: 15px;
}

.config-left {
  width: 280px;
  background: #fff;
  border-radius: 8px;
  padding: 15px;
  display: flex;
  flex-direction: column;
}

.config-center {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 15px;
  overflow-y: auto;
}

.config-right {
  width: 350px;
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
}

.search-box {
  margin-bottom: 15px;
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.strategy-group {
  margin-bottom: 20px;
}

.group-header {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
  padding-left: 8px;
}

.strategy-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
  
  &:hover {
    background: #f8f9fa;
  }
  
  &.active {
    background: #e8f0fe;
    border-color: #1890ff;
  }
}

.strategy-info {
  flex: 1;
  overflow: hidden;
}

.strategy-name {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.strategy-desc {
  font-size: 12px;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  
  &.enabled {
    background: #f6ffed;
    color: #52c41a;
  }
  
  &.disabled {
    background: #fff2e8;
    color: #fa8c16;
  }
}

.empty-tip {
  text-align: center;
  color: #999;
  padding: 20px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  margin-top: auto;
}

.btn {
  padding: 8px 16px;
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
    
    &:hover {
      background: #ff7875;
    }
  }
  
  &.btn-success {
    background: #52c41a;
    color: #fff;
    
    &:hover {
      background: #73d13d;
    }
  }
  
  &.btn-warning {
    background: #fa8c16;
    color: #fff;
    
    &:hover {
      background: #ffa940;
    }
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.config-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.config-section {
  padding: 15px;
  background: #fafafa;
  border-radius: 8px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 15px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.form-row {
  margin-bottom: 12px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 13px;
  color: #666;
  margin-bottom: 6px;
}

.form-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  
  &:disabled {
    background: #f5f5f5;
    color: #999;
  }
  
  &.date-input {
    width: 120px;
  }
}

.form-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-value {
  font-size: 14px;
  color: #333;
}

textarea.form-input {
  height: 80px;
  resize: vertical;
}

.product-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.product-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: #e8f0fe;
  color: #1890ff;
  border-radius: 4px;
  font-size: 12px;
}

.config-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.empty-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
}

.test-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 15px;
}

.tab-btn {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background: #f5f5f5;
  color: #666;
  
  &.active {
    background: #1890ff;
    color: #fff;
  }
}

.loading-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.simulation-panel {
  padding: 20px;
}

.simulation-info {
  margin-bottom: 20px;
  text-align: center;
  color: #1890ff;
}

.simulation-results {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background: #fafafa;
  border-radius: 4px;
}

.result-label {
  font-size: 13px;
  color: #666;
}

.result-value {
  font-size: 14px;
  font-weight: 600;
  
  &.profit {
    color: #f5222d;
  }
  
  &.loss {
    color: #52c41a;
  }
}

.backtest-panel {
  padding: 10px;
}

.backtest-config {
  margin-bottom: 20px;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 10px;
}

.date-separator {
  color: #999;
}

.backtest-results {
  margin-top: 20px;
}

.results-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 15px;
}

.result-card {
  background: #fafafa;
  padding: 15px;
  border-radius: 8px;
  text-align: center;
}

.result-card .result-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 5px;
}

.result-card .result-value {
  font-size: 18px;
  font-weight: 600;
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
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  
  &.large-modal {
    max-width: 800px;
  }
  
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

.radio-group {
  display: flex;
  gap: 20px;
}

.results-summary {
  display: flex;
  justify-content: space-around;
  padding: 15px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.summary-item {
  text-align: center;
  
  span:first-child {
    display: block;
    font-size: 12px;
    color: #666;
    margin-bottom: 5px;
  }
  
  span:last-child {
    font-size: 16px;
    font-weight: 600;
    
    &.profit {
      color: #f5222d;
    }
    
    &.loss {
      color: #52c41a;
    }
  }
}

.detail-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.detail-table th,
.detail-table td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.detail-table th {
  background: #fafafa;
  font-weight: 600;
}

.detail-table td.profit {
  color: #f5222d;
}

.detail-table td.loss {
  color: #52c41a;
}
</style>