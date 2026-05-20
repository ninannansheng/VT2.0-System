import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'Login', component: () => import('@/views/Login.vue') },
  { path: '/account-login', name: 'AccountLogin', component: () => import('@/views/AccountLogin.vue') },
  { path: '/forgot-password', name: 'ForgotPassword', component: () => import('@/views/ForgotPassword.vue') },
  { path: '/forgot-trade-password', name: 'ForgotTradePassword', component: () => import('@/views/ForgotTradePassword.vue') },
  { path: '/register', name: 'Register', component: () => import('@/views/Register.vue') },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    children: [
      { path: 'market/:type?', name: 'Market', component: () => import('@/views/Market.vue') },
      { path: 'trade/:type?', name: 'Trade', component: () => import('@/views/Trade.vue') },
      { path: 'query', name: 'Query', component: () => import('@/views/query/Query.vue') },
      { path: 'strategy', name: 'Strategy', component: () => import('@/views/strategy/Strategy.vue') },
      { path: 'strategy/query', name: 'StrategyQuery', component: () => import('@/views/strategy/StrategyQuery.vue') },
      { path: 'account', name: 'Account', component: () => import('@/views/account/Account.vue') },
      { path: 'statistics', name: 'Statistics', component: () => import('@/views/statistics/Statistics.vue') },
      { path: 'settings', name: 'Settings', component: () => import('@/views/settings/Settings.vue') },
      { path: 'monitor', name: 'Monitor', component: () => import('@/views/Monitor.vue') }
    ]
  },
  { path: '/market/:type?', redirect: to => ({ name: 'Market', params: { type: to.params.type || '' } }) },
  { path: '/trade/:type?', redirect: to => ({ name: 'Trade', params: { type: to.params.type || '' } }) },
  { path: '/query', redirect: { name: 'Query' } },
  { path: '/strategy', redirect: { name: 'Strategy' } },
  { path: '/strategy/query', redirect: { name: 'StrategyQuery' } },
  { path: '/account', redirect: { name: 'Account' } },
  { path: '/statistics', redirect: { name: 'Statistics' } },
  { path: '/settings', redirect: { name: 'Settings' } },
  { path: '/monitor', redirect: { name: 'Monitor' } }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, _from, next) => {
  const isLoggedIn = localStorage.getItem('token')
  
  if (to.path === '/account-login') {
    isLoggedIn ? next() : next('/')
  } else if (to.path.startsWith('/trade') && to.path !== '/') {
    isLoggedIn ? next() : next('/')
  } else if (to.path !== '/' && to.path !== '/account-login' && to.path !== '/forgot-password' && to.path !== '/forgot-trade-password' && to.path !== '/register') {
    isLoggedIn ? next() : next('/')
  } else {
    next()
  }
})

export default router
