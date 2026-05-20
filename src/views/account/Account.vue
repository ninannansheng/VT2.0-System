<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { Wallet, CreditCard, TrendCharts, Calendar, ArrowUp, ArrowDown } from '@element-plus/icons-vue'

const userStore = useUserStore()

const transactionHistory = ref<Array<{
  id: string
  type: string
  amount: number
  balance: number
  time: string
  description: string
}>>([])

const positionList = ref<Array<{
  code: string
  name: string
  direction: string
  quantity: number
  avgCost: number
  currentPrice: number
  profit: number
  profitPercent: number
  margin: number
}>>([])

const accountHistory = ref<Array<{
  date: string
  totalAssets: number
  change: number
}>>([])

onMounted(() => {
  transactionHistory.value = [
    { id: 'TXN001', type: 'deposit', amount: 50000.00, balance: 50000.00, time: '2024-01-15 09:30:00', description: '入金' },
    { id: 'TXN002', type: 'trade', amount: -28000.00, balance: 22000.00, time: '2024-01-15 10:15:23', description: '买入IF2403合约' },
    { id: 'TXN003', type: 'trade', amount: 32500.00, balance: 54500.00, time: '2024-01-15 11:20:45', description: '卖出IF2403合约' },
    { id: 'TXN004', type: 'fee', amount: -150.00, balance: 54350.00, time: '2024-01-15 15:00:00', description: '交易手续费' },
    { id: 'TXN005', type: 'withdraw', amount: -10000.00, balance: 44350.00, time: '2024-01-16 10:00:00', description: '出金' }
  ]
  
  positionList.value = [
    { code: 'IF2403', name: '沪深300股指期货', direction: '多', quantity: 2, avgCost: 4518.5, currentPrice: 4523.6, profit: 10.2, profitPercent: 0.11, margin: 90000.00 },
    { code: 'CU2404', name: '铜期货', direction: '多', quantity: 5, avgCost: 72250.0, currentPrice: 72345.0, profit: 475.0, profitPercent: 0.13, margin: 180000.00 },
    { code: 'AU2404', name: '黄金期货', direction: '空', quantity: 3, avgCost: 4250.0, currentPrice: 4235.6, profit: 14.4, profitPercent: 0.34, margin: 252000.00 }
  ]
  
  const baseAssets = 1200000
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    accountHistory.value.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      totalAssets: baseAssets + (Math.random() - 0.5) * 50000,
      change: (Math.random() - 0.5) * 5
    })
  }
})
</script>

<template>
  <div class="account-container">
    <div class="overview-panel">
      <div class="panel-header">
        <Wallet class="icon" />
        <span>账户概览</span>
      </div>
      
      <div class="overview-cards">
        <div class="overview-card total">
          <div class="card-icon">
            <Wallet class="icon" />
          </div>
          <div class="card-info">
            <div class="card-label">总资产</div>
            <div class="card-value">¥{{ userStore.accountInfo?.totalAssets.toLocaleString() || '0' }}</div>
          </div>
        </div>
        
        <div class="overview-card available">
          <div class="card-icon">
            <CreditCard class="icon" />
          </div>
          <div class="card-info">
            <div class="card-label">可用资金</div>
            <div class="card-value">¥{{ userStore.accountInfo?.availableFunds.toLocaleString() || '0' }}</div>
          </div>
        </div>
        
        <div class="overview-card margin">
          <div class="card-icon">
            <TrendCharts class="icon" />
          </div>
          <div class="card-info">
            <div class="card-label">保证金</div>
            <div class="card-value">¥{{ userStore.accountInfo?.margin.toLocaleString() || '0' }}</div>
          </div>
        </div>
        
        <div class="overview-card frozen">
          <div class="card-icon">
            <File class="icon" />
          </div>
          <div class="card-info">
            <div class="card-label">冻结保证金</div>
            <div class="card-value">¥{{ userStore.accountInfo?.frozenMargin.toLocaleString() || '0' }}</div>
          </div>
        </div>
      </div>
      
      <div class="assets-chart">
        <div class="chart-header">
          <span>资产走势</span>
          <span class="period">近7天</span>
        </div>
        <div class="chart-content">
          <div class="chart-bars">
            <div 
              v-for="(item, index) in accountHistory" 
              :key="index"
              class="bar-item"
            >
              <div 
                class="bar" 
                :style="{ height: ((item.totalAssets - 1150000) / 100000 * 100) + '%' }"
                :class="{ positive: item.change >= 0, negative: item.change < 0 }"
              ></div>
              <span class="bar-label">{{ item.date }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="position-panel">
      <div class="panel-header">
        <span>持仓明细</span>
      </div>
      
      <div class="position-table">
        <table>
          <thead>
            <tr>
              <th>合约代码</th>
              <th>合约名称</th>
              <th>方向</th>
              <th>持仓数量</th>
              <th>持仓成本</th>
              <th>现价</th>
              <th>盈亏</th>
              <th>盈亏比</th>
              <th>保证金</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="pos in positionList" :key="pos.code">
              <td>{{ pos.code }}</td>
              <td>{{ pos.name }}</td>
              <td><span class="direction-tag" :class="pos.direction === '多' ? 'long' : 'short'">{{ pos.direction }}</span></td>
              <td>{{ pos.quantity }}</td>
              <td>{{ pos.avgCost.toFixed(2) }}</td>
              <td>{{ pos.currentPrice.toFixed(2) }}</td>
              <td :class="pos.profit >= 0 ? 'profit' : 'loss'">
                {{ pos.profit >= 0 ? '+' : '' }}{{ pos.profit.toFixed(2) }}
              </td>
              <td :class="pos.profitPercent >= 0 ? 'profit' : 'loss'">
                {{ pos.profitPercent >= 0 ? '+' : '' }}{{ pos.profitPercent.toFixed(2) }}%
              </td>
              <td>¥{{ pos.margin.toLocaleString() }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <div class="transaction-panel">
      <div class="panel-header">
        <span>资金流水</span>
        <div class="filter-tabs">
          <button class="filter-btn active">全部</button>
          <button class="filter-btn">入金</button>
          <button class="filter-btn">出金</button>
          <button class="filter-btn">交易</button>
        </div>
      </div>
      
      <div class="transaction-table">
        <table>
          <thead>
            <tr>
              <th>时间</th>
              <th>类型</th>
              <th>金额</th>
              <th>余额</th>
              <th>描述</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tx in transactionHistory" :key="tx.id">
              <td><Calendar class="time-icon" />{{ tx.time }}</td>
              <td>
                <span class="type-tag" :class="tx.type">
                  <component :is="tx.type === 'deposit' || tx.type === 'trade' && tx.amount > 0 ? ArrowUp : ArrowDown" class="type-icon" />
                  {{ tx.description }}
                </span>
              </td>
              <td :class="tx.amount >= 0 ? 'profit' : 'loss'">
                {{ tx.amount >= 0 ? '+' : '' }}¥{{ tx.amount.toLocaleString() }}
              </td>
              <td>¥{{ tx.balance.toLocaleString() }}</td>
              <td>{{ tx.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.account-container {
  width: 100%;
  height: 100%;
  display: flex;
  gap: 10px;
  padding: 10px;
}

.overview-panel {
  width: 380px;
  display: flex;
  flex-direction: column;
  background: rgba(13, 31, 53, 0.8);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  overflow: hidden;
  
  .panel-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 15px 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 14px;
    font-weight: 600;
    color: #00d4ff;
    
    .icon {
      width: 18px;
      height: 18px;
    }
  }
  
  .overview-cards {
    padding: 15px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    
    .overview-card {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 15px;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 10px;
      
      .card-icon {
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 10px;
        
        .icon {
          width: 20px;
          height: 20px;
        }
      }
      
      .card-info {
        flex: 1;
        
        .card-label {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.5);
          margin-bottom: 5px;
        }
        
        .card-value {
          font-size: 18px;
          font-weight: 600;
          color: #fff;
          font-family: 'Courier New', monospace;
        }
      }
      
      &.total .card-icon { background: rgba(0, 212, 255, 0.15); color: #00d4ff; }
      &.available .card-icon { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
      &.margin .card-icon { background: rgba(251, 191, 36, 0.15); color: #fbbf24; }
      &.frozen .card-icon { background: rgba(156, 163, 175, 0.15); color: #9ca3af; }
    }
  }
  
  .assets-chart {
    flex: 1;
    padding: 15px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    
    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.7);
      
      .period {
        font-size: 11px;
        color: rgba(0, 212, 255, 0.7);
        padding: 3px 8px;
        background: rgba(0, 212, 255, 0.1);
        border-radius: 4px;
      }
    }
    
    .chart-content {
      height: 150px;
      display: flex;
      align-items: flex-end;
      
      .chart-bars {
        flex: 1;
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        height: 100%;
        
        .bar-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: 1;
          
          .bar {
            width: 24px;
            min-height: 4px;
            background: linear-gradient(180deg, #00d4ff 0%, #0066aa 100%);
            border-radius: 4px 4px 0 0;
            transition: height 0.3s ease;
            
            &.negative {
              background: linear-gradient(180deg, #ef4444 0%, #aa3333 100%);
            }
          }
          
          .bar-label {
            font-size: 10px;
            color: rgba(255, 255, 255, 0.4);
            margin-top: 8px;
          }
        }
      }
    }
  }
}

.position-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: rgba(13, 31, 53, 0.8);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  overflow: hidden;
  
  .panel-header {
    padding: 15px 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 14px;
    font-weight: 600;
    color: #00d4ff;
  }
  
  .position-table {
    flex: 1;
    overflow: auto;
    padding: 10px;
    
    table {
      width: 100%;
      border-collapse: collapse;
      
      th, td {
        padding: 12px 10px;
        text-align: left;
        font-size: 13px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      }
      
      th {
        color: rgba(255, 255, 255, 0.5);
        font-weight: 500;
      }
      
      td {
        color: #fff;
        
        .direction-tag {
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
          
          &.long { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
          &.short { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
        }
        
        &.profit { color: #22c55e; }
        &.loss { color: #ef4444; }
      }
    }
  }
}

.transaction-panel {
  width: 450px;
  display: flex;
  flex-direction: column;
  background: rgba(13, 31, 53, 0.8);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  overflow: hidden;
  
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 14px;
    font-weight: 600;
    color: #00d4ff;
    
    .filter-tabs {
      display: flex;
      gap: 5px;
      
      .filter-btn {
        padding: 5px 12px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 6px;
        color: rgba(255, 255, 255, 0.6);
        font-size: 12px;
        cursor: pointer;
        
        &.active {
          background: rgba(0, 212, 255, 0.15);
          border-color: rgba(0, 212, 255, 0.3);
          color: #00d4ff;
        }
      }
    }
  }
  
  .transaction-table {
    flex: 1;
    overflow: auto;
    padding: 10px;
    
    table {
      width: 100%;
      border-collapse: collapse;
      
      th, td {
        padding: 10px 8px;
        text-align: left;
        font-size: 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      }
      
      th {
        color: rgba(255, 255, 255, 0.5);
        font-weight: 500;
      }
      
      td {
        color: #fff;
        
        .time-icon {
          width: 12px;
          height: 12px;
          color: rgba(255, 255, 255, 0.4);
          margin-right: 5px;
        }
        
        .type-tag {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          
          .type-icon {
            width: 12px;
            height: 12px;
          }
          
          &.deposit { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
          &.withdraw { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
          &.trade { background: rgba(0, 212, 255, 0.15); color: #00d4ff; }
          &.fee { background: rgba(156, 163, 175, 0.15); color: #9ca3af; }
        }
        
        &.profit { color: #22c55e; }
        &.loss { color: #ef4444; }
      }
    }
  }
}
</style>