<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import * as echarts from 'echarts'
import { PieChart, ArrowUp, Aim, Check, Trophy, Warning, Calendar, Histogram } from '@element-plus/icons-vue'

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const stats = ref({
  totalTrades: 156,
  winTrades: 98,
  winRate: 62.8,
  totalProfit: 45860.50,
  avgProfit: 294.0,
  maxWin: 12580.00,
  maxLoss: -8320.00,
  sharpeRatio: 1.85,
  maxDrawdown: 12.5,
  profitFactor: 2.15
})

const weeklyStats = ref<Array<{
  day: string
  trades: number
  profit: number
  winRate: number
}>>([])

const profitDistribution = ref<Array<{
  range: string
  count: number
  percentage: number
}>>([
  { range: '-5000以下', count: 8, percentage: 5.1 },
  { range: '-5000~-1000', count: 15, percentage: 9.6 },
  { range: '-1000~0', count: 22, percentage: 14.1 },
  { range: '0~1000', count: 35, percentage: 22.4 },
  { range: '1000~5000', count: 48, percentage: 30.8 },
  { range: '5000以上', count: 28, percentage: 18.0 }
])

const strategyPerformance = ref<Array<{
  name: string
  profit: number
  profitPercent: number
  winRate: number
  trades: number
}>>([
  { name: '均线交叉策略', profit: 18560.00, profitPercent: 12.5, winRate: 68.5, trades: 45 },
  { name: '布林带突破', profit: 12320.00, profitPercent: 8.2, winRate: 62.3, trades: 38 },
  { name: 'RSI反转策略', profit: -3520.00, profitPercent: -2.3, winRate: 45.8, trades: 32 },
  { name: '跨期套利', profit: 18500.00, profitPercent: 15.3, winRate: 78.2, trades: 41 }
])

const winRate = computed(() => {
  return ((stats.value.winTrades / stats.value.totalTrades) * 100).toFixed(1)
})

const profitColor = computed(() => {
  return stats.value.totalProfit >= 0 ? '#22c55e' : '#ef4444'
})

function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  
  const data = weeklyStats.value
  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    grid: {
      left: '3%',
      right: '3%',
      top: '10%',
      bottom: '15%',
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10, 22, 40, 0.95)',
      borderColor: 'rgba(0, 212, 255, 0.3)',
      textStyle: { color: '#fff' }
    },
    legend: {
      data: ['盈亏', '胜率'],
      textStyle: { color: 'rgba(255,255,255,0.6)' },
      top: 0
    },
    xAxis: {
      type: 'category',
      data: data.map(d => d.day),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
      axisLabel: { color: 'rgba(255,255,255,0.5)' }
    },
    yAxis: [
      {
        type: 'value',
        name: '盈亏',
        nameTextStyle: { color: 'rgba(255,255,255,0.5)' },
        axisLine: { show: false },
        axisLabel: { color: 'rgba(255,255,255,0.5)' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
      },
      {
        type: 'value',
        name: '胜率',
        nameTextStyle: { color: 'rgba(255,255,255,0.5)' },
        axisLine: { show: false },
        axisLabel: { color: 'rgba(255,255,255,0.5)', formatter: '{value}%' },
        splitLine: { show: false },
        min: 0,
        max: 100
      }
    ],
    series: [
      {
        name: '盈亏',
        type: 'bar',
        data: data.map(d => d.profit),
        itemStyle: {
          color: function(params: { dataIndex: number }) {
            return data[params.dataIndex].profit >= 0 ? '#22c55e' : '#ef4444'
          },
          borderRadius: [4, 4, 0, 0]
        }
      },
      {
        name: '胜率',
        type: 'line',
        yAxisIndex: 1,
        data: data.map(d => d.winRate),
        smooth: true,
        lineStyle: { color: '#00d4ff', width: 2 },
        itemStyle: { color: '#00d4ff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0, 212, 255, 0.3)' },
            { offset: 1, color: 'rgba(0, 212, 255, 0.05)' }
          ])
        }
      }
    ]
  }
  
  chartInstance.setOption(option)
  window.addEventListener('resize', handleResize)
}

function handleResize() {
  chartInstance?.resize()
}

onMounted(() => {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  for (let i = 0; i < 7; i++) {
    const profit = (Math.random() - 0.3) * 10000
    weeklyStats.value.push({
      day: days[i],
      trades: Math.floor(Math.random() * 15) + 5,
      profit: parseFloat(profit.toFixed(2)),
      winRate: parseFloat((50 + Math.random() * 30).toFixed(1))
    })
  }
  
  initChart()
})
</script>

<template>
  <div class="statistics-container">
    <div class="summary-panel">
      <div class="panel-header">
        <PieChart class="icon" />
        <span>交易概览</span>
      </div>
      
      <div class="summary-cards">
        <div class="summary-card main">
          <div class="card-header">
            <span class="label">总收益</span>
            <span 
              class="value"
              :class="profitColor === '#22c55e' ? 'profit' : 'loss'"
            >
              {{ stats.totalProfit >= 0 ? '+' : '' }}¥{{ stats.totalProfit.toLocaleString() }}
            </span>
          </div>
          <div class="card-body">
            <div class="mini-stat">
              <span class="mini-label">总交易</span>
              <span class="mini-value">{{ stats.totalTrades }} 笔</span>
            </div>
            <div class="mini-stat">
              <span class="mini-label">胜率</span>
              <span class="mini-value">{{ winRate }}%</span>
            </div>
          </div>
        </div>
        
        <div class="summary-card">
          <ArrowUp class="card-icon" />
          <div class="card-info">
            <span class="label">平均盈利</span>
            <span class="value profit">+¥{{ stats.avgProfit.toFixed(0) }}</span>
          </div>
        </div>
        
        <div class="summary-card">
          <Trophy class="card-icon" />
          <div class="card-info">
            <span class="label">最大盈利</span>
            <span class="value profit">+¥{{ stats.maxWin.toLocaleString() }}</span>
          </div>
        </div>
        
        <div class="summary-card">
          <Warning class="card-icon" />
          <div class="card-info">
            <span class="label">最大亏损</span>
            <span class="value loss">{{ stats.maxLoss.toLocaleString() }}</span>
          </div>
        </div>
        
        <div class="summary-card">
          <Aim class="card-icon" />
          <div class="card-info">
            <span class="label">夏普比率</span>
            <span class="value">{{ stats.sharpeRatio }}</span>
          </div>
        </div>
        
        <div class="summary-card">
          <Check class="card-icon" />
          <div class="card-info">
            <span class="label">最大回撤</span>
            <span class="value loss">{{ stats.maxDrawdown }}%</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="chart-panel">
      <div class="panel-header">
        <Histogram class="icon" />
        <span>本周盈亏趋势</span>
        <span class="period">
          <Calendar class="icon" /> 本周
        </span>
      </div>
      <div ref="chartRef" class="chart-content"></div>
    </div>
    
    <div class="detail-panel">
      <div class="panel-header">
        <Activity class="icon" />
        <span>收益分布</span>
      </div>
      <div class="distribution-list">
        <div 
          v-for="item in profitDistribution" 
          :key="item.range"
          class="distribution-item"
        >
          <span class="range">{{ item.range }}</span>
          <div class="progress-bar">
            <div 
              class="progress-fill"
              :style="{ width: item.percentage + '%' }"
              :class="{ positive: item.range.includes('~') ? parseInt(item.range.split('~')[0]) >= 0 : item.range.includes('以上'), negative: !item.range.includes('以上') && !item.range.includes('~') ? true : parseInt(item.range.split('~')[0]) < 0 }"
            ></div>
          </div>
          <span class="percentage">{{ item.percentage }}%</span>
          <span class="count">({{ item.count }})</span>
        </div>
      </div>
    </div>
    
    <div class="strategy-panel">
      <div class="panel-header">
        <PieChart class="icon" />
        <span>策略表现</span>
      </div>
      <div class="strategy-table">
        <table>
          <thead>
            <tr>
              <th>策略名称</th>
              <th>收益</th>
              <th>收益率</th>
              <th>胜率</th>
              <th>交易次数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="strategy in strategyPerformance" :key="strategy.name">
              <td>{{ strategy.name }}</td>
              <td :class="strategy.profit >= 0 ? 'profit' : 'loss'">
                {{ strategy.profit >= 0 ? '+' : '' }}¥{{ strategy.profit.toLocaleString() }}
              </td>
              <td :class="strategy.profitPercent >= 0 ? 'profit' : 'loss'">
                {{ strategy.profitPercent >= 0 ? '+' : '' }}{{ strategy.profitPercent.toFixed(1) }}%
              </td>
              <td>{{ strategy.winRate }}%</td>
              <td>{{ strategy.trades }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.statistics-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px;
}

.summary-panel {
  width: 280px;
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
  
  .summary-cards {
    padding: 15px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    
    .summary-card {
      padding: 12px;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 10px;
      
      &.main {
        background: rgba(0, 212, 255, 0.05);
        border: 1px solid rgba(0, 212, 255, 0.15);
        
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          
          .label {
            font-size: 12px;
            color: rgba(255, 255, 255, 0.5);
          }
          
          .value {
            font-size: 20px;
            font-weight: bold;
            font-family: 'Courier New', monospace;
            
            &.profit { color: #22c55e; }
            &.loss { color: #ef4444; }
          }
        }
        
        .card-body {
          display: flex;
          justify-content: space-around;
          
          .mini-stat {
            text-align: center;
            
            .mini-label {
              display: block;
              font-size: 11px;
              color: rgba(255, 255, 255, 0.4);
              margin-bottom: 4px;
            }
            
            .mini-value {
              font-size: 14px;
              font-weight: 600;
              color: #fff;
            }
          }
        }
      }
      
      &:not(.main) {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .card-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 212, 255, 0.1);
          border-radius: 10px;
          color: #00d4ff;
        }
        
        .card-info {
          flex: 1;
          
          .label {
            display: block;
            font-size: 11px;
            color: rgba(255, 255, 255, 0.5);
            margin-bottom: 4px;
          }
          
          .value {
            font-size: 15px;
            font-weight: 600;
            color: #fff;
            font-family: 'Courier New', monospace;
            
            &.profit { color: #22c55e; }
            &.loss { color: #ef4444; }
          }
        }
      }
    }
  }
}

.chart-panel {
  flex: 1;
  min-width: 500px;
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
    
    .icon {
      width: 18px;
      height: 18px;
      margin-right: 8px;
    }
    
    .period {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      color: rgba(0, 212, 255, 0.7);
      padding: 5px 10px;
      background: rgba(0, 212, 255, 0.1);
      border-radius: 6px;
      
      .icon {
        width: 12px;
        height: 12px;
      }
    }
  }
  
  .chart-content {
    flex: 1;
    padding: 10px;
  }
}

.detail-panel {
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
  
  .distribution-list {
    flex: 1;
    overflow: auto;
    padding: 15px;
    
    .distribution-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      
      &:last-child {
        border-bottom: none;
      }
      
      .range {
        width: 80px;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.7);
      }
      
      .progress-bar {
        flex: 1;
        height: 8px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 4px;
        overflow: hidden;
        
        .progress-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 0.5s ease;
          
          &.positive { background: linear-gradient(90deg, #22c55e 0%, #16a34a 100%); }
          &.negative { background: linear-gradient(90deg, #ef4444 0%, #dc2626 100%); }
        }
      }
      
      .percentage {
        width: 40px;
        font-size: 12px;
        color: #fff;
        text-align: right;
      }
      
      .count {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.4);
      }
    }
  }
}

.strategy-panel {
  width: calc(100% - 390px);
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
  
  .strategy-table {
    flex: 1;
    overflow: auto;
    padding: 10px;
    
    table {
      width: 100%;
      border-collapse: collapse;
      
      th, td {
        padding: 12px 15px;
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
        
        &.profit { color: #22c55e; }
        &.loss { color: #ef4444; }
      }
    }
  }
}
</style>