<script setup lang="ts">
import { ref, computed } from 'vue'
import { Close, Check } from '@element-plus/icons-vue'
import { useMarketStore } from '@/stores/market'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const marketStore = useMarketStore()

const selectedExchange = ref('all')
const searchQuery = ref('')
const selectedProducts = ref<string[]>([])

const filteredProducts = computed(() => {
  let products = marketStore.products
  
  if (selectedExchange.value !== 'all') {
    products = products.filter(p => p.exchange === selectedExchange.value)
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    products = products.filter(p => 
      p.code.toLowerCase().includes(query) || 
      p.name.toLowerCase().includes(query)
    )
  }
  
  return products
})

const groupedProducts = computed(() => {
  const groups: Record<string, typeof marketStore.products> = {}
  filteredProducts.value.forEach(p => {
    if (!groups[p.exchangeName]) {
      groups[p.exchangeName] = []
    }
    groups[p.exchangeName].push(p)
  })
  return groups
})

function toggleProduct(productId: string) {
  const index = selectedProducts.value.indexOf(productId)
  if (index > -1) {
    selectedProducts.value.splice(index, 1)
  } else {
    selectedProducts.value.push(productId)
  }
}

function handleConfirm() {
  selectedProducts.value.forEach(productId => {
    marketStore.addFavorite(productId)
  })
  emit('close')
}
</script>

<template>
  <div class="modal-overlay" @click.self="emit('close')">
    <div class="modal-container">
      <div class="modal-header">
        <div class="modal-title">添加自选品种</div>
        <button class="close-btn" @click="emit('close')">
          <Close class="icon" />
        </button>
      </div>
      
      <div class="modal-body">
        <div class="search-section">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="搜索品种代码/名称"
            class="search-input"
          />
        </div>
        
        <div class="exchange-filter">
          <select v-model="selectedExchange" class="exchange-select">
            <option value="all">全部交易所</option>
            <option v-for="exchange in marketStore.exchanges" :key="exchange.id" :value="exchange.id">
              {{ exchange.name }}
            </option>
          </select>
        </div>
        
        <div class="product-list">
          <div v-for="(products, exchangeName) in groupedProducts" :key="exchangeName" class="product-group">
            <div class="group-header">{{ exchangeName }}</div>
            <div class="group-items">
              <label 
                v-for="product in products" 
                :key="product.id" 
                class="product-checkbox"
              >
                <input 
                  type="checkbox" 
                  :checked="selectedProducts.includes(product.id)"
                  @change="toggleProduct(product.id)"
                />
                <span class="checkmark"></span>
                <span class="product-info">
                  <span class="product-code">{{ product.code }}</span>
                  <span class="product-name">{{ product.name }}</span>
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="emit('close')">取消</button>
        <button class="btn btn-primary" @click="handleConfirm">
          <Check class="btn-icon" />
          确认添加 ({{ selectedProducts.length }})
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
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

.modal-container {
  width: 700px;
  max-height: 600px;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
  }
  
  .icon {
    width: 18px;
    height: 18px;
  }
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}

.search-section {
  margin-bottom: 12px;
  
  .search-input {
    width: 100%;
    padding: 10px 14px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
    font-size: 14px;
    box-sizing: border-box;
    
    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }
    
    &:focus {
      outline: none;
      border-color: #00d4ff;
    }
  }
}

.exchange-filter {
  margin-bottom: 16px;
  
  .exchange-select {
    padding: 8px 12px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
    font-size: 14px;
    cursor: pointer;
    outline: none;
    
    &:focus {
      border-color: #00d4ff;
    }
    
    option {
      background: #1e293b;
      color: #fff;
    }
  }
}

.product-list {
  .product-group {
    margin-bottom: 12px;
    
    .group-header {
      padding: 6px 10px;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 4px;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
      font-weight: 500;
      margin-bottom: 6px;
    }
    
    .group-items {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
      padding-left: 6px;
    }
  }
  
  .product-checkbox {
    display: flex;
    align-items: center;
    padding: 8px 10px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      background: rgba(255, 255, 255, 0.06);
    }
    
    input[type="checkbox"] {
      display: none;
    }
    
    .checkmark {
      width: 16px;
      height: 16px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 3px;
      margin-right: 8px;
      position: relative;
      
      &::after {
        content: '';
        position: absolute;
        top: 2px;
        left: 4px;
        width: 4px;
        height: 8px;
        border: solid #00d4ff;
        border-width: 0 2px 2px 0;
        transform: rotate(45deg);
        opacity: 0;
      }
    }
    
    input[type="checkbox"]:checked + .checkmark {
      background: rgba(0, 212, 255, 0.2);
      border-color: #00d4ff;
      
      &::after {
        opacity: 1;
      }
    }
    
    .product-info {
      display: flex;
      flex-direction: column;
      
      .product-code {
        font-size: 13px;
        color: #fff;
        font-weight: 500;
      }
      
      .product-name {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.5);
      }
    }
  }
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 14px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  
  .btn {
    padding: 10px 20px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.3s ease;
    border: none;
    
    &.btn-secondary {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.7);
      border: 1px solid rgba(255, 255, 255, 0.1);
      
      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }
    }
    
    &.btn-primary {
      background: linear-gradient(135deg, #0099cc 0%, #00d4ff 100%);
      color: #fff;
      
      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 212, 255, 0.3);
      }
    }
    
    .btn-icon {
      width: 16px;
      height: 16px;
    }
  }
}
</style>