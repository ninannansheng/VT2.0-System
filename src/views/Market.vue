<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMarketStore } from '@/stores/market'

const route = useRoute()
const marketStore = useMarketStore()

const currentView = ref<'default' | 'favorite'>('default')

const volumeData = ref([
  { volume: '120万', height: 65, change: 1.5 },
  { volume: '98万', height: 52, change: -0.8 },
  { volume: '145万', height: 78, change: 2.3 },
  { volume: '88万', height: 47, change: -1.2 },
  { volume: '110万', height: 58, change: 0.5 }
])

const exchanges = [
  { id: 'SHFE', name: '上海期货交易所', shortName: 'SHFE', color: '#00d4ff', type: 'domestic' },
  { id: 'CZCE', name: '郑州商品交易所', shortName: 'CZCE', color: '#22c55e', type: 'domestic' },
  { id: 'DCE', name: '大连商品交易所', shortName: 'DCE', color: '#f59e0b', type: 'domestic' },
  { id: 'CFFEX', name: '中国金融期货交易所', shortName: 'CFFEX', color: '#8b5cf6', type: 'foreign_fin' },
  { id: 'FOREX_COMM', name: '境外商品期货', shortName: '境-商', color: '#ec4899', type: 'foreign_comm' },
  { id: 'FOREX_FIN', name: '境外金融期货', shortName: '境-金', color: '#06b6d4', type: 'foreign_fin' }
]

const favoriteExchanges = [
  { id: 'SHFE', name: '上期所', shortName: 'SHFE', color: '#00d4ff', type: 'domestic' },
  { id: 'DCE', name: '大商所', shortName: 'DCE', color: '#f59e0b', type: 'domestic' },
  { id: 'CZCE', name: '郑商所', shortName: 'CZCE', color: '#22c55e', type: 'domestic' },
  { id: 'CFFEX', name: '中金所', shortName: 'CFFEX', color: '#8b5cf6', type: 'foreign_fin' },
  { id: 'GFEX', name: '广期所', shortName: 'GFEX', color: '#ec4899', type: 'foreign_comm' },
  { id: 'INE', name: '上能源', shortName: 'INE', color: '#06b6d4', type: 'foreign_fin' }
]

const productsByExchange = computed(() => {
  const result: Record<string, typeof marketStore.products> = {}
  const currentExchanges = currentView.value === 'favorite' ? favoriteExchanges : exchanges
  currentExchanges.forEach(exchange => {
    const products = marketStore.products.filter(p => p.exchange === exchange.id)
    if (currentView.value === 'favorite') {
      result[exchange.id] = products.filter(p => marketStore.favoriteProducts.includes(p.id))
    } else {
      result[exchange.id] = products
    }
  })
  return result
})

const currentExchangesList = computed(() => {
  return currentView.value === 'favorite' ? favoriteExchanges : exchanges
})

const selectedProductData = computed(() => {
  return marketStore.marketData[marketStore.selectedProductId] || null
})

function formatPrice(price: number): string {
  return price.toFixed(2)
}

function formatVolume(volume: number): string {
  if (volume >= 10000) {
    return (volume / 10000).toFixed(0) + '万'
  }
  return volume.toString()
}

function getPriceColor(change: number): string {
  if (change > 0) return '#ef4444'
  if (change < 0) return '#22c55e'
  return '#9ca3af'
}

function handleSelectProduct(productId: string) {
  marketStore.selectProduct(productId)
}

function generateTimeLinePath(): string {
  const basePrice = selectedProductData.value?.openPrice || 3000
  const changePercent = selectedProductData.value?.changePercent || 0
  const totalPoints = 50
  const points: string[] = []
  
  for (let i = 0; i < totalPoints; i++) {
    const x = (i / (totalPoints - 1)) * 800
    const baseY = 100 - ((basePrice - 2800) / (500)) * 80
    
    let variation = Math.sin(i * 0.3) * 15 + Math.random() * 10
    if (changePercent > 0) {
      variation += (i / (totalPoints - 1)) * changePercent * 2
    } else if (changePercent < 0) {
      variation += (i / (totalPoints - 1)) * changePercent * 2
    }
    
    const y = Math.max(10, Math.min(190, baseY + variation))
    points.push(`${x},${y}`)
  }
  
  return `M ${points.join(' L ')}`
}

function generateAreaPath(): string {
  const linePath = generateTimeLinePath()
  return `${linePath} L 800,200 L 0,200 Z`
}

watch(() => route.params.type, (type) => {
  currentView.value = (type as 'default' | 'favorite') || 'default'
})

onMounted(() => {
  const type = route.params.type as 'default' | 'favorite'
  currentView.value = type || 'default'
})
</script>

<template>
  <div class="default-market-container">
    <div class="market-grid">
        <div 
          v-for="exchange in currentExchangesList" 
          :key="exchange.id"
          class="exchange-panel exchange-panel-scrollbar"
        >
          <div class="panel-header" :style="{ borderColor: exchange.color }">
            <div class="exchange-icon" :style="{ background: exchange.color + '20', color: exchange.color }">
              <span class="icon-text">{{ exchange.shortName }}</span>
            </div>
            <div class="exchange-info">
              <span class="exchange-name">{{ exchange.name }}</span>
              <span class="product-count">{{ productsByExchange[exchange.id]?.length || 0 }} 个品种</span>
            </div>
            <div class="market-summary">
              <div class="summary-item up">
                <span class="summary-icon">↑</span>
                <span class="summary-count">{{ (productsByExchange[exchange.id] || []).slice(0, 5).filter(p => marketStore.marketData[p.id]?.change > 0).length || 0 }}</span>
              </div>
              <div class="summary-item down">
                <span class="summary-icon">↓</span>
                <span class="summary-count">{{ (productsByExchange[exchange.id] || []).slice(0, 5).filter(p => marketStore.marketData[p.id]?.change < 0).length || 0 }}</span>
              </div>
            </div>
          </div>
          
          <div class="panel-content">
            <div class="market-table-container">
              <table class="market-table">
                <thead>
                  <tr v-if="exchange.type === 'domestic'">
                    <th class="col-name">名称</th>
                    <th class="col-price">现价</th>
                    <th class="col-change-percent">涨幅</th>
                    <th class="col-change">涨跌</th>
                    <th class="col-speed">涨速</th>
                    <th class="col-volume">成交量</th>
                    <th class="col-amount">成交额</th>
                  </tr>
                  <tr v-else-if="exchange.type === 'foreign_comm'">
                    <th class="col-name">名称</th>
                    <th class="col-price">现价</th>
                    <th class="col-change-percent">涨幅%</th>
                    <th class="col-change">涨跌</th>
                    <th class="col-speed">涨速</th>
                    <th class="col-volume">成交量</th>
                    <th class="col-amount">成交额</th>
                  </tr>
                  <tr v-else-if="exchange.type === 'foreign_fin'">
                    <th class="col-name">名称</th>
                    <th class="col-price">现价</th>
                    <th class="col-change-percent">涨幅%</th>
                    <th class="col-change">涨跌</th>
                    <th class="col-speed">涨速</th>
                    <th class="col-low">最低</th>
                    <th class="col-high">最高</th>
                  </tr>
                </thead>
                <tbody>
                  <tr 
                    v-for="product in (productsByExchange[exchange.id] || []).slice(0, 5)" 
                    :key="product.id"
                    class="table-row"
                    :class="{ active: marketStore.selectedProductId === product.id }"
                    @click="handleSelectProduct(product.id)"
                  >
                    <td class="col-name">
                      <span class="code">{{ product.code }}</span>
                      <span class="name">{{ product.name }}</span>
                    </td>
                    <td 
                      class="col-price"
                      :class="{ up: marketStore.marketData[product.id]?.change > 0, down: marketStore.marketData[product.id]?.change < 0 }"
                    >
                      {{ formatPrice(marketStore.marketData[product.id]?.lastPrice || 0) }}
                    </td>
                    <td 
                      class="col-change-percent"
                      :class="{ up: marketStore.marketData[product.id]?.changePercent > 0, down: marketStore.marketData[product.id]?.changePercent < 0 }"
                    >
                      {{ (marketStore.marketData[product.id]?.changePercent || 0) >= 0 ? '+' : '' }}{{ (marketStore.marketData[product.id]?.changePercent || 0).toFixed(2) }}%
                    </td>
                    <td 
                      class="col-change"
                      :class="{ up: marketStore.marketData[product.id]?.change > 0, down: marketStore.marketData[product.id]?.change < 0 }"
                    >
                      {{ (marketStore.marketData[product.id]?.change || 0) >= 0 ? '+' : '' }}{{ (marketStore.marketData[product.id]?.change || 0).toFixed(2) }}
                    </td>
                    <td class="col-speed">
                      {{ (marketStore.marketData[product.id]?.speed || 0).toFixed(2) }}%
                    </td>
                    <template v-if="exchange.type === 'domestic' || exchange.type === 'foreign_comm'">
                      <td class="col-volume">
                        {{ formatVolume(marketStore.marketData[product.id]?.volume || 0) }}
                      </td>
                      <td class="col-amount">
                        {{ formatVolume(marketStore.marketData[product.id]?.amount || 0) }}万
                      </td>
                    </template>
                    <template v-else-if="exchange.type === 'foreign_fin'">
                      <td class="col-low down">
                        {{ formatPrice(marketStore.marketData[product.id]?.lowPrice || 0) }}
                      </td>
                      <td class="col-high up">
                        {{ formatPrice(marketStore.marketData[product.id]?.highPrice || 0) }}
                      </td>
                    </template>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    
    <div class="chart-panel">
        <div v-if="marketStore.selectedProductId" class="chart-content">
          <div class="chart-header">
            <div class="product-info">
              <span class="product-code">{{ marketStore.currentProduct?.code }}</span>
              <span class="product-name">{{ marketStore.currentProduct?.name }}</span>
            </div>
            <div class="price-display">
              <span 
                class="price-value"
                :style="{ color: getPriceColor(selectedProductData?.change || 0) }"
              >
                {{ formatPrice(selectedProductData?.lastPrice || 0) }}
              </span>
              <span 
                class="price-change"
                :style="{ color: getPriceColor(selectedProductData?.change || 0) }"
              >
                {{ selectedProductData?.change >= 0 ? '+' : '' }}{{ selectedProductData?.change?.toFixed(2) }}
                ({{ selectedProductData?.changePercent >= 0 ? '+' : '' }}{{ selectedProductData?.changePercent?.toFixed(2) }}%)
              </span>
            </div>
          </div>
          
          <div class="time-chart">
            <div class="chart-title">分时趋势图</div>
            <div class="chart-body">
              <div class="time-axis">
                <span>09:00</span>
                <span>10:00</span>
                <span>11:00</span>
                <span>14:00</span>
                <span>15:00</span>
              </div>
              <div class="price-chart">
                <svg class="chart-svg" viewBox="0 0 800 200" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" :stop-color="getPriceColor(selectedProductData?.change || 0)" stop-opacity="0.3" />
                      <stop offset="100%" :stop-color="getPriceColor(selectedProductData?.change || 0)" stop-opacity="1" />
                    </linearGradient>
                    <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" :stop-color="getPriceColor(selectedProductData?.change || 0)" stop-opacity="0.3" />
                      <stop offset="100%" :stop-color="getPriceColor(selectedProductData?.change || 0)" stop-opacity="0" />
                    </linearGradient>
                  </defs>
                  <path 
                    :d="generateTimeLinePath()" 
                    fill="none" 
                    :stroke="getPriceColor(selectedProductData?.change || 0)" 
                    stroke-width="2"
                  />
                  <path 
                    :d="generateAreaPath()" 
                    fill="url(#areaGradient)"
                  />
                </svg>
              </div>
            </div>
          </div>
          
          <div class="volume-chart">
            <div class="chart-title">成交量日线图</div>
            <div class="chart-body">
              <div class="day-axis">
                <span>周一</span>
                <span>周二</span>
                <span>周三</span>
                <span>周四</span>
                <span>周五</span>
              </div>
              <div class="bar-chart">
                <div 
                  v-for="(item, index) in volumeData" 
                  :key="index"
                  class="bar"
                  :class="{ up: item.change >= 0, down: item.change < 0 }"
                  :style="{ height: item.height + '%' }"
                >
                  <span class="bar-value">{{ item.volume }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="detail-info">
            <div class="info-item">
              <span class="label">开盘</span>
              <span class="value">{{ formatPrice(selectedProductData?.openPrice || 0) }}</span>
            </div>
            <div class="info-item">
              <span class="label">收盘</span>
              <span class="value">{{ formatPrice(selectedProductData?.closePrice || 0) }}</span>
            </div>
            <div class="info-item">
              <span class="label">最高</span>
              <span class="value up">{{ formatPrice(selectedProductData?.highPrice || 0) }}</span>
            </div>
            <div class="info-item">
              <span class="label">最低</span>
              <span class="value down">{{ formatPrice(selectedProductData?.lowPrice || 0) }}</span>
            </div>
            <div class="info-item">
              <span class="label">成交量</span>
              <span class="value">{{ formatVolume(selectedProductData?.volume || 0) }}</span>
            </div>
            <div class="info-item">
              <span class="label">持仓量</span>
              <span class="value">{{ formatVolume(selectedProductData?.openInterest || 0) }}</span>
            </div>
          </div>
        </div>
        <div v-else class="chart-empty">
          <div class="empty-icon">📈</div>
          <div class="empty-text">请选择左侧标的查看行情图表</div>
        </div>
      </div>
    </div>
</template>

<style lang="scss" scoped>
:global(.exchange-panel-scrollbar::-webkit-scrollbar) {
  width: 12px !important;
  height: 12px !important;
}

:global(.exchange-panel-scrollbar::-webkit-scrollbar-track) {
  background: rgba(255, 255, 255, 0.1) !important;
  border-radius: 6px !important;
}

:global(.exchange-panel-scrollbar::-webkit-scrollbar-thumb) {
  background: #00d4ff !important;
  border-radius: 6px !important;
  border: 2px solid rgba(13, 31, 53, 0.8) !important;
}

.default-market-container {
  display: flex;
  flex-direction: row;
  height: 100vh;
  width: 100%;
  background: #0a1628;
  gap: 15px;
  padding: 15px;
  box-sizing: border-box;
  
  .market-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
    flex: 1 1 50%;
    background: rgba(13, 31, 53, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    max-height: calc(100vh - 100px);
    overflow-y: auto;
    overflow-x: hidden;
    padding: 15px;
    
    &::-webkit-scrollbar {
      width: 8px;
    }
    
    &::-webkit-scrollbar-track {
      background: rgba(255, 255, 255, 0.08);
      border-radius: 4px;
    }
    
    &::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.3);
      border-radius: 4px;
      
      &:hover {
        background: rgba(255, 255, 255, 0.4);
      }
    }
  }
}

.chart-panel {
  flex: 1 1 50%;
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 0;
}

.market-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  flex: 1;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.08);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 4px;
    
    &:hover {
      background: rgba(255, 255, 255, 0.4);
    }
  }
}

.market-right {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.exchange-panel {
  background: rgba(13, 31, 53, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  max-height: 350px;
  overflow-y: scroll !important;
  overflow-x: scroll !important;
  scrollbar-width: thin;
  scrollbar-color: #00d4ff rgba(255, 255, 255, 0.1);

  .panel-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 15px;
    background: rgba(0, 0, 0, 0.2);
    border-bottom: 2px solid;
    
    .exchange-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      
      .icon-text {
        font-size: 16px;
        font-weight: bold;
      }
    }
    
    .exchange-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      
      .exchange-name {
        font-size: 14px;
        font-weight: 600;
        color: #fff;
      }
      
      .product-count {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
        margin-top: 2px;
      }
    }
    
    .market-summary {
      display: flex;
      gap: 15px;
      
      .summary-item {
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 6px 12px;
        border-radius: 8px;
        
        &.up {
          background: rgba(239, 68, 68, 0.1);
          
          .summary-icon, .summary-count {
            color: #ef4444;
          }
        }
        
        &.down {
          background: rgba(34, 197, 94, 0.1);
          
          .summary-icon, .summary-count {
            color: #22c55e;
          }
        }
        
        .summary-icon {
          font-size: 12px;
          font-weight: bold;
        }
        
        .summary-count {
          font-size: 14px;
          font-weight: 600;
        }
      }
    }
  }
  
  .panel-content {
    flex: 1;
    overflow-y: auto;
    overflow-x: auto;
    
    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    
    &::-webkit-scrollbar-track {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 4px;
    }
    
    &::-webkit-scrollbar-thumb {
      background: #00d4ff;
      border-radius: 4px;
    }
    
    .market-table-container {
      height: 100%;
      overflow-y: auto;
      overflow-x: auto;
      
      &::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }
      
      &::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 4px;
      }
      
      &::-webkit-scrollbar-thumb {
        background: #00d4ff;
        border-radius: 4px;
      }
    }
    
    .market-table {
      width: 100%;
      border-collapse: collapse;
      
      thead {
        position: sticky;
        top: 0;
        background: rgba(13, 31, 53, 0.95);
        
        th {
          padding: 10px 8px;
          text-align: left;
          font-size: 12px;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.5);
          white-space: nowrap;
          
          &.col-name {
            min-width: 100px;
          }
          
          &.col-price {
            min-width: 60px;
          }
          
          &.col-change-percent,
          &.col-change {
            min-width: 55px;
          }
          
          &.col-speed {
            min-width: 45px;
          }
          
          &.col-open-interest,
          &.col-volume {
            min-width: 60px;
          }
          
          &.col-amount {
            min-width: 60px;
          }
        }
      }
      
      tbody {
        .table-row {
          cursor: pointer;
          transition: background 0.3s ease;
          
          &:hover {
            background: rgba(0, 212, 255, 0.05);
          }
          
          &.active {
            background: rgba(0, 212, 255, 0.1);
          }
          
          td {
            padding: 8px;
            font-size: 12px;
            color: rgba(255, 255, 255, 0.8);
            border-bottom: 1px solid rgba(255, 255, 255, 0.03);
            white-space: nowrap;
            
            &.col-name {
              .code {
                font-weight: 500;
                color: #fff;
                display: block;
              }
              
              .name {
                font-size: 10px;
                color: rgba(255, 255, 255, 0.5);
                display: block;
                margin-top: 2px;
              }
            }
            
            &.up {
              color: #ef4444;
            }
            
            &.down {
              color: #22c55e;
            }
          }
        }
      }
    }
  }
}

.chart-panel {
  flex: 1;
  background: rgba(13, 31, 53, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  
  .chart-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 15px;
    
    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      
      .product-info {
        display: flex;
        flex-direction: column;
        
        .product-code {
          font-size: 18px;
          font-weight: 600;
          color: #fff;
        }
        
        .product-name {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.5);
          margin-top: 2px;
        }
      }
      
      .price-display {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        
        .price-value {
          font-size: 28px;
          font-weight: bold;
        }
        
        .price-change {
          font-size: 13px;
          margin-top: 4px;
        }
      }
    }
    
    .time-chart,
    .volume-chart {
      margin-bottom: 15px;
      
      .chart-title {
        font-size: 12px;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.6);
        margin-bottom: 10px;
      }
      
      .chart-body {
        background: rgba(0, 0, 0, 0.2);
        border-radius: 8px;
        padding: 10px;
        
        .time-axis,
        .day-axis {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          
          span {
            font-size: 10px;
            color: rgba(255, 255, 255, 0.4);
          }
        }
        
        .price-chart {
          height: 120px;
          
          .chart-svg {
            width: 100%;
            height: 100%;
          }
        }
        
        .bar-chart {
          display: flex;
          justify-content: space-around;
          align-items: flex-end;
          height: 100px;
          gap: 10px;
          
          .bar {
            flex: 1;
            border-radius: 4px 4px 0 0;
            min-height: 10px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-start;
            padding-top: 5px;
            transition: height 0.3s ease;
            
            &.up {
              background: linear-gradient(to top, rgba(239, 68, 68, 0.7), rgba(239, 68, 68, 0.3));
            }
            
            &.down {
              background: linear-gradient(to top, rgba(34, 197, 94, 0.7), rgba(34, 197, 94, 0.3));
            }
            
            .bar-value {
              font-size: 10px;
              color: rgba(255, 255, 255, 0.7);
              margin-bottom: 5px;
            }
          }
        }
      }
    }
    
    .detail-info {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      padding-top: 15px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      
      .info-item {
        display: flex;
        flex-direction: column;
        gap: 4px;
        
        .label {
          font-size: 11px;
          color: rgba(255, 255, 255, 0.5);
        }
        
        .value {
          font-size: 13px;
          font-weight: 500;
          color: #fff;
          
          &.up {
            color: #ef4444;
          }
          
          &.down {
            color: #22c55e;
          }
        }
      }
    }
  }
  
  .chart-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 15px;
    
    .empty-icon {
      font-size: 48px;
      opacity: 0.5;
    }
    
    .empty-text {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.5);
    }
  }
}
</style>