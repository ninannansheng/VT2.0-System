<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Refresh, Clock, Check, User, Warning, CreditCard } from '@element-plus/icons-vue'

interface StrategyRunInfo {
  id: string
  name: string
  type: string
  status: 'running' | 'stopped' | 'error'
  startTime: string
  uptime: string
  totalTrades: number
  profit: number
  winRate: number
  maxDrawdown: number
  currentPosition: string
  lastTradeTime: string
  pnl: number
  sharpeRatio: number
}

const strategies = ref<StrategyRunInfo[]>([
  {
    id: '1',
    name: 'MA均线策略',
    type: '趋势跟踪',
    status: 'running',
    startTime: '2024-01-15 09:00:00',
    uptime: '3小时45分钟',
    totalTrades: 128,
    profit: 25800,
    winRate: 68,
    maxDrawdown: 3.2,
    currentPosition: '多单 2手',
    lastTradeTime: '14:35:22',
    pnl: 1.56,
    sharpeRatio: 2.35
  },
  {
    id: '2',
    name: 'KDJ震荡策略',
    type: '震荡策略',
    status: 'running',
    startTime: '2024-01-15 09:15:00',
    uptime: '3小时30分钟',
    totalTrades: 86,
    profit: 12500,
    winRate: 58,
    maxDrawdown: 2.8,
    currentPosition: '空单 1手',
    lastTradeTime: '14:30:15',
    pnl: 0.82,
    sharpeRatio: 1.82
  },
  {
    id: '3',
    name: '布林带策略',
    type: '突破策略',
    status: 'error',
    startTime: '2024-01-15 10:00:00',
    uptime: '2小时45分钟',
    totalTrades: 45,
    profit: -3200,
    winRate: 42,
    maxDrawdown: 5.6,
    currentPosition: '无持仓',
    lastTradeTime: '11:30:00',
    pnl: -0.25,
    sharpeRatio: -0.45
  },
  {
    id: '4',
    name: 'MACD策略',
    type: '趋势跟踪',
    status: 'stopped',
    startTime: '2024-01-15 09:30:00',
    uptime: '3小时15分钟',
    totalTrades: 23,
    profit: 5600,
    winRate: 74,
    maxDrawdown: 1.8,
    currentPosition: '无持仓',
    lastTradeTime: '12:45:00',
    pnl: 0.42,
    sharpeRatio: 2.15
  }
])

const currentTime = ref('')
let timer: number

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
}

function simulateUpdate() {
  strategies.value.forEach(strategy => {
    if (strategy.status === 'running') {
      strategy.totalTrades += Math.floor(Math.random() * 3)
      const profitChange = (Math.random() * 200 - 100)
      strategy.profit += profitChange
      strategy.pnl = ((strategy.profit / 100000) * 100).toFixed(2) as unknown as number
      strategy.winRate = Math.min(100, Math.max(0, strategy.winRate + (Math.random() * 2 - 1)))
    }
  })
}

const runningCount = computed(() => strategies.value.filter(s => s.status === 'running').length)
const totalProfit = computed(() => strategies.value.reduce((sum, s) => sum + s.profit, 0))
const avgWinRate = computed(() => {
  const running = strategies.value.filter(s => s.status === 'running')
  if (running.length === 0) return 0
  return running.reduce((sum, s) => sum + s.winRate, 0) / running.length
})

onMounted(() => {
  updateTime()
  timer = window.setInterval(() => {
    updateTime()
    simulateUpdate()
  }, 5000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<template>
  <div class="strategy-query-container">
    <div class="query-header">
      <div class="header-title">
        <h2>策略查询</h2>
        <span class="subtitle">实时监控已启用策略的运行情况</span>
      </div>
      <div class="header-info">
        <span class="current-time">{{ currentTime }}</span>
      </div>
    </div>

    <div class="stats-summary">
      <div class="summary-card">
        <div class="summary-icon running">
            <Refresh class="icon" />
          </div>
        <div class="summary-info">
          <div class="summary-value">{{ runningCount }}</div>
          <div class="summary-label">运行中策略</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon profit">
          <TrendingUp class="icon" />
        </div>
        <div class="summary-info">
          <div class="summary-value" :class="{ profit: totalProfit > 0, loss: totalProfit < 0 }">
            {{ totalProfit > 0 ? '+' : '' }}{{ totalProfit.toLocaleString() }}
          </div>
          <div class="summary-label">总盈亏(元)</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon winrate">
            <Circle class="icon" />
          </div>
        <div class="summary-info">
          <div class="summary-value">{{ avgWinRate.toFixed(1) }}%</div>
          <div class="summary-label">平均胜率</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon trades">
          <Zap class="icon" />
        </div>
        <div class="summary-info">
          <div class="summary-value">{{ strategies.reduce((sum, s) => sum + s.totalTrades, 0) }}</div>
          <div class="summary-label">总交易次数</div>
        </div>
      </div>
    </div>

    <div class="strategy-list">
      <div class="list-header">
        <span class="list-title">策略运行状态</span>
        <span class="list-count">共 {{ strategies.length }} 个策略</span>
      </div>

      <div class="strategy-cards">
        <div 
          v-for="strategy in strategies" 
          :key="strategy.id" 
          class="strategy-card"
          :class="{ 
            running: strategy.status === 'running',
            stopped: strategy.status === 'stopped',
            error: strategy.status === 'error'
          }"
        >
          <div class="card-header">
            <div class="header-left">
              <div class="status-indicator" :class="strategy.status"></div>
              <div class="strategy-info">
                <h3 class="strategy-name">{{ strategy.name }}</h3>
                <span class="strategy-type">{{ strategy.type }}</span>
              </div>
            </div>
            <div class="header-right">
              <span 
                class="status-badge" 
                :class="strategy.status"
              >
                <Check v-if="strategy.status === 'running'" class="status-icon" />
                <User v-else-if="strategy.status === 'stopped'" class="status-icon" />
                <Warning v-else class="status-icon" />
                {{ strategy.status === 'running' ? '运行中' : strategy.status === 'stopped' ? '已停止' : '异常' }}
              </span>
            </div>
          </div>

          <div class="card-body">
            <div class="info-grid">
              <div class="info-item">
                <Clock class="item-icon" />
                <div class="item-content">
                  <div class="item-value">{{ strategy.uptime }}</div>
                  <div class="item-label">运行时长</div>
                </div>
              </div>
              <div class="info-item">
                <CreditCard class="item-icon" />
                <div class="item-content">
                  <div class="item-value">{{ strategy.totalTrades }}</div>
                  <div class="item-label">交易次数</div>
                </div>
              </div>
              <div class="info-item">
                <div class="item-icon profit-icon">
                  {{ strategy.profit > 0 ? '↑' : '↓' }}
                </div>
                <div class="item-content">
                  <div class="item-value" :class="{ profit: strategy.profit > 0, loss: strategy.profit < 0 }">
                    {{ strategy.profit > 0 ? '+' : '' }}{{ strategy.profit.toLocaleString() }}
                  </div>
                  <div class="item-label">盈亏(元)</div>
                </div>
              </div>
              <div class="info-item">
                <div class="item-icon rate-icon">%</div>
                <div class="item-content">
                  <div class="item-value">{{ strategy.winRate.toFixed(1) }}%</div>
                  <div class="item-label">胜率</div>
                </div>
              </div>
            </div>

            <div class="profit-summary">
              <div class="profit-item">
                <span class="label">收益率</span>
                <span class="value" :class="{ profit: strategy.pnl > 0, loss: strategy.pnl < 0 }">
                  {{ strategy.pnl > 0 ? '+' : '' }}{{ strategy.pnl }}%
                </span>
              </div>
              <div class="profit-item">
                <span class="label">最大回撤</span>
                <span class="value">{{ strategy.maxDrawdown }}%</span>
              </div>
              <div class="profit-item">
                <span class="label">夏普比率</span>
                <span class="value">{{ strategy.sharpeRatio }}</span>
              </div>
            </div>

            <div class="position-info">
              <div class="position-label">当前持仓</div>
              <div class="position-value">{{ strategy.currentPosition }}</div>
              <div class="last-trade">最后交易: {{ strategy.lastTradeTime }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.strategy-query-container {
  width: 100%;
  min-height: calc(100vh - 60px);
  background: #0a1628;
  padding: 20px;
  box-sizing: border-box;
}

.query-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .header-title {
    h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #fff;
    }
    .subtitle {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.5);
    }
  }

  .header-info {
    .current-time {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.6);
      font-family: 'Courier New', monospace;
    }
  }
}

.stats-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-bottom: 20px;

  .summary-card {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 20px;
    background: rgba(13, 31, 53, 0.8);
    border: 1px solid rgba(0, 212, 255, 0.2);
    border-radius: 12px;

    .summary-icon {
      width: 50px;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;

      .icon {
        width: 24px;
        height: 24px;
      }

      &.running {
        background: rgba(34, 197, 94, 0.2);
        color: #22c55e;
      }

      &.profit {
        background: rgba(59, 130, 246, 0.2);
        color: #3b82f6;
      }

      &.winrate {
        background: rgba(234, 179, 8, 0.2);
        color: #eab308;
      }

      &.trades {
        background: rgba(139, 92, 246, 0.2);
        color: #8b5cf6;
      }
    }

    .summary-info {
      .summary-value {
        font-size: 24px;
        font-weight: bold;
        color: #fff;

        &.profit {
          color: #22c55e;
        }

        &.loss {
          color: #ef4444;
        }
      }

      .summary-label {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
      }
    }
  }
}

.strategy-list {
  .list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    .list-title {
      font-size: 14px;
      font-weight: 500;
      color: #fff;
    }

    .list-count {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
    }
  }

  .strategy-cards {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;

    .strategy-card {
      background: rgba(13, 31, 53, 0.8);
      border: 1px solid rgba(0, 212, 255, 0.2);
      border-radius: 12px;
      overflow: hidden;
      transition: all 0.3s ease;

      &.running {
        border-color: rgba(34, 197, 94, 0.4);
      }

      &.stopped {
        border-color: rgba(255, 255, 255, 0.1);
        opacity: 0.8;
      }

      &.error {
        border-color: rgba(239, 68, 68, 0.4);
      }

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 15px 20px;
        background: rgba(0, 0, 0, 0.2);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);

        .header-left {
          display: flex;
          align-items: center;
          gap: 12px;

          .status-indicator {
            width: 10px;
            height: 10px;
            border-radius: 50%;

            &.running {
              background: #22c55e;
              animation: pulse 2s infinite;
            }

            &.stopped {
              background: rgba(255, 255, 255, 0.3);
            }

            &.error {
              background: #ef4444;
              animation: blink 1s infinite;
            }
          }

          .strategy-info {
            .strategy-name {
              margin: 0;
              font-size: 15px;
              font-weight: 600;
              color: #fff;
            }

            .strategy-type {
              font-size: 12px;
              color: rgba(255, 255, 255, 0.5);
            }
          }
        }

        .header-right {
          .status-badge {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;

            .status-icon {
              width: 14px;
              height: 14px;
            }

            &.running {
              background: rgba(34, 197, 94, 0.2);
              color: #22c55e;
            }

            &.stopped {
              background: rgba(255, 255, 255, 0.1);
              color: rgba(255, 255, 255, 0.6);
            }

            &.error {
              background: rgba(239, 68, 68, 0.2);
              color: #ef4444;
            }
          }
        }
      }

      .card-body {
        padding: 20px;

        .info-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-bottom: 15px;

          .info-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;

            .item-icon {
              width: 36px;
              height: 36px;
              display: flex;
              align-items: center;
              justify-content: center;
              background: rgba(255, 255, 255, 0.05);
              border-radius: 8px;
              font-size: 16px;
              color: rgba(255, 255, 255, 0.7);

              &.profit-icon {
                font-size: 18px;
                font-weight: bold;
                color: #22c55e;
              }

              &.rate-icon {
                color: #eab308;
              }
            }

            .item-content {
              text-align: center;

              .item-value {
                font-size: 16px;
                font-weight: 600;
                color: #fff;

                &.profit {
                  color: #22c55e;
                }

                &.loss {
                  color: #ef4444;
                }
              }

              .item-label {
                font-size: 11px;
                color: rgba(255, 255, 255, 0.5);
              }
            }
          }
        }

        .profit-summary {
          display: flex;
          justify-content: space-around;
          padding: 15px;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 8px;
          margin-bottom: 15px;

          .profit-item {
            display: flex;
            flex-direction: column;
            align-items: center;

            .label {
              font-size: 11px;
              color: rgba(255, 255, 255, 0.5);
              margin-bottom: 5px;
            }

            .value {
              font-size: 14px;
              font-weight: 600;
              color: #fff;

              &.profit {
                color: #22c55e;
              }

              &.loss {
                color: #ef4444;
              }
            }
          }
        }

        .position-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 15px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);

          .position-label {
            font-size: 12px;
            color: rgba(255, 255, 255, 0.5);
          }

          .position-value {
            font-size: 14px;
            font-weight: 600;
            color: #00d4ff;
          }

          .last-trade {
            font-size: 11px;
            color: rgba(255, 255, 255, 0.4);
          }
        }
      }
    }
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

@media (max-width: 1024px) {
  .strategy-cards {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-summary {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>