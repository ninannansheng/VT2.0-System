<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TradeOrder from '@/components/trade/TradeOrder.vue'
import TradeConditional from '@/components/trade/TradeConditional.vue'
import TradePosition from '@/components/trade/TradePosition.vue'
import TradeFund from '@/components/trade/TradeFund.vue'
import TradeAccountLogin from '@/components/trade/TradeAccountLogin.vue'

const route = useRoute()

const isTradeLoggedIn = localStorage.getItem('trade_token') !== null

const currentType = computed(() => {
  return (route.params.type as string) || 'order'
})
</script>

<template>
  <div class="trade-container">
    <TradeAccountLogin v-if="!isTradeLoggedIn" />
    <template v-else>
      <TradeOrder v-if="currentType === 'order'" />
      <TradeConditional v-else-if="currentType === 'conditional'" />
      <TradePosition v-else-if="currentType === 'position'" />
      <TradeFund v-else-if="currentType === 'fund'" />
    </template>
  </div>
</template>

<style lang="scss" scoped>
.trade-container {
  height: calc(100vh - 60px);
  width: 100%;
  padding: 0;
  margin: 0;
  box-sizing: border-box;
}
</style>