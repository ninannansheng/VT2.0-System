import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Product {
  id: string
  code: string
  name: string
  exchange: string
  exchangeName?: string
  contracts?: { month: string }[]
  minLot?: number
}

export interface MarketDataItem {
  lastPrice: number
  openPrice: number
  closePrice: number
  highPrice: number
  lowPrice: number
  volume: number
  amount: number
  change: number
  changePercent: number
  speed: number
  openInterest: number
  preSettlePrice?: number
}

const exchanges = [
  { id: 'SHFE', name: '上期所' },
  { id: 'CFFEX', name: '中金所' },
  { id: 'CZCE', name: '郑商所' },
  { id: 'DCE', name: '大商所' },
  { id: 'INE', name: '上能源' }
]

const products: Product[] = [
  { id: 'IF2403', code: 'IF2403', name: '沪深300股指期货', exchange: 'CFFEX', exchangeName: '中金所' },
  { id: 'IF2406', code: 'IF2406', name: '沪深300股指期货', exchange: 'CFFEX', exchangeName: '中金所' },
  { id: 'IH2403', code: 'IH2403', name: '上证50股指期货', exchange: 'CFFEX', exchangeName: '中金所' },
  { id: 'IC2403', code: 'IC2403', name: '中证500股指期货', exchange: 'CFFEX', exchangeName: '中金所' },
  { id: 'CU2404', code: 'CU2404', name: '铜期货', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'AL2404', code: 'AL2404', name: '铝期货', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'ZN2404', code: 'ZN2404', name: '锌期货', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'AU2404', code: 'AU2404', name: '黄金期货', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'AG2404', code: 'AG2404', name: '白银期货', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'RB2405', code: 'RB2405', name: '螺纹钢期货', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'HC2405', code: 'HC2405', name: '热轧卷板期货', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'MA2405', code: 'MA2405', name: '甲醇期货', exchange: 'CZCE', exchangeName: '郑商所' },
  { id: 'TA2405', code: 'TA2405', name: 'PTA期货', exchange: 'CZCE', exchangeName: '郑商所' },
  { id: 'OI2405', code: 'OI2405', name: '菜籽油期货', exchange: 'CZCE', exchangeName: '郑商所' },
  { id: 'RM2405', code: 'RM2405', name: '菜粕期货', exchange: 'CZCE', exchangeName: '郑商所' },
  { id: 'M2405', code: 'M2405', name: '豆粕期货', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'Y2405', code: 'Y2405', name: '豆油期货', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'P2405', code: 'P2405', name: '棕榈油期货', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'A2405', code: 'A2405', name: '大豆期货', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'J2405', code: 'J2405', name: '焦炭期货', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'rb2410', code: 'rb2410', name: '螺纹钢2410', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'sc2412', code: 'sc2412', name: '原油2412', exchange: 'INE', exchangeName: '上能源' },
  { id: 'i2410', code: 'i2410', name: '铁矿石2410', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'zn2410', code: 'zn2410', name: '锌2410', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'cu2410', code: 'cu2410', name: '铜2410', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'al2410', code: 'al2410', name: '铝2410', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'ru2410', code: 'ru2410', name: '橡胶2410', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'au2412', code: 'au2412', name: '黄金2412', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'ag2412', code: 'ag2412', name: '白银2412', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'nr2409', code: 'nr2409', name: '20号胶2409', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'jd2409', code: 'jd2409', name: '鸡蛋2409', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'm2409', code: 'm2409', name: '豆粕2409', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'y2409', code: 'y2409', name: '豆油2409', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'p2409', code: 'p2409', name: '棕榈油2409', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'TA2409', code: 'TA2409', name: 'PTA2409', exchange: 'CZCE', exchangeName: '郑商所' },
  { id: 'SR2409', code: 'SR2409', name: '白糖2409', exchange: 'CZCE', exchangeName: '郑商所' },
  { id: 'CF2409', code: 'CF2409', name: '棉花2409', exchange: 'CZCE', exchangeName: '郑商所' },
  { id: 'MA2409', code: 'MA2409', name: '甲醇2409', exchange: 'CZCE', exchangeName: '郑商所' },
  { id: 'FG2409', code: 'FG2409', name: '玻璃2409', exchange: 'CZCE', exchangeName: '郑商所' },
  { id: 'IF2409', code: 'IF2409', name: '沪深300股指2409', exchange: 'CFFEX', exchangeName: '中金所' },
  { id: 'IH2409', code: 'IH2409', name: '上证50股指2409', exchange: 'CFFEX', exchangeName: '中金所' },
  { id: 'IC2409', code: 'IC2409', name: '中证500股指2409', exchange: 'CFFEX', exchangeName: '中金所' },
  { id: 'TS2409', code: 'TS2409', name: '短端利率2409', exchange: 'CFFEX', exchangeName: '中金所' },
  { id: 'TL2409', code: 'TL2409', name: '长端利率2409', exchange: 'CFFEX', exchangeName: '中金所' },
  { id: 'SI2409', code: 'SI2409', name: '工业硅2409', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'NR2409', code: 'NR2409', name: '20号胶2409', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'PB2409', code: 'PB2409', name: '铅2409', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'AU2409', code: 'AU2409', name: '黄金2409', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'AG2409', code: 'AG2409', name: '白银2409', exchange: 'SHFE', exchangeName: '上期所' },
  { id: 'SC2409', code: 'SC2409', name: '原油2409', exchange: 'INE', exchangeName: '上能源' },
  { id: 'LU2409', code: 'LU2409', name: '低硫燃料油2409', exchange: 'INE', exchangeName: '上能源' },
  { id: 'NR2409_INE', code: 'NR2409_INE', name: '20号胶2409INE', exchange: 'INE', exchangeName: '上能源' },
  { id: 'BC2409', code: 'BC2409', name: '苯乙烯2409', exchange: 'DCE', exchangeName: '大商所' },
  { id: 'FU2409', code: 'FU2409', name: '燃料油2409', exchange: 'SHFE', exchangeName: '上期所' }
]

const prices: Record<string, number> = {
  'IF2403': 4520, 'IF2406': 4540, 'IH2403': 2850, 'IC2403': 6200,
  'CU2404': 72300, 'AL2404': 18500, 'ZN2404': 22800, 'AU2404': 4230,
  'AG2404': 5450, 'RB2405': 3850, 'HC2405': 3920, 'MA2405': 2870,
  'TA2405': 5200, 'OI2405': 12800, 'RM2405': 2850, 'M2405': 3680,
  'Y2405': 8850, 'P2405': 7200, 'A2405': 5400, 'J2405': 2850,
  'rb2410': 3850, 'sc2412': 580, 'i2410': 860, 'zn2410': 22800,
  'cu2410': 72300, 'al2410': 18500, 'ru2410': 12500, 'au2412': 4230,
  'ag2412': 5450, 'nr2409': 8500, 'jd2409': 4500, 'm2409': 3680,
  'y2409': 8850, 'p2409': 7200, 'TA2409': 5200, 'SR2409': 5800,
  'CF2409': 14500, 'MA2409': 2870, 'FG2409': 1680, 'IF2409': 4520,
  'IH2409': 2850, 'IC2409': 6200, 'TS2409': 100.5, 'TL2409': 99.8,
  'SI2409': 15800, 'NR2409': 8500, 'PB2409': 18500, 'AU2409': 4230,
  'AG2409': 5450, 'SC2409': 580, 'LU2409': 3800, 'NR2409_INE': 8500,
  'BC2409': 8200, 'FU2409': 3200
}

export const useMarketStore = defineStore('market', () => {
  const marketData = ref<Record<string, MarketDataItem>>({})
  const favorites = ref<string[]>(['IF2403', 'CU2404', 'AU2404'])
  const selectedProductId = ref<string>('IF2403')
  let refreshTimer: number | null = null

  const config = ref({
    selectedProducts: ['rb2410', 'sc2412', 'i2410', 'zn2410', 'cu2410', 'al2410', 'ru2410', 'au2412', 'ag2412', 'nr2409']
  })

  const favoriteProducts = ref<string[]>(['rb2410', 'sc2412', 'zn2410', 'cu2410', 'al2410', 'i2410', 'jd2409', 'm2409', 'y2409', 'p2409', 'TA2409', 'SR2409', 'CF2409', 'MA2409', 'FG2409', 'IF2409', 'IH2409', 'IC2409', 'TS2409', 'TL2409', 'SI2409', 'NR2409', 'PB2409', 'AU2409', 'AG2409', 'SC2409', 'LU2409', 'NR2409_INE', 'BC2409', 'FU2409'])

  const currentProduct = computed(() => {
    return products.find(p => p.id === selectedProductId.value) || null
  })

  function initMarketData() {
    products.forEach(product => {
      const basePrice = prices[product.id] || 1000
      const change = (Math.random() - 0.5) * basePrice * 0.02
      const lastPrice = basePrice + change
      marketData.value[product.id] = {
        lastPrice: parseFloat(lastPrice.toFixed(2)),
        openPrice: parseFloat(basePrice.toFixed(2)),
        closePrice: parseFloat((basePrice - change * 0.5).toFixed(2)),
        highPrice: parseFloat((lastPrice + Math.abs(change) * 0.5).toFixed(2)),
        lowPrice: parseFloat((lastPrice - Math.abs(change) * 0.5).toFixed(2)),
        volume: Math.floor(Math.random() * 50000 + 10000),
        amount: Math.floor(Math.random() * 50000 + 5000),
        change: parseFloat(change.toFixed(2)),
        changePercent: parseFloat(((change / basePrice) * 100).toFixed(2)),
        speed: parseFloat(((Math.random() - 0.5) * 2).toFixed(2)),
        openInterest: Math.floor(Math.random() * 500000 + 50000)
      }
    })
  }

  const favoriteMarketData = computed(() => {
    return products.filter(item => favorites.value.includes(item.id))
  })

  function toggleFavorite(productId: string) {
    const index = favorites.value.indexOf(productId)
    if (index > -1) {
      favorites.value.splice(index, 1)
    } else {
      favorites.value.push(productId)
    }
  }

  function isFavorite(productId: string) {
    return favorites.value.includes(productId)
  }

  function selectProduct(productId: string) {
    selectedProductId.value = productId
  }

  function updatePrices() {
    Object.keys(marketData.value).forEach(productId => {
      const data = marketData.value[productId]
      if (!data) return
      const change = (Math.random() - 0.5) * data.openPrice * 0.001
      const newPrice = Math.max(data.lowPrice, Math.min(data.highPrice, data.lastPrice + change))
      const newChange = newPrice - data.openPrice
      marketData.value[productId] = {
        ...data,
        lastPrice: parseFloat(newPrice.toFixed(2)),
        change: parseFloat(newChange.toFixed(2)),
        changePercent: parseFloat(((newChange / data.openPrice) * 100).toFixed(2)),
        speed: parseFloat(((Math.random() - 0.5) * 2).toFixed(2))
      }
    })
  }

  function startAutoRefresh() {
    if (refreshTimer) return
    refreshTimer = window.setInterval(updatePrices, 2000)
  }

  function stopAutoRefresh() {
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
  }

  function updateConfig(newConfig: Partial<typeof config.value>) {
    config.value = { ...config.value, ...newConfig }
  }

  function addFavorite(productId: string) {
    if (!favoriteProducts.value.includes(productId)) {
      favoriteProducts.value.push(productId)
    }
  }

  function removeFavorite(productId: string) {
    favoriteProducts.value = favoriteProducts.value.filter(id => id !== productId)
  }

  function getProductById(productId: string) {
    return products.find(p => p.id === productId) || null
  }

  function getMarketData(productId: string) {
    return marketData.value[productId] || null
  }

  return {
    products,
    marketData,
    favorites,
    selectedProductId,
    currentProduct,
    favoriteMarketData,
    config,
    favoriteProducts,
    exchanges,
    initMarketData,
    toggleFavorite,
    isFavorite,
    selectProduct,
    updatePrices,
    startAutoRefresh,
    stopAutoRefresh,
    updateConfig,
    addFavorite,
    removeFavorite,
    getProductById,
    getMarketData
  }
})
