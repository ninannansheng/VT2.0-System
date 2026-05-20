import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Order {
  id: string
  productId: string
  productName: string
  contract: string
  direction: string
  offset: string
  priceType: string
  price: number
  quantity: number
  filledQuantity: number
  status: string
  createTime: string
}

export interface Position {
  id: string
  productId: string
  productName: string
  contract: string
  direction: string
  quantity: number
  availableQuantity: number
  openPrice: number
  currentPrice: number
  floatingPnL: number
  positionPnL: number
  margin: number
}

export interface ConditionalOrder {
  id: string
  productId: string
  productName: string
  contract: string
  direction: string
  offset: string
  triggerType: string
  triggerPrice: number
  orderPrice: number
  quantity: number
  status: string
  createTime: string
  priceType?: string
  price?: number
  conditionType?: string
  triggerTime?: string
  validUntil?: string
}

const mockOrders: Order[] = [
  {id:'ORD001',productId:'IF2403',productName:'沪深300股指期货',contract:'IF2403',direction:'buy',offset:'open',priceType:'limit',price:4520.0,quantity:2,filledQuantity:2,status:'filled',createTime:'2024-01-15 09:35:23'},
  {id:'ORD002',productId:'CU2404',productName:'铜期货',contract:'CU2404',direction:'sell',offset:'open',priceType:'limit',price:72300.0,quantity:5,filledQuantity:3,status:'partial',createTime:'2024-01-15 10:12:45'},
  {id:'ORD003',productId:'AU2404',productName:'黄金期货',contract:'AU2404',direction:'buy',offset:'close',priceType:'market',price:4255.6,quantity:3,filledQuantity:0,status:'pending',createTime:'2024-01-15 11:20:18'},
  {id:'ORD004',productId:'RB2405',productName:'螺纹钢期货',contract:'RB2405',direction:'sell',offset:'open',priceType:'limit',price:3850.0,quantity:10,filledQuantity:0,status:'pending',createTime:'2024-01-15 14:05:33'},
  {id:'ORD005',productId:'MA2405',productName:'甲醇期货',contract:'MA2405',direction:'buy',offset:'open',priceType:'limit',price:2880.0,quantity:20,filledQuantity:20,status:'filled',createTime:'2024-01-14 15:30:00'}
]

const mockPositions: Position[] = [
  {id:'POS001',productId:'IF2403',productName:'沪深300股指期货',contract:'IF2403',direction:'long',quantity:2,availableQuantity:2,openPrice:4518.5,currentPrice:4523.6,floatingPnL:10.2,positionPnL:5.1,margin:90000.00},
  {id:'POS002',productId:'CU2404',productName:'铜期货',contract:'CU2404',direction:'short',quantity:5,availableQuantity:2,openPrice:72450.0,currentPrice:72345.0,floatingPnL:105.0,positionPnL:21.0,margin:180000.00},
  {id:'POS003',productId:'AU2404',productName:'黄金期货',contract:'AU2404',direction:'long',quantity:3,availableQuantity:3,openPrice:4250.0,currentPrice:4235.6,floatingPnL:-14.4,positionPnL:-4.8,margin:252000.00}
]

const mockConditionalOrders: ConditionalOrder[] = [
  {id:'COND001',productId:'IF2403',productName:'沪深300股指期货',contract:'IF2403',direction:'sell',offset:'close',triggerType:'price',triggerPrice:4530.0,orderPrice:4528.0,quantity:2,status:'active',createTime:'2024-01-15 09:30:00',priceType:'limit',price:4528.0,conditionType:'price',triggerTime:'',validUntil:'2024-01-18 15:00:00'},
  {id:'COND002',productId:'CU2404',productName:'铜期货',contract:'CU2404',direction:'buy',offset:'open',triggerType:'price',triggerPrice:72200.0,orderPrice:72180.0,quantity:5,status:'active',createTime:'2024-01-15 10:00:00',priceType:'limit',price:72180.0,conditionType:'price',triggerTime:'',validUntil:'2024-01-20 15:00:00'},
  {id:'COND003',productId:'AU2404',productName:'黄金期货',contract:'AU2404',direction:'sell',offset:'close',triggerType:'price',triggerPrice:4260.0,orderPrice:4258.0,quantity:3,status:'triggered',createTime:'2024-01-14 14:30:00',priceType:'limit',price:4258.0,conditionType:'price',triggerTime:'',validUntil:'2024-01-17 15:00:00'}
]

export const useTradeStore = defineStore('trade', () => {
  const orders = ref<Order[]>(mockOrders)
  const positions = ref<Position[]>(mockPositions)
  const conditionalOrders = ref<ConditionalOrder[]>(mockConditionalOrders)
  const fund = ref({
    totalAssets: 1580000.00,
    availableFunds: 520000.00,
    margin: 542000.00,
    frozenMargin: 0.00,
    floatingPnL: 10.80,
    positionPnL: 21.30,
    withdrawable: 480000.00,
    fee: 156.50,
    deliveryMargin: 0.00,
    available: 520000.00,
    totalEquity: 1580000.00
  })

  const unFilledOrders = computed(() => {
    return orders.value.filter(o => o.status === 'pending' || o.status === 'partial')
  })

  const pendingConditionalOrders = computed(() => {
    return conditionalOrders.value.filter(o => o.status === 'active')
  })

  const fundRecords = ref([
    { id: '1', type: 'deposit', typeName: '入金', amount: 100000.00, balance: 1580000.00, time: '2024-01-15 09:00:00', remark: '银证转入' },
    { id: '2', type: 'trade', typeName: '交易', amount: -2000.00, balance: 1578000.00, time: '2024-01-15 10:30:00', remark: '平仓' },
    { id: '3', type: 'fee', typeName: '手续费', amount: -156.50, balance: 1577843.50, time: '2024-01-15 11:00:00', remark: '交易手续费' },
    { id: '4', type: 'pnl', typeName: '盈亏', amount: 2156.50, balance: 1580000.00, time: '2024-01-15 15:00:00', remark: '当日盈亏' }
  ])

  function placeOrder(order: Omit<Order, 'id' | 'filledQuantity' | 'status' | 'createTime'>) {
    const newOrder: Order = {
      ...order,
      id: 'ORD' + Date.now(),
      filledQuantity: 0,
      status: 'pending',
      createTime: new Date().toLocaleString()
    }
    orders.value.push(newOrder)
    return newOrder
  }

  function submitOrder(order: Omit<Order, 'id' | 'filledQuantity' | 'status' | 'createTime'>) {
    const newOrder: Order = {
      ...order,
      id: 'ORD' + Date.now(),
      filledQuantity: 0,
      status: 'pending',
      createTime: new Date().toLocaleString()
    }
    orders.value.push(newOrder)
    return true
  }

  function submitConditionalOrder(order: Omit<ConditionalOrder, 'id' | 'status' | 'createTime'>) {
    const newOrder: ConditionalOrder = {
      ...order,
      id: 'COND' + Date.now(),
      status: 'active',
      createTime: new Date().toLocaleString(),
      priceType: order.priceType || 'limit',
      price: order.orderPrice || 0,
      conditionType: 'price',
      triggerTime: '',
      validUntil: ''
    }
    conditionalOrders.value.push(newOrder)
    return true
  }

  function cancelOrder(orderId: string) {
    const order = orders.value.find(o => o.id === orderId)
    if (order) {
      orders.value = orders.value.map(o => 
        o.id === orderId ? { ...o, status: 'cancelled' } : o
      )
      return true
    }
    return false
  }

  function cancelConditionalOrder(orderId: string) {
    const order = conditionalOrders.value.find(o => o.id === orderId)
    if (order) {
      conditionalOrders.value = conditionalOrders.value.map(o => 
        o.id === orderId ? { ...o, status: 'cancelled' } : o
      )
      return true
    }
    return false
  }

  function closePosition(productId: string, qty: number, _priceType?: string, _price?: number) {
    const position = positions.value.find(p => p.productId === productId && p.direction === 'long')
    if (position) {
      if (position.availableQuantity >= qty) {
        position.availableQuantity -= qty
        position.quantity -= qty
        if (position.quantity <= 0) {
          positions.value = positions.value.filter(p => p.id !== position.id)
        }
        return true
      }
    }
    return false
  }

  function updateOrderStatus(orderId: string, status: string) {
    orders.value = orders.value.map(o => 
      o.id === orderId ? { ...o, status } : o
    )
  }

  function updatePositions() {
    positions.value = [...mockPositions]
  }

  function updateFund() {
    fund.value = { ...fund.value }
  }

  return { orders, positions, conditionalOrders, fund, unFilledOrders, pendingConditionalOrders, fundRecords, placeOrder, submitOrder, submitConditionalOrder, cancelOrder, cancelConditionalOrder, closePosition, updateOrderStatus, updatePositions, updateFund }
})