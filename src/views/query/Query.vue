<script setup lang="ts">
import { ref } from 'vue'
import QueryOrder from '../../components/query/QueryOrder.vue'
import QueryTrade from '../../components/query/QueryTrade.vue'
import QueryConditional from '../../components/query/QueryConditional.vue'
import QueryPosition from '../../components/query/QueryPosition.vue'
import QueryFund from '../../components/query/QueryFund.vue'
import QueryContract from '../../components/query/QueryContract.vue'

const currentTab = ref<'order' | 'trade' | 'conditional' | 'position' | 'fund' | 'contract'>('order')

const tabs = [
  { id: 'order', name: '委托查询' },
  { id: 'trade', name: '成交查询' },
  { id: 'conditional', name: '条件单查询' },
  { id: 'position', name: '持仓查询' },
  { id: 'fund', name: '资金查询' },
  { id: 'contract', name: '合约查询' }
]
</script>

<template>
  <div class="query-container">
    <div class="query-tabs">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        class="tab-btn"
        :class="{ active: currentTab === tab.id }"
        @click="currentTab = tab.id as 'order' | 'trade' | 'conditional' | 'position' | 'fund' | 'contract'"
      >
        {{ tab.name }}
      </button>
    </div>
    
    <div class="query-content">
      <QueryOrder v-if="currentTab === 'order'" />
      <QueryTrade v-else-if="currentTab === 'trade'" />
      <QueryConditional v-else-if="currentTab === 'conditional'" />
      <QueryPosition v-else-if="currentTab === 'position'" />
      <QueryFund v-else-if="currentTab === 'fund'" />
      <QueryContract v-else />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.query-container {
  height: calc(100vh - 60px);
  display: flex;
  flex-direction: column;
}

.query-tabs {
  display: flex;
  gap: 8px;
  padding: 15px;
  background: #fff;
  border-bottom: 1px solid #eee;
}

.tab-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background: #f5f5f5;
  color: #666;
  transition: all 0.2s;
  
  &.active {
    background: #1890ff;
    color: #fff;
  }
  
  &:hover:not(.active) {
    background: #e8e8e8;
  }
}

.query-content {
  flex: 1;
  overflow: hidden;
}
</style>