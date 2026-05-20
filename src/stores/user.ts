import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface AccountInfo {
  totalAssets: number
  availableFunds: number
  margin: number
  frozenMargin: number
}

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const tradeToken = ref(localStorage.getItem('trade_token') || '')
  const username = ref('')
  const role = ref('')
  const tradeAccountNo = ref('')
  const accountInfo = ref<AccountInfo | null>({
    totalAssets: 1580000.00,
    availableFunds: 520000.00,
    margin: 542000.00,
    frozenMargin: 0.00
  })

  function login(user: string, _pwd: string) {
    const newToken = 'mock_token_' + Date.now()
    token.value = newToken
    username.value = user
    role.value = user === 'admin' ? '管理员' : '普通用户'
    localStorage.setItem('token', newToken)
    return true
  }

  function loginTradeAccount(account: string, _pwd: string) {
    const newTradeToken = 'trade_token_' + Date.now()
    tradeToken.value = newTradeToken
    tradeAccountNo.value = account
    localStorage.setItem('trade_token', newTradeToken)
    return true
  }

  function loginTrade(accountNo: string, _password: string) {
    const newTradeToken = 'trade_token_' + Date.now()
    tradeToken.value = newTradeToken
    tradeAccountNo.value = accountNo
    localStorage.setItem('trade_token', newTradeToken)
    return true
  }

  function logout() {
    token.value = ''
    tradeToken.value = ''
    username.value = ''
    role.value = ''
    tradeAccountNo.value = ''
    accountInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('trade_token')
  }

  function logoutTradeAccount() {
    tradeToken.value = ''
    tradeAccountNo.value = ''
    accountInfo.value = null
    localStorage.removeItem('trade_token')
  }

  function setAccountInfo(info: AccountInfo) {
    accountInfo.value = info
  }

  return { token, tradeToken, username, role, tradeAccountNo, accountInfo, login, loginTradeAccount, loginTrade, logout, logoutTradeAccount, setAccountInfo }
})