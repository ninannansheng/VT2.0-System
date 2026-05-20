<script setup lang="ts">import { ref, computed } from 'vue';
import { Close, Check, Refresh, Plus, Delete } from '@element-plus/icons-vue';
import { useMarketStore } from '@/stores/market';
const emit = defineEmits<{
 (e: 'close'): void;
}>();
const marketStore = useMarketStore();
const activeTab = ref<'default' | 'favorite'>('default');
const searchQuery = ref('');
const activeDisplayTab = ref('SHFE');
const showSuccess = ref(false);
const defaultTabs = [
 { id: 'SHFE', name: '上海商品期货' },
 { id: 'DCE', name: '大连商品期货' },
 { id: 'CZCE', name: '郑州商品期货' },
 { id: 'CFFEX', name: '中金金融期货' },
 { id: 'FOREX_COMM', name: '境外商品期货' },
 { id: 'FOREX_FIN', name: '境外金融期货' }
];
const favoriteTabs = [
 { id: 'SHFE', name: '上期所' },
 { id: 'DCE', name: '大商所' },
 { id: 'CZCE', name: '郑商所' },
 { id: 'CFFEX', name: '中金所' },
 { id: 'GFEX', name: '广期所' },
 { id: 'INE', name: '上能源' }
];
const currentTabs = computed(() => {
 return activeTab.value === 'default' ? defaultTabs : favoriteTabs;
});
const filteredProductsForSearch = computed(() => {
 let products = marketStore.products;
 if (searchQuery.value) {
 const query = searchQuery.value.toLowerCase();
 products = products.filter(p => p.code.toLowerCase().includes(query) ||
 p.name.toLowerCase().includes(query));
 }
 return products;
});
const selectedProducts = computed(() => {
 const productIds = activeTab.value === 'default'
 ? marketStore.config.selectedProducts
 : marketStore.favoriteProducts;
 return marketStore.products.filter(p => productIds.includes(p.id));
});
const displayedProducts = computed(() => {
 return selectedProducts.value.filter(p => p.exchange === activeDisplayTab.value);
});
const defaultSelectedCount = computed(() => {
 return marketStore.config.selectedProducts.length;
});
const favoriteSelectedCount = computed(() => {
 return marketStore.favoriteProducts.length;
});
function addProduct(productId: string, type: 'default' | 'favorite') {
 if (type === 'default') {
 if (!marketStore.config.selectedProducts.includes(productId)) {
 marketStore.updateConfig({
 selectedProducts: [...marketStore.config.selectedProducts, productId]
 });
 }
 }
 else {
 marketStore.addFavorite(productId);
 }
}
function removeProduct(productId: string, type: 'default' | 'favorite') {
 if (type === 'default') {
 marketStore.updateConfig({
 selectedProducts: marketStore.config.selectedProducts.filter(id => id !== productId)
 });
 }
 else {
 marketStore.removeFavorite(productId);
 }
}
function isSelected(productId: string, type: 'default' | 'favorite'): boolean {
 if (type === 'default') {
 return marketStore.config.selectedProducts.includes(productId);
 }
 return marketStore.favoriteProducts.includes(productId);
}
function saveConfig() {
 showSuccess.value = true;
 setTimeout(() => {
 showSuccess.value = false;
 }, 3000);
}
function resetToDefault(type: 'default' | 'favorite') {
 if (confirm('确定要恢复默认配置吗？')) {
 if (type === 'default') {
 marketStore.updateConfig({
 selectedProducts: ['rb2410', 'sc2412', 'i2410', 'zn2410', 'cu2410', 'al2410', 'ru2410', 'au2412', 'ag2412', 'nr2409']
 });
 }
 else {
 marketStore.favoriteProducts = ['rb2410', 'sc2412', 'zn2410', 'cu2410', 'al2410', 'i2410', 'jd2409', 'm2409', 'y2409', 'p2409', 'TA2409', 'SR2409', 'CF2409', 'MA2409', 'FG2409', 'IF2409', 'IH2409', 'IC2409', 'TS2409', 'TL2409', 'SI2409', 'NR2409', 'PB2409', 'AU2409', 'AG2409', 'SC2409', 'LU2409', 'NR2409_INE', 'BC2409', 'FU2409'];
 }
 showSuccess.value = true;
 setTimeout(() => {
 showSuccess.value = false;
 }, 3000);
 }
}
function getTabCount(tabId: string): number {
 return selectedProducts.value.filter(p => p.exchange === tabId).length;
}
</script>

<template>
  <div class="modal-overlay" @click.self="emit('close')">
    <div class="modal-container">
      <div class="modal-header">
        <div class="modal-title">行情配置 - 标的维护</div>
        <button class="close-btn" @click="emit('close')">
          <Close class="icon" />
        </button>
      </div>
      
      <div class="modal-tabs">
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'default' }"
          @click="activeTab = 'default'"
        >
          默认行情标的维护
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'favorite' }"
          @click="activeTab = 'favorite'"
        >
          自选行情标的维护
        </button>
      </div>
      
      <div class="modal-body">
        <div class="search-section">
          <div class="section-title">标的代码搜索</div>
          <div class="search-box">
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="输入代码或名称搜索..." 
              class="search-input"
            />
          </div>
          <div v-if="searchQuery" class="search-results">
            <div 
              v-for="product in filteredProductsForSearch.slice(0, 10)" 
              :key="product.id" 
              class="search-item"
            >
              <span class="item-code">{{ product.code }}</span>
              <span class="item-name">{{ product.name }}</span>
              <span class="item-exchange">{{ product.exchangeName }}</span>
              <button 
                v-if="!isSelected(product.id, activeTab)"
                class="add-btn"
                @click="addProduct(product.id, activeTab)"
              >
                <Plus class="btn-icon" />
                添加
              </button>
              <span v-else class="added-tag">已添加</span>
            </div>
            <div v-if="filteredProductsForSearch.length === 0" class="no-results">
              未找到匹配的标的
            </div>
          </div>
        </div>
        
        <div class="display-section">
          <div class="section-title">已添加标的（{{ activeTab === 'default' ? defaultSelectedCount : favoriteSelectedCount }}个）</div>
          <div class="display-tabs">
            <button 
              v-for="tab in currentTabs" 
              :key="tab.id"
              class="display-tab"
              :class="{ active: activeDisplayTab === tab.id }"
              @click="activeDisplayTab = tab.id"
            >
              {{ tab.name }} ({{ getTabCount(tab.id) }})
            </button>
          </div>
          <div class="display-table">
            <table>
              <thead>
                <tr>
                  <th>序号</th>
                  <th>代码</th>
                  <th>名称</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(product, index) in displayedProducts" :key="product.id">
                  <td>{{ index + 1 }}</td>
                  <td>{{ product.code }}</td>
                  <td>{{ product.name }}</td>
                  <td>
                    <button 
                      class="delete-btn"
                      @click="removeProduct(product.id, activeTab)"
                    >
                      <Delete class="btn-icon" />
                      删除
                    </button>
                  </td>
                </tr>
                <tr v-if="displayedProducts.length === 0">
                  <td colspan="4" class="empty-row">该交易所暂无已添加的标的</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="resetToDefault(activeTab)">
          <Refresh class="btn-icon" />
          恢复默认
        </button>
        <button class="btn btn-primary" @click="saveConfig">
          <Check class="btn-icon" />
          保存配置
        </button>
      </div>
      
      <div v-if="showSuccess" class="success-toast">
        配置保存成功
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
  width: 900px;
  max-height: 700px;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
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

.modal-tabs {
  display: flex;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.tab-btn {
  flex: 1;
  padding: 14px 16px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  
  &.active {
    color: #00d4ff;
    font-weight: 500;
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 20%;
      right: 20%;
      height: 2px;
      background: #00d4ff;
      border-radius: 1px;
    }
  }
  
  &:hover:not(.active) {
    color: rgba(255, 255, 255, 0.8);
    background: rgba(255, 255, 255, 0.02);
  }
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-section {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
  padding: 16px;
  
  .section-title {
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 12px;
  }
  
  .search-box {
    margin-bottom: 12px;
    
    .search-input {
      width: 100%;
      padding: 10px 14px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.05);
      color: #fff;
      font-size: 14px;
      outline: none;
      transition: all 0.3s ease;
      
      &:focus {
        border-color: #00d4ff;
        background: rgba(255, 255, 255, 0.08);
      }
      
      &::placeholder {
        color: rgba(255, 255, 255, 0.4);
      }
    }
  }
  
  .search-results {
    max-height: 200px;
    overflow-y: auto;
    
    .search-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      transition: background 0.3s ease;
      
      &:hover {
        background: rgba(255, 255, 255, 0.05);
      }
      
      &:last-child {
        border-bottom: none;
      }
      
      .item-code {
        font-size: 14px;
        color: #00d4ff;
        font-weight: 500;
        min-width: 80px;
      }
      
      .item-name {
        flex: 1;
        font-size: 14px;
        color: rgba(255, 255, 255, 0.8);
        padding: 0 12px;
      }
      
      .item-exchange {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.4);
        min-width: 80px;
        text-align: right;
        padding-right: 12px;
      }
      
      .add-btn {
        padding: 6px 12px;
        background: linear-gradient(135deg, #0099cc 0%, #00d4ff 100%);
        color: #fff;
        border: none;
        border-radius: 6px;
        font-size: 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 4px;
        transition: all 0.3s ease;
        
        &:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 212, 255, 0.3);
        }
        
        .btn-icon {
          width: 14px;
          height: 14px;
        }
      }
      
      .added-tag {
        font-size: 12px;
        color: rgba(34, 197, 94, 0.8);
        padding: 6px 12px;
        background: rgba(34, 197, 94, 0.1);
        border-radius: 6px;
      }
    }
    
    .no-results {
      padding: 20px;
      text-align: center;
      color: rgba(255, 255, 255, 0.4);
      font-size: 14px;
    }
  }
}

.display-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
  padding: 16px;
  
  .section-title {
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 12px;
  }
  
  .display-tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
    overflow-x: auto;
    padding-bottom: 8px;
    
    &::-webkit-scrollbar {
      height: 4px;
    }
    
    &::-webkit-scrollbar-track {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 2px;
    }
    
    &::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.2);
      border-radius: 2px;
    }
    
    .display-tab {
      padding: 8px 16px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      color: rgba(255, 255, 255, 0.6);
      font-size: 13px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.3s ease;
      
      &.active {
        background: rgba(0, 212, 255, 0.15);
        border-color: #00d4ff;
        color: #00d4ff;
      }
      
      &:hover:not(.active) {
        background: rgba(255, 255, 255, 0.08);
      }
    }
  }
  
  .display-table {
    flex: 1;
    overflow-y: auto;
    
    table {
      width: 100%;
      border-collapse: collapse;
      
      thead {
        position: sticky;
        top: 0;
        background: rgba(30, 41, 59, 0.95);
        
        th {
          padding: 10px 12px;
          text-align: left;
          font-size: 13px;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.6);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
      }
      
      tbody {
        tr {
          transition: background 0.3s ease;
          
          &:hover {
            background: rgba(255, 255, 255, 0.03);
          }
          
          td {
            padding: 10px 12px;
            font-size: 13px;
            color: rgba(255, 255, 255, 0.8);
            border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          }
          
          &.empty-row td {
            text-align: center;
            color: rgba(255, 255, 255, 0.3);
          }
        }
      }
    }
    
    .delete-btn {
      padding: 4px 10px;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: 4px;
      color: #ef4444;
      font-size: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: all 0.3s ease;
      
      &:hover {
        background: rgba(239, 68, 68, 0.2);
        border-color: #ef4444;
      }
      
      .btn-icon {
        width: 12px;
        height: 12px;
      }
    }
  }
}

.period-options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  
  .period-radio {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      background: rgba(255, 255, 255, 0.06);
    }
    
    input[type="radio"] {
      display: none;
    }
    
    .radio-mark {
      width: 18px;
      height: 18px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      margin-right: 10px;
      position: relative;
      transition: all 0.3s ease;
      
      &::after {
        content: '';
        position: absolute;
        top: 4px;
        left: 4px;
        width: 8px;
        height: 8px;
        background: #00d4ff;
        border-radius: 50%;
        opacity: 0;
        transition: opacity 0.3s ease;
      }
    }
    
    input[type="radio"]:checked + .radio-mark {
      border-color: #00d4ff;
      
      &::after {
        opacity: 1;
      }
    }
    
    span:last-child {
      color: rgba(255, 255, 255, 0.8);
      font-size: 14px;
    }
  }
}

.default-period {
  margin-top: 24px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  
  .default-label {
    color: rgba(255, 255, 255, 0.7);
    font-size: 14px;
  }
  
  .default-select {
    padding: 8px 12px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
    font-size: 14px;
    cursor: pointer;
  }
}

.indicator-list {
  .indicator-item {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 8px;
    margin-bottom: 12px;
    
    .indicator-checkbox {
      display: flex;
      align-items: center;
      cursor: pointer;
      
      input[type="checkbox"] {
        display: none;
      }
      
      .checkmark {
        width: 18px;
        height: 18px;
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 4px;
        margin-right: 10px;
        position: relative;
        
        &::after {
          content: '';
          position: absolute;
          top: 2px;
          left: 5px;
          width: 5px;
          height: 10px;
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
      
      .indicator-name {
        color: rgba(255, 255, 255, 0.8);
        font-size: 14px;
        font-weight: 500;
      }
    }
    
    .indicator-params {
      margin-left: auto;
      display: flex;
      gap: 8px;
      
      .param-input {
        width: 60px;
        padding: 6px 8px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.05);
        color: #fff;
        font-size: 13px;
        text-align: center;
        
        &:focus {
          outline: none;
          border-color: #00d4ff;
        }
      }
    }
  }
}

.display-section {
  margin-bottom: 24px;
  
  .section-title {
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 12px;
  }
  
  .font-size-options {
    display: flex;
    gap: 24px;
    
    .font-size-radio {
      display: flex;
      align-items: center;
      cursor: pointer;
      
      input[type="radio"] {
        display: none;
      }
      
      .radio-mark {
        width: 18px;
        height: 18px;
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        margin-right: 8px;
        position: relative;
        
        &::after {
          content: '';
          position: absolute;
          top: 4px;
          left: 4px;
          width: 8px;
          height: 8px;
          background: #00d4ff;
          border-radius: 50%;
          opacity: 0;
        }
      }
      
      input[type="radio"]:checked + .radio-mark {
        border-color: #00d4ff;
        
        &::after {
          opacity: 1;
        }
      }
      
      span:last-child {
        color: rgba(255, 255, 255, 0.8);
        font-size: 14px;
      }
    }
  }
  
  .color-options {
    display: flex;
    gap: 24px;
    
    .color-item {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .color-label {
        color: rgba(255, 255, 255, 0.7);
        font-size: 14px;
      }
      
      .color-picker {
        width: 32px;
        height: 32px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        background: transparent;
        
        &::-webkit-color-swatch-wrapper {
          padding: 0;
        }
        
        &::-webkit-color-swatch {
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 6px;
        }
      }
    }
  }
  
  .checkbox-label {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    cursor: pointer;
    
    input[type="checkbox"] {
      display: none;
    }
    
    .checkmark {
      width: 18px;
      height: 18px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 4px;
      margin-right: 10px;
      position: relative;
      
      &::after {
        content: '';
        position: absolute;
        top: 2px;
        left: 5px;
        width: 5px;
        height: 10px;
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
    
    span:last-child {
      color: rgba(255, 255, 255, 0.8);
      font-size: 14px;
    }
  }
  
  .refresh-interval {
    display: flex;
    align-items: center;
    padding-left: 28px;
    gap: 12px;
    
    .interval-label {
      color: rgba(255, 255, 255, 0.5);
      font-size: 13px;
    }
    
    .interval-select {
      padding: 6px 10px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.05);
      color: #fff;
      font-size: 13px;
      cursor: pointer;
    }
  }
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  
  .btn {
    padding: 10px 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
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

.success-toast {
  position: absolute;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  background: rgba(34, 197, 94, 0.9);
  color: #fff;
  font-size: 14px;
  border-radius: 8px;
  animation: fadeInUp 0.3s ease;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}
</style>