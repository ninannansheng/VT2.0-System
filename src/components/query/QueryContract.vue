<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const searchProduct = ref('')
const exchange = ref('')
const contractMonth = ref('')
const contractStatus = ref<string[]>([])
const contractType = ref('')

const currentPage = ref(1)
const pageSize = ref(20)
const sortField = ref('contractCode')
const sortOrder = ref<'asc' | 'desc'>('asc')
const showDetailModal = ref(false)
const currentContract = ref<Contract | null>(null)

interface Contract {
  contractCode: string
  contractName: string
  exchange: string
  exchangeName: string
  contractMonth: string
  contractType: 'main' | 'normal'
  contractTypeName: string
  tradingUnit: string
  minPriceChange: string
  marginRatio: string
  limitUpDown: string
  listingDate: string
  lastTradeDate: string
  deliveryDate: string
  status: 'active' | 'inactive' | 'delivered'
  statusName: string
  rules?: string
  deliveryRules?: string
}

const mockContracts = ref<Contract[]>([
  {
    contractCode: 'rb2410',
    contractName: '螺纹钢2410',
    exchange: 'SHFE',
    exchangeName: '上海期货交易所',
    contractMonth: '2410',
    contractType: 'main',
    contractTypeName: '主力合约',
    tradingUnit: '10吨/手',
    minPriceChange: '1元/吨',
    marginRatio: '10%',
    limitUpDown: '±4%',
    listingDate: '2024-01-08',
    lastTradeDate: '2024-10-15',
    deliveryDate: '2024-10-20',
    status: 'active',
    statusName: '活跃',
    rules: '交易时间：上午9:00-11:30，下午13:30-15:00；最后交易日为合约月份15日（遇法定节假日顺延）；交割方式为实物交割。',
    deliveryRules: '交割品级：符合国标GB/T 1499.2-2018《钢筋混凝土用钢 第2部分：热轧带肋钢筋》的HRB400或HRB400E牌号的钢筋。'
  },
  {
    contractCode: 'sc2412',
    contractName: '原油2412',
    exchange: 'INE',
    exchangeName: '上海国际能源交易中心',
    contractMonth: '2412',
    contractType: 'main',
    contractTypeName: '主力合约',
    tradingUnit: '1000桶/手',
    minPriceChange: '0.1元/桶',
    marginRatio: '12%',
    limitUpDown: '±8%',
    listingDate: '2024-03-01',
    lastTradeDate: '2024-12-18',
    deliveryDate: '2024-12-23',
    status: 'active',
    statusName: '活跃',
    rules: '交易时间：上午9:00-11:30，下午13:30-15:00，夜盘21:00-02:30；最后交易日为合约月份前一个月的最后一个交易日；交割方式为实物交割。',
    deliveryRules: '交割品级：中质含硫原油，交割地点为上海国际能源交易中心指定交割仓库。'
  },
  {
    contractCode: 'i2410',
    contractName: '铁矿石2410',
    exchange: 'DCE',
    exchangeName: '大连商品交易所',
    contractMonth: '2410',
    contractType: 'main',
    contractTypeName: '主力合约',
    tradingUnit: '100吨/手',
    minPriceChange: '0.5元/吨',
    marginRatio: '12%',
    limitUpDown: '±6%',
    listingDate: '2024-01-05',
    lastTradeDate: '2024-10-14',
    deliveryDate: '2024-10-18',
    status: 'active',
    statusName: '活跃',
    rules: '交易时间：上午9:00-11:30，下午13:30-15:00，夜盘21:00-23:30；最后交易日为合约月份第10个交易日；交割方式为实物交割。',
    deliveryRules: '交割品级：铁矿石粉矿，铁品位≥62%。'
  },
  {
    contractCode: 'zn2410',
    contractName: '锌2410',
    exchange: 'SHFE',
    exchangeName: '上海期货交易所',
    contractMonth: '2410',
    contractType: 'normal',
    contractTypeName: '非主力合约',
    tradingUnit: '5吨/手',
    minPriceChange: '5元/吨',
    marginRatio: '10%',
    limitUpDown: '±4%',
    listingDate: '2024-01-08',
    lastTradeDate: '2024-10-15',
    deliveryDate: '2024-10-20',
    status: 'inactive',
    statusName: '不活跃'
  },
  {
    contractCode: 'cu2409',
    contractName: '铜2409',
    exchange: 'SHFE',
    exchangeName: '上海期货交易所',
    contractMonth: '2409',
    contractType: 'normal',
    contractTypeName: '非主力合约',
    tradingUnit: '5吨/手',
    minPriceChange: '10元/吨',
    marginRatio: '10%',
    limitUpDown: '±4%',
    listingDate: '2023-09-01',
    lastTradeDate: '2024-09-16',
    deliveryDate: '2024-09-20',
    status: 'delivered',
    statusName: '已交割'
  },
  {
    contractCode: 'ru2501',
    contractName: '天然橡胶2501',
    exchange: 'SHFE',
    exchangeName: '上海期货交易所',
    contractMonth: '2501',
    contractType: 'normal',
    contractTypeName: '非主力合约',
    tradingUnit: '10吨/手',
    minPriceChange: '5元/吨',
    marginRatio: '12%',
    limitUpDown: '±4%',
    listingDate: '2024-07-01',
    lastTradeDate: '2025-01-15',
    deliveryDate: '2025-01-20',
    status: 'active',
    statusName: '活跃',
    rules: '交易时间：上午9:00-11:30，下午13:30-15:00，夜盘21:00-23:00；最后交易日为合约月份15日；交割方式为实物交割。',
    deliveryRules: '交割品级：国产一级标准橡胶（SCR WF）或进口3号烟片胶。'
  },
  {
    contractCode: 'au2412',
    contractName: '黄金2412',
    exchange: 'SHFE',
    exchangeName: '上海期货交易所',
    contractMonth: '2412',
    contractType: 'main',
    contractTypeName: '主力合约',
    tradingUnit: '1000克/手',
    minPriceChange: '0.01元/克',
    marginRatio: '10%',
    limitUpDown: '±3%',
    listingDate: '2024-06-01',
    lastTradeDate: '2024-12-19',
    deliveryDate: '2024-12-24',
    status: 'active',
    statusName: '活跃',
    rules: '交易时间：上午9:00-11:30，下午13:30-15:00，夜盘21:00-02:30；最后交易日为合约月份倒数第5个交易日；交割方式为实物交割。',
    deliveryRules: '交割品级：金含量不低于99.99%的国产金锭及经交易所认可的伦敦金银市场协会（LBMA）合格供货商或精炼厂生产的标准金锭。'
  },
  {
    contractCode: 'ag2412',
    contractName: '白银2412',
    exchange: 'SHFE',
    exchangeName: '上海期货交易所',
    contractMonth: '2412',
    contractType: 'normal',
    contractTypeName: '非主力合约',
    tradingUnit: '15千克/手',
    minPriceChange: '1元/千克',
    marginRatio: '10%',
    limitUpDown: '±4%',
    listingDate: '2024-06-01',
    lastTradeDate: '2024-12-19',
    deliveryDate: '2024-12-24',
    status: 'inactive',
    statusName: '不活跃'
  }
])

const filteredContracts = computed(() => {
  let result = [...mockContracts.value]
  
  if (searchProduct.value) {
    const search = searchProduct.value.toLowerCase()
    result = result.filter(c => 
      c.contractCode.toLowerCase().includes(search) || 
      c.contractName.toLowerCase().includes(search)
    )
  }
  if (exchange.value) {
    result = result.filter(c => c.exchange === exchange.value)
  }
  if (contractMonth.value) {
    result = result.filter(c => c.contractMonth === contractMonth.value)
  }
  if (contractStatus.value.length > 0) {
    result = result.filter(c => contractStatus.value.includes(c.status))
  }
  if (contractType.value) {
    result = result.filter(c => c.contractType === contractType.value)
  }
  
  result.sort((a, b) => {
    const aVal = a[sortField.value as keyof Contract]
    const bVal = b[sortField.value as keyof Contract]
    if (sortOrder.value === 'asc') {
      return String(aVal) > String(bVal) ? 1 : -1
    }
    return String(aVal) < String(bVal) ? 1 : -1
  })
  
  return result
})

const paginatedContracts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredContracts.value.slice(start, start + pageSize.value)
})

const totalPages = computed(() => Math.ceil(filteredContracts.value.length / pageSize.value))

function sort(field: keyof Contract) {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'asc'
  }
}

function viewDetail(contract: Contract) {
  currentContract.value = contract
  showDetailModal.value = true
}

function closeDetailModal() {
  showDetailModal.value = false
  currentContract.value = null
}

function goToMarket(contractCode: string) {
  router.push(`/market/default?product=${contractCode}`)
}

function resetFilters() {
  searchProduct.value = ''
  exchange.value = ''
  contractMonth.value = ''
  contractStatus.value = []
  contractType.value = ''
}

function exportData() {
  const data = filteredContracts.value.map(c => ({
    '合约代码': c.contractCode,
    '合约名称': c.contractName,
    '交易所': c.exchangeName,
    '合约月份': c.contractMonth,
    '合约类型': c.contractTypeName,
    '交易单位': c.tradingUnit,
    '最小变动价位': c.minPriceChange,
    '保证金比例': c.marginRatio,
    '涨跌停板幅度': c.limitUpDown,
    '上市日期': c.listingDate,
    '最后交易日': c.lastTradeDate,
    '交割日期': c.deliveryDate,
    '当前状态': c.statusName
  }))
  const csv = [Object.keys(data[0]).join(','), ...data.map(row => Object.values(row).join(','))].join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `合约信息_${new Date().toLocaleDateString()}.csv`
  link.click()
}

const exchangeOptions = [
  { id: 'SHFE', name: '上海期货交易所' },
  { id: 'DCE', name: '大连商品交易所' },
  { id: 'CZCE', name: '郑州商品交易所' },
  { id: 'INE', name: '上海国际能源交易中心' }
]

const statusOptions = [
  { id: 'active', name: '活跃' },
  { id: 'inactive', name: '不活跃' },
  { id: 'delivered', name: '已交割' }
]
</script>

<template>
  <div class="query-container">
    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-item">
          <label class="filter-label">品种搜索</label>
          <input 
            v-model="searchProduct" 
            type="text" 
            placeholder="输入合约代码或名称..." 
            class="filter-input"
          />
        </div>
        <div class="filter-item">
          <label class="filter-label">交易所</label>
          <select v-model="exchange" class="filter-select">
            <option value="">全部</option>
            <option v-for="opt in exchangeOptions" :key="opt.id" :value="opt.id">
              {{ opt.name }}
            </option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label">合约月份</label>
          <input v-model="contractMonth" type="text" placeholder="如：2410" class="filter-input" />
        </div>
        <div class="filter-item">
          <label class="filter-label">合约类型</label>
          <select v-model="contractType" class="filter-select">
            <option value="">全部</option>
            <option value="main">主力合约</option>
            <option value="normal">非主力合约</option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label">合约状态</label>
          <div class="filter-checkbox-group">
            <label v-for="opt in statusOptions" :key="opt.id" class="checkbox-item">
              <input 
                type="checkbox" 
                :value="opt.id" 
                v-model="contractStatus"
                class="filter-checkbox"
              />
              <span>{{ opt.name }}</span>
            </label>
          </div>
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
            <th @click="sort('contractCode')">合约代码</th>
            <th @click="sort('contractName')">合约名称</th>
            <th @click="sort('exchangeName')">交易所</th>
            <th @click="sort('contractMonth')">合约月份</th>
            <th @click="sort('contractTypeName')">合约类型</th>
            <th>交易单位</th>
            <th>保证金比例</th>
            <th>涨跌停板</th>
            <th @click="sort('statusName')">当前状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="contract in paginatedContracts" :key="contract.contractCode">
            <td>
              <a href="#" class="code-link" @click.prevent="goToMarket(contract.contractCode)">
                {{ contract.contractCode }}
              </a>
            </td>
            <td>{{ contract.contractName }}</td>
            <td>{{ contract.exchangeName }}</td>
            <td>{{ contract.contractMonth }}</td>
            <td :class="contract.contractType === 'main' ? 'main-contract' : ''">
              {{ contract.contractTypeName }}
            </td>
            <td>{{ contract.tradingUnit }}</td>
            <td>{{ contract.marginRatio }}</td>
            <td>{{ contract.limitUpDown }}</td>
            <td :class="'status-' + contract.status">
              {{ contract.statusName }}
            </td>
            <td>
              <button class="btn btn-link" @click="viewDetail(contract)">查看详情</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="filteredContracts.length === 0" class="empty-state">
        <span>暂无相关合约记录</span>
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

    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal()">
      <div class="modal-content large-modal" @click.stop>
        <div class="modal-header">
          <h3>{{ currentContract?.contractName }} - 合约详情</h3>
          <button class="modal-close" @click="closeDetailModal()">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">合约代码</span>
              <span class="detail-value">{{ currentContract?.contractCode }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">合约名称</span>
              <span class="detail-value">{{ currentContract?.contractName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">交易所</span>
              <span class="detail-value">{{ currentContract?.exchangeName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">合约月份</span>
              <span class="detail-value">{{ currentContract?.contractMonth }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">合约类型</span>
              <span class="detail-value" :class="currentContract?.contractType === 'main' ? 'main-contract' : ''">
                {{ currentContract?.contractTypeName }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">交易单位</span>
              <span class="detail-value">{{ currentContract?.tradingUnit }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">最小变动价位</span>
              <span class="detail-value">{{ currentContract?.minPriceChange }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">保证金比例</span>
              <span class="detail-value">{{ currentContract?.marginRatio }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">涨跌停板幅度</span>
              <span class="detail-value">{{ currentContract?.limitUpDown }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">上市日期</span>
              <span class="detail-value">{{ currentContract?.listingDate }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">最后交易日</span>
              <span class="detail-value">{{ currentContract?.lastTradeDate }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">交割日期</span>
              <span class="detail-value">{{ currentContract?.deliveryDate }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">当前状态</span>
              <span class="detail-value" :class="'status-' + currentContract?.status">
                {{ currentContract?.statusName }}
              </span>
            </div>
          </div>
          
          <div v-if="currentContract?.rules" class="rules-section">
            <h4>合约规则</h4>
            <p>{{ currentContract.rules }}</p>
          </div>
          
          <div v-if="currentContract?.deliveryRules" class="rules-section">
            <h4>交割规则</h4>
            <p>{{ currentContract.deliveryRules }}</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="goToMarket(currentContract?.contractCode || '')">查看行情</button>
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

.filter-checkbox-group {
  display: flex;
  gap: 15px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 5px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 13px;
  cursor: pointer;

  input {
    accent-color: #00d4ff;
  }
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
  }
}

.code-link {
  color: #00d4ff;
  text-decoration: underline;
  cursor: pointer;

  &:hover {
    color: #00e5ff;
  }
}

.main-contract {
  color: #00d4ff;
  font-weight: bold;
}

.status-active {
  color: #22c55e;
}

.status-inactive {
  color: rgba(255, 255, 255, 0.5);
}

.status-delivered {
  color: #f97316;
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

  &.large-modal {
    width: 600px;
    max-height: 80vh;
  }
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
  max-height: 500px;
  overflow: auto;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.detail-item {
  display: flex;
  flex-direction: column;

  .detail-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    margin-bottom: 5px;
  }

  .detail-value {
    font-size: 14px;
    color: #fff;
  }
}

.rules-section {
  margin-bottom: 20px;
  padding: 15px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;

  h4 {
    color: #00d4ff;
    font-size: 14px;
    margin: 0 0 10px 0;
  }

  p {
    color: rgba(255, 255, 255, 0.8);
    font-size: 13px;
    line-height: 1.6;
    margin: 0;
  }
}

.modal-footer {
  padding: 15px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>