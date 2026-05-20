<script setup lang="ts">import { ref, onMounted, onUnmounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { Monitor, Cpu, Warning, Check, Close, Calendar, Refresh } from '@element-plus/icons-vue';
const activeTab = ref<'client' | 'market' | 'trade' | 'strategy'>('client');
const refreshInterval = ref(30);
const isRefreshing = ref(false);
const showDetailModal = ref(false);
const currentDetail = ref<{
 title: string;
 content: string;
} | null>(null);
const tabs = [
 { id: 'client', name: '客户端监控', icon: Monitor },
 { id: 'market', name: '行情连接监控', icon: Cpu },
 { id: 'trade', name: '交易连接监控', icon: Cpu },
 { id: 'strategy', name: '策略运行监控', icon: Cpu }
];
const clientStats = ref({
 version: 'V2.0.0',
 uptime: '2小时35分钟',
 cpuUsage: 15,
 memoryUsage: 800,
 diskUsage: 15,
 networkSpeed: '1.2 MB/s'
});
const marketConnections = ref([
 { exchange: '上海期货交易所', status: 'connected', uptime: '2小时30分钟', receiveRate: '1200 msg/s', latency: 50 },
 { exchange: '大连商品交易所', status: 'connected', uptime: '2小时30分钟', receiveRate: '800 msg/s', latency: 65 },
 { exchange: '郑州商品交易所', status: 'connected', uptime: '2小时25分钟', receiveRate: '950 msg/s', latency: 58 },
 { exchange: '上海国际能源交易中心', status: 'connected', uptime: '2小时30分钟', receiveRate: '600 msg/s', latency: 72 }
]);
const tradeConnection = ref({
 status: 'connected',
 serverAddress: 'trade.vt20.com:8080',
 uptime: '2小时30分钟',
 responseTime: 35,
 account: 'TEST001'
});
const strategies = ref([
 { name: '自定义MA策略', type: '趋势跟踪', status: 'running', startTime: '09:00:00', uptime: '3小时35分钟', trades: 128, pnl: 25800, error: '' },
 { name: 'KDJ震荡策略', type: '震荡策略', status: 'running', startTime: '09:15:00', uptime: '3小时20分钟', trades: 86, pnl: 12500, error: '' },
 { name: '布林带策略', type: '突破策略', status: 'error', startTime: '10:00:00', uptime: '2小时35分钟', trades: 45, pnl: -3200, error: '行情数据获取失败' },
 { name: 'MACD策略', type: '趋势跟踪', status: 'stopped', startTime: '09:30:00', uptime: '3小时5分钟', trades: 23, pnl: 5600, error: '用户手动停止' }
]);
const alerts = ref([
 { id: 1, type: 'warning', message: '布林带策略运行异常', time: '10:35:22', detail: '行情数据获取失败，请检查网络连接' },
 { id: 2, type: 'info', message: '郑州商品交易所重连成功', time: '09:05:15', detail: '连接断开30秒后自动重连成功' }
]);
const currentTime = ref('');
let timer: number;
function updateTime() {
 const now = new Date();
 currentTime.value = now.toLocaleString('zh-CN', {
 year: 'numeric',
 month: '2-digit',
 day: '2-digit',
 hour: '2-digit',
 minute: '2-digit',
 second: '2-digit',
 hour12: false
 });
}
function simulateRefresh() {
 clientStats.value.cpuUsage = Math.floor(Math.random() * 30) + 10;
 clientStats.value.memoryUsage = Math.floor(Math.random() * 200) + 700;
 marketConnections.value.forEach(conn => {
 conn.latency = Math.floor(Math.random() * 30) + 40;
 conn.receiveRate = `${Math.floor(Math.random() * 400) + 800} msg/s`;
 });
 tradeConnection.value.responseTime = Math.floor(Math.random() * 20) + 30;
 strategies.value.forEach(strategy => {
 if (strategy.status === 'running') {
 strategy.trades += Math.floor(Math.random() * 5);
 strategy.pnl += Math.floor(Math.random() * 200) - 100;
 }
 });
}
function refreshData() {
 isRefreshing.value = true;
 simulateRefresh();
 setTimeout(() => {
 isRefreshing.value = false;
 }, 500);
}
function clearCache() {
 ElMessage.info('正在清理缓存，请稍候');
 setTimeout(() => {
 clientStats.value.memoryUsage = Math.floor(clientStats.value.memoryUsage * 0.7);
 ElMessage.success('缓存清理成功');
 }, 1000);
}
function reconnectMarket(exchange: string) {
 const conn = marketConnections.value.find(c => c.exchange === exchange);
 if (conn) {
 conn.status = 'connecting';
 setTimeout(() => {
 conn.status = 'connected';
 ElMessage.success(`${exchange}重新连接成功`);
 }, 2000);
 }
}
function reconnectTrade() {
 tradeConnection.value.status = 'connecting';
 setTimeout(() => {
 tradeConnection.value.status = 'connected';
 ElMessage.success('交易连接重新建立成功');
 }, 2000);
}
function restartStrategy(name: string) {
 const strategy = strategies.value.find(s => s.name === name);
 if (strategy) {
 strategy.status = 'restarting';
 setTimeout(() => {
 strategy.status = 'running';
 strategy.error = '';
 strategy.pnl = 0;
 strategy.trades = 0;
 ElMessage.success(`${name}重启成功`);
 }, 2000);
 }
}
function stopStrategy(name: string) {
 const strategy = strategies.value.find(s => s.name === name);
 if (strategy) {
 strategy.status = 'stopped';
 strategy.error = '用户手动停止';
 ElMessage.info(`${name}已停止`);
 }
}
function viewAlertDetail(alert: typeof alerts.value[0]) {
 currentDetail.value = {
 title: alert.message,
 content: alert.detail
 };
 showDetailModal.value = true;
}
function closeDetailModal() {
 showDetailModal.value = false;
 currentDetail.value = null;
}
function exportData() {
 const data = {
 client: clientStats.value,
 market: marketConnections.value,
 trade: tradeConnection.value,
 strategies: strategies.value,
 exportTime: new Date().toLocaleString('zh-CN')
 };
 const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
 const link = document.createElement('a');
 link.href = URL.createObjectURL(blob);
 link.download = `系统监控数据_${new Date().toLocaleDateString()}.json`;
 link.click();
 ElMessage.success('监控数据导出成功');
}
function getStatusClass(status: string) {
 switch (status) {
 case 'connected':
 case 'running':
 return 'status-success';
 case 'connecting':
 case 'restarting':
 return 'status-warning';
 case 'disconnected':
 case 'error':
 return 'status-error';
 case 'stopped':
 return 'status-info';
 default:
 return 'status-info';
 }
}
function getStatusText(status: string) {
 switch (status) {
 case 'connected':
 return '连接正常';
 case 'connecting':
 return '连接中';
 case 'disconnected':
 return '断开连接';
 case 'running':
 return '运行中';
 case 'restarting':
 return '重启中';
 case 'error':
 return '异常';
 case 'stopped':
 return '已停止';
 default:
 return status;
 }
}
const hasAlerts = computed(() => alerts.value.length > 0);
onMounted(() => {
 updateTime();
 timer = window.setInterval(() => {
 updateTime();
 simulateRefresh();
 }, refreshInterval.value * 1000);
});
onUnmounted(() => {
 if (timer) {
 clearInterval(timer);
 }
});
</script>

<template>
  <div class="monitor-container">
    <div class="monitor-header">
      <div class="header-left">
        <Monitor class="icon" />
        <span class="title">系统监控</span>
      </div>
      <div class="header-center">
        <span class="time">{{ currentTime }}</span>
      </div>
      <div class="header-right">
        <select v-model="refreshInterval" class="interval-select">
          <option :value="10">10秒</option>
          <option :value="30">30秒</option>
          <option :value="60">1分钟</option>
        </select>
        <button class="refresh-btn" @click="refreshData" :disabled="isRefreshing">
          <Refresh class="refresh-icon" :class="{ spinning: isRefreshing }" />
          刷新
        </button>
        <button class="export-btn" @click="exportData">导出数据</button>
      </div>
    </div>

    <div class="monitor-tabs">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        class="tab-btn"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id as 'client' | 'market' | 'trade' | 'strategy'"
      >
        <component :is="tab.icon" class="tab-icon" />
        <span>{{ tab.name }}</span>
      </button>
    </div>

    <div class="monitor-content">
      <div v-if="activeTab === 'client'" class="client-monitor">
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon version">V</div>
            <div class="stat-info">
              <div class="stat-value">{{ clientStats.version }}</div>
              <div class="stat-label">客户端版本</div>
            </div>
          </div>
          <div class="stat-card">
            <Calendar class="stat-icon time" />
            <div class="stat-info">
              <div class="stat-value">{{ clientStats.uptime }}</div>
              <div class="stat-label">运行时长</div>
            </div>
          </div>
          <div class="stat-card">
            <Cpu class="stat-icon cpu" />
            <div class="stat-info">
              <div class="stat-value" :class="{ warning: clientStats.cpuUsage > 70, error: clientStats.cpuUsage > 90 }">
                {{ clientStats.cpuUsage }}%
              </div>
              <div class="stat-label">CPU使用率</div>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: clientStats.cpuUsage + '%' }" :class="{ warning: clientStats.cpuUsage > 70, error: clientStats.cpuUsage > 90 }"></div>
            </div>
          </div>
          <div class="stat-card">
            <Server class="stat-icon memory" />
            <div class="stat-info">
              <div class="stat-value">{{ (clientStats.memoryUsage / 1024).toFixed(1) }} GB</div>
              <div class="stat-label">内存占用</div>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: (clientStats.memoryUsage / 16).toFixed(0) + '%' }"></div>
            </div>
          </div>
          <div class="stat-card">
            <Server class="stat-icon disk" />
            <div class="stat-info">
              <div class="stat-value">{{ clientStats.diskUsage }}%</div>
              <div class="stat-label">磁盘占用</div>
            </div>
          </div>
          <div class="stat-card">
            <Server class="stat-icon network" />
            <div class="stat-info">
              <div class="stat-value">{{ clientStats.networkSpeed }}</div>
              <div class="stat-label">网络带宽</div>
            </div>
          </div>
        </div>
        <div class="action-section">
          <button class="action-btn" @click="clearCache">清理缓存</button>
        </div>
      </div>

      <div v-if="activeTab === 'market'" class="connection-monitor">
        <table class="connection-table">
          <thead>
            <tr>
              <th>交易所</th>
              <th>连接状态</th>
              <th>连接时长</th>
              <th>接收速率</th>
              <th>数据延迟</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="conn in marketConnections" :key="conn.exchange">
              <td>{{ conn.exchange }}</td>
              <td :class="getStatusClass(conn.status)">
                <span class="status-icon">
                  <Check v-if="conn.status === 'connected'" />
                  <Close v-else-if="conn.status === 'disconnected'" />
                  <Warning v-else />
                </span>
                {{ getStatusText(conn.status) }}
              </td>
              <td>{{ conn.uptime }}</td>
              <td>{{ conn.receiveRate }}</td>
              <td :class="{ warning: conn.latency > 100 }">{{ conn.latency }} ms</td>
              <td>
                <button class="conn-btn" @click="reconnectMarket(conn.exchange)" v-if="conn.status !== 'connected'">重新连接</button>
                <span class="conn-btn disabled" v-else>已连接</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="activeTab === 'trade'" class="trade-monitor">
        <div class="trade-status-card">
          <div class="status-header">
            <span class="status-title">交易账户连接状态</span>
            <span :class="['status-badge', getStatusClass(tradeConnection.status)]">
              {{ getStatusText(tradeConnection.status) }}
            </span>
          </div>
          <div class="status-info">
            <div class="info-row">
              <span class="info-label">交易服务器</span>
              <span class="info-value">{{ tradeConnection.serverAddress }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">登录账户</span>
              <span class="info-value">{{ tradeConnection.account }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">连接时长</span>
              <span class="info-value">{{ tradeConnection.uptime }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">响应时间</span>
              <span class="info-value" :class="{ warning: tradeConnection.responseTime > 100 }">{{ tradeConnection.responseTime }} ms</span>
            </div>
          </div>
          <div class="status-actions">
            <button class="action-btn" @click="reconnectTrade" v-if="tradeConnection.status !== 'connected'">重新登录</button>
            <button class="action-btn secondary">切换服务器</button>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'strategy'" class="strategy-monitor">
        <table class="strategy-table">
          <thead>
            <tr>
              <th>策略名称</th>
              <th>策略类型</th>
              <th>状态</th>
              <th>启动时间</th>
              <th>运行时长</th>
              <th>交易次数</th>
              <th>盈亏金额</th>
              <th>异常信息</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="strategy in strategies" :key="strategy.name">
              <td>{{ strategy.name }}</td>
              <td>{{ strategy.type }}</td>
              <td :class="getStatusClass(strategy.status)">
                <span class="status-icon">
                  <Check v-if="strategy.status === 'running'" />
                  <Close v-else-if="strategy.status === 'error'" />
                  <Warning v-else-if="strategy.status === 'restarting'" />
                  <Calendar v-else />
                </span>
                {{ getStatusText(strategy.status) }}
              </td>
              <td>{{ strategy.startTime }}</td>
              <td>{{ strategy.uptime }}</td>
              <td>{{ strategy.trades }}</td>
              <td :class="{ profit: strategy.pnl > 0, loss: strategy.pnl < 0 }">
                {{ strategy.pnl > 0 ? '+' : '' }}{{ strategy.pnl.toLocaleString() }}
              </td>
              <td>
                <span 
                  class="error-link" 
                  v-if="strategy.error"
                  @click="viewAlertDetail({ id: 0, type: 'error', message: strategy.name + '异常', time: currentTime, detail: strategy.error })"
                >
                  {{ strategy.error }}
                </span>
                <span class="no-error" v-else>无</span>
              </td>
              <td>
                <div class="strategy-actions">
                  <button 
                    class="action-btn small" 
                    @click="restartStrategy(strategy.name)"
                    v-if="strategy.status === 'error' || strategy.status === 'stopped'"
                  >
                    重启
                  </button>
                  <button 
                    class="action-btn small secondary" 
                    @click="stopStrategy(strategy.name)"
                    v-if="strategy.status === 'running'"
                  >
                    停止
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="hasAlerts" class="alert-section">
      <div class="alert-header">
        <Warning class="alert-icon" />
        <span class="alert-title">系统异常提示</span>
        <button class="alert-close" @click="alerts = []">清空</button>
      </div>
      <div class="alert-list">
        <div 
          v-for="alert in alerts" 
          :key="alert.id" 
          class="alert-item"
          :class="alert.type"
          @click="viewAlertDetail(alert)"
        >
          <span class="alert-time">{{ alert.time }}</span>
          <span class="alert-message">{{ alert.message }}</span>
        </div>
      </div>
    </div>

    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal()">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ currentDetail?.title }}</h3>
          <button class="modal-close" @click="closeDetailModal()">×</button>
        </div>
        <div class="modal-body">
          <p>{{ currentDetail?.content }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="closeDetailModal()">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.monitor-container {
  width: 100%;
  height: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0a1628;
  box-sizing: border-box;
}

.monitor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: rgba(13, 31, 53, 0.8);
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;

    .icon {
      width: 22px;
      height: 22px;
      color: #00d4ff;
    }

    .title {
      font-size: 18px;
      font-weight: 600;
      color: #fff;
    }
  }

  .header-center {
    .time {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.5);
      font-family: 'Courier New', monospace;
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 10px;

    .interval-select {
      padding: 6px 12px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      color: #fff;
      font-size: 13px;
    }

    .refresh-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 15px;
      background: rgba(0, 212, 255, 0.15);
      border: 1px solid rgba(0, 212, 255, 0.3);
      border-radius: 6px;
      color: #00d4ff;
      font-size: 13px;
      cursor: pointer;

      .refresh-icon {
        width: 16px;
        height: 16px;

        &.spinning {
          animation: spin 1s linear infinite;
        }
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .export-btn {
      padding: 6px 15px;
      background: rgba(34, 197, 94, 0.2);
      border: 1px solid rgba(34, 197, 94, 0.3);
      border-radius: 6px;
      color: #22c55e;
      font-size: 13px;
      cursor: pointer;
    }
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.monitor-tabs {
  display: flex;
  gap: 8px;
  padding: 15px 20px;
  background: rgba(0, 0, 0, 0.2);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  .tab-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    background: transparent;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    color: rgba(255, 255, 255, 0.6);
    font-size: 13px;
    cursor: pointer;
    transition: all 0.3s ease;

    .tab-icon {
      width: 16px;
      height: 16px;
    }

    &:hover {
      background: rgba(0, 212, 255, 0.1);
      color: #00d4ff;
    }

    &.active {
      background: rgba(0, 212, 255, 0.15);
      border-color: #00d4ff;
      color: #00d4ff;
    }
  }
}

.monitor-content {
  flex: 1;
  padding: 20px;
  overflow: auto;
}

.client-monitor {
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
  }

  .stat-card {
    background: rgba(13, 31, 53, 0.8);
    border: 1px solid rgba(0, 212, 255, 0.2);
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;

    .stat-icon {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 10px;
      font-size: 20px;
      font-weight: bold;

      &.version {
        background: rgba(0, 212, 255, 0.2);
        color: #00d4ff;
      }

      &.time {
        background: rgba(234, 179, 8, 0.2);
        color: #eab308;
      }

      &.cpu {
        background: rgba(34, 197, 94, 0.2);
        color: #22c55e;
      }

      &.memory {
        background: rgba(139, 92, 246, 0.2);
        color: #8b5cf6;
      }

      &.disk {
        background: rgba(239, 68, 68, 0.2);
        color: #ef4444;
      }

      &.network {
        background: rgba(59, 130, 246, 0.2);
        color: #3b82f6;
      }
    }

    .stat-info {
      .stat-value {
        font-size: 24px;
        font-weight: bold;
        color: #fff;

        &.warning {
          color: #eab308;
        }

        &.error {
          color: #ef4444;
        }
      }

      .stat-label {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
      }
    }

    .progress-bar {
      height: 4px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 2px;
      overflow: hidden;

      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #00d4ff, #0099cc);
        border-radius: 2px;
        transition: width 0.3s ease;

        &.warning {
          background: linear-gradient(90deg, #eab308, #ca8a04);
        }

        &.error {
          background: linear-gradient(90deg, #ef4444, #dc2626);
        }
      }
    }
  }

  .action-section {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;

    .action-btn {
      padding: 10px 25px;
      background: rgba(239, 68, 68, 0.2);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: 8px;
      color: #ef4444;
      font-size: 13px;
      cursor: pointer;

      &:hover {
        background: rgba(239, 68, 68, 0.3);
      }
    }
  }
}

.connection-monitor,
.strategy-monitor {
  .connection-table,
  .strategy-table {
    width: 100%;
    border-collapse: collapse;
    background: rgba(13, 31, 53, 0.8);
    border: 1px solid rgba(0, 212, 255, 0.2);
    border-radius: 12px;
    overflow: hidden;

    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }

    th {
      background: rgba(0, 0, 0, 0.2);
      color: rgba(255, 255, 255, 0.6);
      font-size: 13px;
      font-weight: 500;
    }

    td {
      color: #fff;
      font-size: 13px;
    }

    .status-icon {
      margin-right: 8px;
    }

    .status-success {
      color: #22c55e;
    }

    .status-warning {
      color: #eab308;
    }

    .status-error {
      color: #ef4444;
    }

    .status-info {
      color: rgba(255, 255, 255, 0.5);
    }

    .conn-btn {
      padding: 6px 12px;
      background: rgba(0, 212, 255, 0.15);
      border: 1px solid rgba(0, 212, 255, 0.3);
      border-radius: 6px;
      color: #00d4ff;
      font-size: 12px;
      cursor: pointer;

      &.disabled {
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(255, 255, 255, 0.1);
        color: rgba(255, 255, 255, 0.4);
        cursor: not-allowed;
      }
    }

    .profit {
      color: #ef4444;
    }

    .loss {
      color: #22c55e;
    }

    .error-link {
      color: #ef4444;
      text-decoration: underline;
      cursor: pointer;
    }

    .no-error {
      color: rgba(255, 255, 255, 0.4);
    }

    .strategy-actions {
      display: flex;
      gap: 8px;

      .action-btn {
        padding: 4px 10px;
        border-radius: 4px;
        font-size: 12px;

        &.secondary {
          background: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
      }
    }

    .warning {
      color: #eab308;
    }
  }
}

.trade-monitor {
  .trade-status-card {
    background: rgba(13, 31, 53, 0.8);
    border: 1px solid rgba(0, 212, 255, 0.2);
    border-radius: 12px;
    padding: 25px;

    .status-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 15px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);

      .status-title {
        font-size: 16px;
        font-weight: 600;
        color: #fff;
      }

      .status-badge {
        padding: 6px 15px;
        border-radius: 20px;
        font-size: 13px;
        font-weight: 500;

        &.status-success {
          background: rgba(34, 197, 94, 0.2);
          color: #22c55e;
        }

        &.status-warning {
          background: rgba(234, 179, 8, 0.2);
          color: #eab308;
        }

        &.status-error {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }
      }
    }

    .status-info {
      .info-row {
        display: flex;
        justify-content: space-between;
        padding: 12px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);

        &:last-child {
          border-bottom: none;
        }

        .info-label {
          color: rgba(255, 255, 255, 0.5);
          font-size: 13px;
        }

        .info-value {
          color: #fff;
          font-size: 13px;

          &.warning {
            color: #eab308;
          }
        }
      }
    }

    .status-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 20px;

      .action-btn {
        padding: 10px 25px;
        background: rgba(0, 212, 255, 0.2);
        border: 1px solid rgba(0, 212, 255, 0.3);
        border-radius: 8px;
        color: #00d4ff;
        font-size: 13px;
        cursor: pointer;

        &.secondary {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.7);
        }

        &:hover {
          opacity: 0.8;
        }
      }
    }
  }
}

.alert-section {
  padding: 15px 20px;
  background: rgba(239, 68, 68, 0.1);
  border-top: 1px solid rgba(239, 68, 68, 0.3);

  .alert-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;

    .alert-icon {
      width: 18px;
      height: 18px;
      color: #ef4444;
    }

    .alert-title {
      font-size: 14px;
      font-weight: 500;
      color: #ef4444;
    }

    .alert-close {
      margin-left: auto;
      background: transparent;
      border: none;
      color: rgba(255, 255, 255, 0.5);
      font-size: 12px;
      cursor: pointer;

      &:hover {
        color: #fff;
      }
    }
  }

  .alert-list {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .alert-item {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 10px 15px;
      background: rgba(0, 0, 0, 0.2);
      border-radius: 8px;
      cursor: pointer;

      &.warning {
        border-left: 3px solid #eab308;
      }

      &.info {
        border-left: 3px solid #3b82f6;
      }

      &.error {
        border-left: 3px solid #ef4444;
      }

      .alert-time {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
        font-family: 'Courier New', monospace;
      }

      .alert-message {
        font-size: 13px;
        color: #fff;
      }
    }
  }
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

  p {
    color: rgba(255, 255, 255, 0.8);
    font-size: 14px;
    line-height: 1.6;
  }
}

.modal-footer {
  padding: 15px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: flex-end;
}

.btn {
  padding: 8px 20px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  border: none;

  &-primary {
    background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
    color: #fff;
  }
}

@media (max-width: 768px) {
  .client-monitor .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .client-monitor .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>