<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
</template>

<style lang="scss">
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

body {
  font-family: 'Microsoft YaHei', 'PingFang SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #0a1628;
  color: #e4e7ed;
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #1a2634;
}

::-webkit-scrollbar-thumb {
  background: #3a4a5c;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #4a5a6c;
}

.el-menu--horizontal {
  border-bottom: none;
}

.el-menu-item {
  color: #c0c4cc;
}

.el-menu-item.is-active {
  color: #00d4ff;
  background: rgba(0, 212, 255, 0.1);
}

.el-menu-item:hover {
  color: #00d4ff;
}
</style>