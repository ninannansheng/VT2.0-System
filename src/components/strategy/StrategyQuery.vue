<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStrategyStore } from '../../stores/strategy'

const strategyStore = useStrategyStore()

const searchName = ref('')
const strategyType = ref('')
const strategyStatus = ref('')
const timeRange = ref('7days')
const startDate = ref('')
const endDate = ref('')

const showDetailModal = ref(false)
const currentRecord = ref<(typeof strategyStore.runRecords)[0] | null>(null)
const activeTab = ref<'params' | 'trades' | 'error'>('params')

const strategyTypes = [
  { id: 'trend', name: '趋势策略' },
  { id: 'oscillation', name: '震荡策略' },
  { id: 'arbitrage', name: '套利策略' }
]

const statusOptions = [
  { id: 'running', name: '运行中' },
  { id: 'stopped', name: '已停止' },
  { id: 'error', name: '异常' }
]

const filteredRecords = computed(() => {
  return strategyStore.runRecords.filter(record => {
    if (searchName.value && !record.strategyName.toLowerCase().includes(searchName.value.toLowerCase())) {
      return false
    }
    if (strategyType.value && !record.strategyType.includes(strategyStore.strategyTypes.find(t => t.id === strategyType.value)?.name || '')) {
      return false
    }
    if (strategyStatus.value && record.status !== strategyStatus.value) {
      return false
    }
    return true
  })
})

const hasErrorRecords = computed(() => {
  return strategyStore.runRecords.some(r => r.status === 'error')
})

function viewDetail(record: (typeof strategyStore.runRecords)[0]) {
  currentRecord.value = record
  activeTab.value = 'params'
  showDetailModal.value = true
}

function getStatusText(status: string): string {
  const option = statusOptions.find(o => o.id === status)
  return option?.name || status
}

function getStatusClass(status: string): string {
  switch (status) {
    case 'running': return 'status-running'
    case 'stopped': return 'status-stopped'
    case 'error': return 'status-error'
    default: return ''
  }
}
</script>

<template>
  <div class="strategy-query-container">
    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-item">
          <label class="filter-label">策略名称</label>
          <input 
            v-model="searchName" 
            type="text" 
            placeholder="输入策略名称..." 
            class="filter-input"
          />
        </div>
        <div class="filter-item">
          <label class="filter-label">策略类型</label>
          <select v-model="strategyType" class="filter-select">
            <option value="">全部</option>
            <option v-for="type in strategyTypes" :key="type.id" :value="type.id">
              {{ type.name }}
            </option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label">运行状态</label>
          <select v-model="strategyStatus" class="filter-select">
            <option value="">全部</option>
            <option v-for="status in statusOptions" :key="status.id" :value="status.id">
              {{ status.name }}
            </option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label">时间范围</label>
          <select v-model="timeRange" class="filter-select">
            <option value="7days">近7天</option>
            <option value="30days">近30天</option>
            <option value="custom">自定义</option>
          </select>
        </div>
        <div v-if="timeRange === 'custom'" class="filter-item date-range">
          <input 
            v-model="startDate" 
            type="date" 
            class="filter-input date-input"
          />
          <span>至</span>
          <input 
            v-model="endDate" 
            type="date" 
            class="filter-input date-input"
          />
        </div>
      </div>
    </div>
    
    <div class="summary-section">
      <div class="summary-card">
        <div class="summary-label">累计收益率</div>
        <div class="summary-value" :class="strategyStore.summaryStats.totalReturn >= 0 ? 'profit' : 'loss'">
          {{ strategyStore.summaryStats.totalReturn.toFixed(1) }}%
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-label">平均胜率</div>
        <div class="summary-value">{{ strategyStore.summaryStats.avgWinRate.toFixed(1) }}%</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">总交易次数</div>
        <div class="summary-value">{{ strategyStore.summaryStats.totalTrades }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">总盈亏金额</div>
        <div class="summary-value" :class="strategyStore.summaryStats.totalProfit >= 0 ? 'profit' : 'loss'">
          ¥{{ strategyStore.summaryStats.totalProfit.toLocaleString() }}
        </div>
      </div>
      <div v-if="hasErrorRecords" class="summary-card warning-card">
        <div class="warning-icon">⚠</div>
        <div class="warning-text">有策略运行异常</div>
      </div>
    </div>
    
    <div class="records-section">
      <div class="section-header">
        <span>策略运行记录</span>
        <span class="record-count">共 {{ filteredRecords.length }} 条记录</span>
      </div>
      
      <table class="records-table">
        <thead>
          <tr>
            <th>策略名称</th>
            <th>策略类型</th>
            <th>运行状态</th>
            <th>启用时间</th>
            <th>停止时间</th>
            <th>累计收益率</th>
            <th>最大回撤</th>
            <th>胜率</th>
            <th>交易次数</th>
            <th>盈亏金额</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in filteredRecords" :key="record.id">
            <td>{{ record.strategyName }}</td>
            <td>{{ record.strategyType }}</td>
            <td>
              <span class="status-badge" :class="getStatusClass(record.status)">
                {{ getStatusText(record.status) }}
              </span>
            </td>
            <td>{{ record.enabledTime }}</td>
            <td>{{ record.stoppedTime || '-' }}</td>
            <td :class="record.totalReturn >= 0 ? 'profit' : 'loss'">
              {{ record.totalReturn }}%
            </td>
            <td class="loss">{{ record.maxDrawdown }}%</td>
            <td>{{ record.winRate }}%</td>
            <td>{{ record.tradeCount }}</td>
            <td :class="record.profitAmount >= 0 ? 'profit' : 'loss'">
              ¥{{ record.profitAmount.toLocaleString() }}
            </td>
            <td>
              <button class="btn btn-secondary btn-sm" @click="viewDetail(record)">
                查看详情
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="filteredRecords.length === 0" class="empty-records">
        <span>暂无符合条件的策略运行记录</span>
      </div>
    </div>
    
    <div v-if="showDetailModal && currentRecord" class="modal-overlay">
      <div class="modal-content large-modal">
        <div class="modal-header">
          <span>{{ currentRecord.strategyName }} - 详情</span>
          <button class="modal-close" @click="showDetailModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-tabs">
            <button 
              class="tab-btn" 
              :class="{ active: activeTab === 'params' }"
              @click="activeTab = 'params'"
            >策略参数</button>
            <button 
              class="tab-btn" 
              :class="{ active: activeTab === 'trades' }"
              @click="activeTab = 'trades'"
            >交易明细</button>
            <button 
              v-if="currentRecord.status === 'error'"
              class="tab-btn" 
              :class="{ active: activeTab === 'error' }"
              @click="activeTab = 'error'"
            >异常信息</button>
          </div>
          
          <div v-if="activeTab === 'params'" class="params-panel">
            <div class="params-grid">
              <div class="param-item">
                <span class="param-label">策略名称</span>
                <span class="param-value">{{ currentRecord.strategyName }}</span>
              </div>
              <div class="param-item">
                <span class="param-label">策略类型</span>
                <span class="param-value">{{ currentRecord.strategyType }}</span>
              </div>
              <div class="param-item">
                <span class="param-label">运行状态</span>
                <span class="param-value">
                  <span class="status-badge" :class="getStatusClass(currentRecord.status)">
                    {{ getStatusText(currentRecord.status) }}
                  </span>
                </span>
              </div>
              <div class="param-item">
                <span class="param-label">启用时间</span>
                <span class="param-value">{{ currentRecord.enabledTime }}</span>
              </div>
              <div class="param-item">
                <span class="param-label">停止时间</span>
                <span class="param-value">{{ currentRecord.stoppedTime || '运行中' }}</span>
              </div>
              <div class="param-item">
                <span class="param-label">累计收益率</span>
                <span class="param-value" :class="currentRecord.totalReturn >= 0 ? 'profit' : 'loss'">
                  {{ currentRecord.totalReturn }}%
                </span>
              </div>
              <div class="param-item">
                <span class="param-label">最大回撤</span>
                <span class="param-value loss">{{ currentRecord.maxDrawdown }}%</span>
              </div>
              <div class="param-item">
                <span class="param-label">胜率</span>
                <span class="param-value">{{ currentRecord.winRate }}%</span>
              </div>
              <div class="param-item">
                <span class="param-label">交易次数</span>
                <span class="param-value">{{ currentRecord.tradeCount }}</span>
              </div>
              <div class="param-item">
                <span class="param-label">盈亏金额</span>
                <span class="param-value" :class="currentRecord.profitAmount >= 0 ? 'profit' : 'loss'">
                  ¥{{ currentRecord.profitAmount.toLocaleString() }}
                </span>
              </div>
            </div>
          </div>
          
          <div v-else-if="activeTab === 'trades'" class="trades-panel">
            <table class="detail-table">
              <thead>
                <tr>
                  <th>交易时间</th>
                  <th>品种</th>
                  <th>合约</th>
                  <th>买卖方向</th>
                  <th>开平方向</th>
                  <th>成交价格</th>
                  <th>成交数量</th>
                  <th>盈亏金额</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="i in 5" :key="i">
                  <td>{{ new Date(Date.now() - i * 86400000).toLocaleString() }}</td>
                  <td>螺纹钢2410</td>
                  <td>2410</td>
                  <td>{{ i % 2 === 0 ? '买入' : '卖出' }}</td>
                  <td>{{ i % 3 === 0 ? '平仓' : '开仓' }}</td>
                  <td>{{ (3800 + Math.random() * 100).toFixed(2) }}</td>
                  <td>{{ 10 }}</td>
                  <td :class="Math.random() > 0.4 ? 'profit' : 'loss'">
                    ¥{{ ((Math.random() - 0.4) * 2000).toFixed(2) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-else-if="activeTab === 'error' && currentRecord.errorReason" class="error-panel">
            <div class="error-header">
              <span class="error-icon">⚠</span>
              <span class="error-title">策略运行异常</span>
            </div>
            <div class="error-content">
              <div class="error-item">
                <span class="error-label">异常原因</span>
                <p class="error-text">{{ currentRecord.errorReason }}</p>
              </div>
              <div class="error-item">
                <span class="error-label">处理建议</span>
                <p class="error-text">{{ currentRecord.errorSuggestion }}</p>
              </div>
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
.strategy-query-container {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.filter-section {
  background: #fff;
  border-radius: 8px;
  padding: 15px;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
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
  
  &.date-input {
    min-width: 120px;
  }
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  min-width: 150px;
}

.date-range {
  flex-direction: row !important;
  align-items: center;
  
  span {
    margin: 0 10px;
    color: #999;
  }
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
  
  &.warning-card {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: #fff7e6;
    border: 1px solid #ffe082;
  }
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

.warning-icon {
  font-size: 20px;
}

.warning-text {
  color: #fa8c16;
  font-weight: 500;
}

.records-section {
  background: #fff;
  border-radius: 8px;
  padding: 15px;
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

.records-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.records-table th,
.records-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.records-table th {
  background: #fafafa;
  font-weight: 600;
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  
  &.status-running {
    background: #f6ffed;
    color: #52c41a;
  }
  
  &.status-stopped {
    background: #f5f5f5;
    color: #666;
  }
  
  &.status-error {
    background: #fff2e8;
    color: #fa8c16;
  }
}

.records-table td.profit {
  color: #f5222d;
}

.records-table td.loss {
  color: #52c41a;
}

.btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  
  &.btn-sm {
    padding: 4px 10px;
    font-size: 12px;
  }
  
  &.btn-secondary {
    background: #f5f5f5;
    color: #666;
    
    &:hover {
      background: #e8e8e8;
    }
  }
  
  &.btn-primary {
    background: #1890ff;
    color: #fff;
    
    &:hover {
      background: #40a9ff;
    }
  }
}

.empty-records {
  text-align: center;
  padding: 40px;
  color: #999;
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
  
  &.large-modal {
    max-width: 800px;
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
  padding: 15px 20px;
  border-top: 1px solid #eee;
}

.detail-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.tab-btn {
  padding: 8px 16px;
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

.params-panel {
  padding: 10px;
}

.params-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.param-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background: #fafafa;
  border-radius: 4px;
}

.param-label {
  font-size: 13px;
  color: #666;
}

.param-value {
  font-size: 13px;
  font-weight: 500;
  
  &.profit {
    color: #f5222d;
  }
  
  &.loss {
    color: #52c41a;
  }
}

.trades-panel {
  max-height: 400px;
  overflow-y: auto;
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

.error-panel {
  padding: 20px;
}

.error-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.error-icon {
  font-size: 24px;
  color: #fa8c16;
}

.error-title {
  font-size: 16px;
  font-weight: 600;
  color: #fa8c16;
}

.error-content {
  background: #fff7e6;
  border-radius: 8px;
  padding: 15px;
}

.error-item {
  margin-bottom: 15px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.error-label {
  display: block;
  font-size: 13px;
  color: #666;
  margin-bottom: 5px;
}

.error-text {
  font-size: 14px;
  color: #d46b08;
  margin: 0;
}
</style>