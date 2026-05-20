<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useMarketStore } from '@/stores/market'
import { 
  Histogram, 
  ShoppingCart, 
  Search,
  Cpu, 
  PieChart, 
  Setting, 
  TurnOff,
  Bell,
  User,
  ArrowDown,
  Monitor
} from '@element-plus/icons-vue'
import MarketConfigModal from '@/components/MarketConfigModal.vue'
import TradeAccountLogin from '@/components/trade/TradeAccountLogin.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const marketStore = useMarketStore()

const currentTime = ref('')
const showMarketMenu = ref(false)
const showTradeMenu = ref(false)
const showQueryMenu = ref(false)
const showStrategyMenu = ref(false)
const showStatisticsMenu = ref(false)
const showDataPlatformMenu = ref(false)
const showSystemMenu = ref(false)
const showConfigModal = ref(false)

const isTradeActive = computed(() => {
  return route.path.startsWith('/trade')
})

const isQueryActive = computed(() => {
  return route.path.startsWith('/query')
})

const isSystemActive = computed(() => {
  return route.path === '/settings' || route.path === '/monitor'
})

const showTradeLoginModal = ref(false)

function checkTradeLogin() {
  return !!userStore.tradeToken
}

function goToTrade(type: string) {
  if (type === 'trade-login') {
    showTradeLoginModal.value = true
    showTradeMenu.value = false
    return
  }
  
  if (!checkTradeLogin()) {
    alert('请先完成交易账户登录后再使用该功能')
    showTradeMenu.value = false
    return
  }
  
  router.push(`/trade/${type}`)
  showTradeMenu.value = false
}

function goToQuery() {
  router.push('/query')
  showQueryMenu.value = false
}

function goToSettings() {
  router.push('/settings')
  showSystemMenu.value = false
}

function goToMonitor() {
  router.push('/monitor')
  showSystemMenu.value = false
}

const isMarketActive = computed(() => {
  return route.path === '/market' || route.path === '/market/default' || route.path === '/market/favorite'
})

function getCurrentPath() {
  return route.path
}

function handleLogout() {
  userStore.logout()
  router.push('/login')
}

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

function goToMarket(type: 'default' | 'favorite') {
  router.push(`/market/${type}`)
  showMarketMenu.value = false
}

let timer: number

onMounted(() => {
  updateTime()
  timer = window.setInterval(updateTime, 1000)
  marketStore.initMarketData()
  marketStore.startAutoRefresh()
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
  marketStore.stopAutoRefresh()
})
</script>

<template>
  <div class="home-container">
    <header class="main-header">
      <div class="header-left">
        <div class="logo">VT2.0</div>
        <div class="system-name">期货量化交易系统</div>
      </div>
      
      <nav class="main-nav">
        <div class="market-dropdown" @mouseenter="showMarketMenu = true" @mouseleave="showMarketMenu = false">
          <button class="nav-item market-btn" :class="{ active: isMarketActive }">
            <Histogram class="nav-icon" />
            <span class="nav-text">行情展示</span>
            <ArrowDown class="dropdown-icon" />
          </button>
          <div v-if="showMarketMenu" class="market-menu tier2-menu">
            <div class="tier2-item">
              <span class="tier2-label">期货</span>
              <div class="tier3-menu">
                <button class="menu-item" @click="goToMarket('default')">
                  <span>默认行情</span>
                </button>
                <button class="menu-item" @click="goToMarket('favorite')">
                  <span>自选行情</span>
                </button>
                <div class="menu-divider"></div>
                <button class="menu-item" @click="showConfigModal = true">
                  <span>行情配置</span>
                </button>
              </div>
            </div>
            <div class="tier2-item disabled">
              <span class="tier2-label">期权</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>期权行情</span>
                </button>
                <button class="menu-item disabled">
                  <span>自选期权</span>
                </button>
              </div>
            </div>
            <div class="tier2-item disabled">
              <span class="tier2-label">股票</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>股票行情</span>
                </button>
                <button class="menu-item disabled">
                  <span>自选股票</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="market-dropdown" @mouseenter="showTradeMenu = true" @mouseleave="showTradeMenu = false">
          <button class="nav-item market-btn" :class="{ active: isTradeActive }">
            <ShoppingCart class="nav-icon" />
            <span class="nav-text">手工交易</span>
            <ArrowDown class="dropdown-icon" />
          </button>
          <div v-if="showTradeMenu" class="market-menu tier2-menu">
            <div class="tier2-item">
              <span class="tier2-label">期货</span>
              <div class="tier3-menu">
                <button class="menu-item login-status-item" @click="goToTrade('trade-login')">
                  <span>交易账户登录</span>
                  <span class="login-status" :class="{ logged: checkTradeLogin() }">
                    {{ checkTradeLogin() ? userStore.tradeAccountNo + ' - 已登录' : '未登录' }}
                  </span>
                </button>
                <div class="menu-divider"></div>
                <button class="menu-item" @click="goToTrade('order')">
                  <span>实时下单</span>
                </button>
                <button class="menu-item" @click="goToTrade('conditional')">
                  <span>条件单下单</span>
                </button>
                <button class="menu-item" @click="goToTrade('position')">
                  <span>持仓展示</span>
                </button>
                <button class="menu-item" @click="goToTrade('fund')">
                  <span>账户资金</span>
                </button>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">期权</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>期权下单</span>
                </button>
                <button class="menu-item disabled">
                  <span>期权持仓</span>
                </button>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">股票</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>股票下单</span>
                </button>
                <button class="menu-item disabled">
                  <span>股票持仓</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="market-dropdown" @mouseenter="showQueryMenu = true" @mouseleave="showQueryMenu = false">
          <button class="nav-item market-btn" :class="{ active: isQueryActive }">
            <Search class="nav-icon" />
            <span class="nav-text">数据查询</span>
            <ArrowDown class="dropdown-icon" />
          </button>
          <div v-if="showQueryMenu" class="market-menu tier2-menu">
            <div class="tier2-item">
              <span class="tier2-label">期货</span>
              <div class="tier3-menu">
                <button class="menu-item" @click="goToQuery()">
                  <span>委托查询</span>
                </button>
                <button class="menu-item" @click="goToQuery()">
                  <span>成交查询</span>
                </button>
                <button class="menu-item" @click="goToQuery()">
                  <span>条件单查询</span>
                </button>
                <button class="menu-item" @click="goToQuery()">
                  <span>持仓查询</span>
                </button>
                <div class="menu-divider"></div>
                <button class="menu-item" @click="goToQuery()">
                  <span>资金查询</span>
                </button>
                <button class="menu-item" @click="goToQuery()">
                  <span>合约查询</span>
                </button>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">期权</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>期权委托查询</span>
                </button>
                <button class="menu-item disabled">
                  <span>期权成交查询</span>
                </button>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">股票</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>股票委托查询</span>
                </button>
                <button class="menu-item disabled">
                  <span>股票成交查询</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="market-dropdown" @mouseenter="showStrategyMenu = true" @mouseleave="showStrategyMenu = false">
          <button class="nav-item market-btn" :class="{ active: getCurrentPath() === '/strategy' }">
            <Cpu class="nav-icon" />
            <span class="nav-text">自动策略</span>
            <ArrowDown class="dropdown-icon" />
          </button>
          <div v-if="showStrategyMenu" class="market-menu tier2-menu">
            <div class="tier2-item">
              <span class="tier2-label">期货</span>
              <div class="tier3-menu">
                <a href="/strategy" class="menu-item-link">
                  <span>策略管理</span>
                </a>
                <a href="/strategy/query" class="menu-item-link">
                  <span>策略查询</span>
                </a>
                <a href="/strategy/backtest" class="menu-item-link disabled">
                  <span>策略回测</span>
                </a>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">期权</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>期权策略</span>
                </button>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">股票</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>股票策略</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="market-dropdown" @mouseenter="showStatisticsMenu = true" @mouseleave="showStatisticsMenu = false">
          <button class="nav-item market-btn" :class="{ active: getCurrentPath() === '/statistics' }">
            <PieChart class="nav-icon" />
            <span class="nav-text">统计分析</span>
            <ArrowDown class="dropdown-icon" />
          </button>
          <div v-if="showStatisticsMenu" class="market-menu tier2-menu">
            <div class="tier2-item">
              <span class="tier2-label">期货</span>
              <div class="tier3-menu">
                <button class="menu-item">
                  <span>Seat Monitor</span>
                </button>
                <a href="/statistics" class="menu-item-link">
                  <span>交易统计</span>
                </a>
                <button class="menu-item">
                  <span>交易时延</span>
                </button>
                <a href="/statistics/risk" class="menu-item-link">
                  <span>风险统计</span>
                </a>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">期权</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>期权统计</span>
                </button>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">股票</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>股票统计</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="market-dropdown" @mouseenter="showDataPlatformMenu = true" @mouseleave="showDataPlatformMenu = false">
          <button class="nav-item market-btn" :class="{ active: getCurrentPath() === '/data' }">
            <PieChart class="nav-icon" />
            <span class="nav-text">数据平台</span>
            <ArrowDown class="dropdown-icon" />
          </button>
          <div v-if="showDataPlatformMenu" class="market-menu tier2-menu">
            <div class="tier2-item">
              <span class="tier2-label">期货</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>历史行情</span>
                </button>
                <button class="menu-item disabled">
                  <span>历史委托</span>
                </button>
                <button class="menu-item disabled">
                  <span>历史成交</span>
                </button>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">期权</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>期权数据</span>
                </button>
              </div>
            </div>
            <div class="tier2-item">
              <span class="tier2-label">股票</span>
              <div class="tier3-menu">
                <button class="menu-item disabled">
                  <span>股票数据</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="market-dropdown" @mouseenter="showSystemMenu = true" @mouseleave="showSystemMenu = false">
          <button class="nav-item market-btn" :class="{ active: isSystemActive }">
            <Setting class="nav-icon" />
            <span class="nav-text">系统管理</span>
            <ArrowDown class="dropdown-icon" />
          </button>
          <div v-if="showSystemMenu" class="market-menu">
            <button class="menu-item" @click="goToSettings()">
              <Setting class="menu-icon" />
              <span>系统配置</span>
            </button>
            <button class="menu-item" @click="goToMonitor()">
              <Monitor class="menu-icon" />
              <span>系统监控</span>
            </button>
          </div>
        </div>
      </nav>
      
      <div class="header-right">
        <div class="time-display">{{ currentTime }}</div>
        <button class="header-btn" title="消息通知">
          <Bell class="icon" />
        </button>
        <div class="user-info">
          <User class="icon" />
          <div class="user-details">
            <span class="username">{{ userStore.username || '用户' }}</span>
            <span v-if="userStore.role" class="user-role">{{ userStore.role }}</span>
          </div>
        </div>
        <button class="header-btn logout-btn" @click="handleLogout" title="退出登录">
          <TurnOff class="icon" />
        </button>
      </div>
    </header>
    
    <main class="main-content">
      <RouterView />
    </main>
    
    <MarketConfigModal v-if="showConfigModal" @close="showConfigModal = false" />
    
    <Teleport to="body">
      <div v-if="showTradeLoginModal" class="modal-overlay" @click.self="showTradeLoginModal = false">
        <div class="modal-content">
          <TradeAccountLogin @close="showTradeLoginModal = false" />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style lang="scss" scoped>
.home-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #0a1628;
}

.main-header {
  height: 60px;
  background: linear-gradient(90deg, #0d1f35 0%, #0a1628 100%);
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
  
  .logo {
    font-size: 24px;
    font-weight: bold;
    color: #00d4ff;
    text-shadow: 0 0 20px rgba(0, 212, 255, 0.5);
  }
  
  .system-name {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.6);
    padding-left: 15px;
    border-left: 1px solid rgba(255, 255, 255, 0.1);
  }
}

.main-nav {
  display: flex;
  gap: 5px;
  
  .nav-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    color: rgba(255, 255, 255, 0.6);
    text-decoration: none;
    border-radius: 8px;
    transition: all 0.3s ease;
    
    &:hover {
      background: rgba(0, 212, 255, 0.1);
      color: #00d4ff;
    }
    
    &.active {
      background: rgba(0, 212, 255, 0.15);
      color: #00d4ff;
      box-shadow: 0 0 20px rgba(0, 212, 255, 0.15);
    }
    
    .nav-icon {
      width: 18px;
      height: 18px;
    }
    
    .nav-text {
      font-size: 14px;
    }
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 15px;
  
  .time-display {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    font-family: 'Courier New', monospace;
    padding: 5px 15px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 6px;
  }
  
  .header-btn {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.05);
    border: none;
    border-radius: 8px;
    cursor: pointer;
    color: rgba(255, 255, 255, 0.6);
    transition: all 0.3s ease;
    
    .icon {
      width: 18px;
      height: 18px;
    }
    
    &:hover {
      background: rgba(0, 212, 255, 0.15);
      color: #00d4ff;
    }
    
    &.logout-btn:hover {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
    }
  }
  
  .user-info {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 15px;
    background: rgba(0, 212, 255, 0.1);
    border-radius: 8px;
    border: 1px solid rgba(0, 212, 255, 0.2);
    
    .icon {
      width: 18px;
      height: 18px;
      color: #00d4ff;
      flex-shrink: 0;
    }
    
    .user-details {
      display: flex;
      flex-direction: column;
      gap: 2px;
      
      .username {
        font-size: 13px;
        color: #fff;
        font-weight: 500;
      }
      
      .user-role {
        font-size: 11px;
        color: rgba(34, 197, 94, 0.8);
        background: rgba(34, 197, 94, 0.15);
        padding: 2px 8px;
        border-radius: 4px;
        align-self: flex-start;
      }
    }
  }
}

.main-content {
  flex: 1;
  overflow: hidden;
  display: flex;
}

.market-dropdown {
  position: relative;
  
  .market-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    
    .dropdown-icon {
      width: 14px;
      height: 14px;
      transition: transform 0.3s ease;
    }
    
    &.active .dropdown-icon {
      transform: rotate(180deg);
    }
  }
  
  .market-menu {
    position: absolute;
    top: 100%;
    left: 0;
    min-width: 160px;
    margin-top: -1px;
    background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-top: none;
    border-radius: 0 0 8px 8px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
    padding: 6px;
    z-index: 100;
    
    .menu-item {
      width: 100%;
      padding: 12px 14px;
      background: transparent;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      color: rgba(255, 255, 255, 0.7);
      font-size: 14px;
      transition: all 0.3s ease;
      
      &:hover {
        background: rgba(0, 212, 255, 0.15);
        color: #00d4ff;
      }
      
      &:active {
        background: rgba(0, 212, 255, 0.2);
      }
      
      .menu-icon {
        width: 16px;
        height: 16px;
      }
    }
    
    .menu-divider {
      height: 1px;
      background: rgba(255, 255, 255, 0.1);
      margin: 6px 0;
    }
    
    &.tier2-menu {
      min-width: 280px;
      padding: 0;
      border-radius: 8px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      
      .tier2-item {
        position: relative;
        
        .tier2-label {
          display: block;
          padding: 10px 15px;
          font-size: 13px;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.5);
          cursor: pointer;
          transition: all 0.3s ease;
          
          &:hover {
            background: rgba(0, 212, 255, 0.1);
            color: rgba(255, 255, 255, 0.8);
          }
        }
        
        &:hover .tier3-menu {
          opacity: 1;
          visibility: visible;
          transform: translateX(0);
        }
        
        .tier3-menu {
          position: absolute;
          top: 0;
          left: 100%;
          min-width: 180px;
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 0 8px 8px 8px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
          padding: 6px;
          opacity: 0;
          visibility: hidden;
          transform: translateX(-10px);
          transition: all 0.3s ease;
          z-index: 101;
          
          .menu-item {
            width: 100%;
            padding: 10px 14px;
            font-size: 13px;
            
            &.disabled {
              color: rgba(255, 255, 255, 0.3);
              cursor: not-allowed;
              
              &:hover {
                background: transparent;
                color: rgba(255, 255, 255, 0.3);
              }
            }
          }
          
          .menu-item-link {
            display: block;
            width: 100%;
            padding: 10px 14px;
            font-size: 13px;
            color: rgba(255, 255, 255, 0.7);
            text-decoration: none;
            border-radius: 6px;
            transition: all 0.3s ease;
            
            &:hover {
              background: rgba(0, 212, 255, 0.15);
              color: #00d4ff;
            }
            
            &.disabled {
              color: rgba(255, 255, 255, 0.3);
              cursor: not-allowed;
              
              &:hover {
                background: transparent;
                color: rgba(255, 255, 255, 0.3);
              }
            }
          }
          
          .menu-divider {
            height: 1px;
            background: rgba(255, 255, 255, 0.1);
            margin: 6px 0;
          }
          
          .login-status-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            
            .login-status {
              font-size: 11px;
              padding: 2px 8px;
              border-radius: 10px;
              background: rgba(255, 0, 0, 0.2);
              color: #ff4757;
              font-weight: 500;
              
              &.logged {
                background: rgba(0, 255, 136, 0.2);
                color: #00ff88;
              }
            }
          }
        }
      }
      
      .tier2-item:not(:last-child) {
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      }
    }
  }
}

:global(.modal-overlay) {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(4px);
}

:global(.modal-content) {
  width: 100%;
  max-width: 420px;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}
</style>