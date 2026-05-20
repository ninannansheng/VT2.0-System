<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { Lock, View, Hide, Refresh, ArrowDown, User, Edit, List } from '@element-plus/icons-vue'

const emit = defineEmits(['close'])

const userStore = useUserStore()

const tradeAccounts = [
  { value: '001234', label: '交易账户 001234' }
]

const useDropdownMode = ref(true)
const selectedAccount = ref('001234')
const inputAccount = ref('')
const showAccountDropdown = ref(false)
const tradePassword = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMsg = ref('')

const currentAccount = computed(() => {
  return useDropdownMode.value ? selectedAccount.value : inputAccount.value.trim()
})

const isCurrentAccountLoggedIn = computed(() => {
  return !!userStore.tradeToken
})



async function handleTradeLogin() {
  errorMsg.value = ''
  
  if (!currentAccount.value) {
    errorMsg.value = '请输入或选择交易账户'
    return
  }
  
  if (!tradePassword.value.trim()) {
    errorMsg.value = '请输入交易密码'
    return
  }
  
  loading.value = true
  
  await new Promise(resolve => setTimeout(resolve, 800))
  
  const success = userStore.loginTradeAccount(currentAccount.value, tradePassword.value)
  
  loading.value = false
  
  if (success) {
    tradePassword.value = ''
    emit('close')
  } else {
    errorMsg.value = '交易账户或密码错误，请重新输入'
  }
}

function handleTradeLogout() {
  console.log('退出按钮被点击')
  console.log('当前 tradeToken:', userStore.tradeToken)
  userStore.logoutTradeAccount()
  console.log('退出后 tradeToken:', userStore.tradeToken)
  tradePassword.value = ''
  emit('close')
}

function selectAccount(account: string) {
  selectedAccount.value = account
  showAccountDropdown.value = false
}

function handleCancel() {
  emit('close')
}

function toggleMode() {
  useDropdownMode.value = !useDropdownMode.value
  if (useDropdownMode.value && !selectedAccount.value) {
    selectedAccount.value = '001234'
  }
}
</script>

<template>
  <div class="trade-login-container">
    <div class="login-box">
      <div class="login-header">
        <Lock class="login-icon" />
        <h3 class="login-title">交易账户登录</h3>
        <p class="login-subtitle">请输入或选择交易账户并输入交易密码</p>
      </div>
      
      <div class="login-form">
        <div class="form-group">
          <div class="label-row">
            <label class="form-label">交易账户</label>
            <button 
              class="mode-toggle-btn" 
              :class="{ disabled: isCurrentAccountLoggedIn }"
              :disabled="isCurrentAccountLoggedIn"
              @click="toggleMode"
              :title="useDropdownMode ? '切换为手工录入' : '切换为下拉选择'"
            >
              <Edit v-if="useDropdownMode" />
              <List v-else />
            </button>
          </div>
          
          <template v-if="useDropdownMode">
            <div class="dropdown-wrapper" @click.stop>
              <button 
                class="dropdown-btn" 
                :class="{ disabled: isCurrentAccountLoggedIn }"
                :disabled="isCurrentAccountLoggedIn"
                @click="showAccountDropdown = !showAccountDropdown"
              >
                <User class="dropdown-icon" />
                <span class="dropdown-value">{{ tradeAccounts.find(a => a.value === selectedAccount)?.label || '请选择交易账户' }}</span>
                <ArrowDown class="dropdown-arrow" :class="{ rotated: showAccountDropdown }" />
              </button>
              <div v-if="showAccountDropdown && !isCurrentAccountLoggedIn" class="dropdown-menu">
                <button 
                  v-for="account in tradeAccounts" 
                  :key="account.value"
                  class="dropdown-item"
                  :class="{ active: selectedAccount === account.value }"
                  @click="selectAccount(account.value)"
                >
                  {{ account.label }}
                </button>
              </div>
            </div>
          </template>
          
          <template v-else>
            <div class="input-wrapper">
              <User class="input-icon" />
              <input 
                v-model="inputAccount"
                type="text"
                class="form-input"
                :disabled="isCurrentAccountLoggedIn"
                placeholder="请手工输入交易账户"
                @keyup.enter="handleTradeLogin"
              />
            </div>
          </template>
        </div>
        
        <div class="form-group">
          <label class="form-label">交易密码</label>
          <div class="input-wrapper">
            <Lock class="input-icon" />
            <input 
              v-model="tradePassword"
              :type="showPassword ? 'text' : 'password'"
              class="form-input"
              :disabled="isCurrentAccountLoggedIn"
              placeholder="请输入交易密码"
              @keyup.enter="handleTradeLogin"
            />
            <button 
              class="toggle-btn" 
              :disabled="isCurrentAccountLoggedIn"
              @click="showPassword = !showPassword"
            >
              <View v-if="!showPassword" />
              <Hide v-else />
            </button>
          </div>
          <span class="error-text">{{ errorMsg }}</span>
        </div>
        
        <div class="form-actions">
          <button 
            v-if="!isCurrentAccountLoggedIn"
            class="btn btn-primary" 
            :disabled="loading"
            @click="handleTradeLogin"
          >
            <Refresh v-if="loading" class="btn-icon spinning" />
            {{ loading ? '登录中...' : '登录' }}
          </button>
          <button 
            v-else
            class="btn btn-danger" 
            @click="handleTradeLogout"
          >
            退出
          </button>
          <button 
            class="btn btn-secondary" 
            @click="handleCancel"
          >
            取消
          </button>
        </div>
      </div>
      
      <div class="login-tip">
        <p>交易账户与系统账户分离，保障您的资金安全</p>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.trade-login-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a1628 0%, #1e293b 100%);
}

.login-box {
  width: 100%;
  max-width: 420px;
  padding: 40px;
  background: rgba(13, 31, 53, 0.95);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
  
  .login-icon {
    width: 50px;
    height: 50px;
    margin: 0 auto 15px;
    padding: 12px;
    background: rgba(0, 212, 255, 0.15);
    border-radius: 50%;
    color: #00d4ff;
  }
  
  .login-title {
    font-size: 24px;
    font-weight: 600;
    color: #fff;
    margin: 0 0 8px;
  }
  
  .login-subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
  }
}

.login-form {
  .form-group {
    margin-bottom: 20px;
    
    .label-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      
      .form-label {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.7);
      }
      
      .mode-toggle-btn {
        background: rgba(0, 212, 255, 0.1);
        border: 1px solid rgba(0, 212, 255, 0.3);
        border-radius: 6px;
        color: #00d4ff;
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
        
        &:hover {
          background: rgba(0, 212, 255, 0.2);
          border-color: #00d4ff;
        }
      }
    }
    
    .form-label {
      display: block;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.7);
      margin-bottom: 8px;
    }
    
    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      
      .input-icon {
        position: absolute;
        left: 12px;
        width: 16px;
        height: 16px;
        color: rgba(255, 255, 255, 0.4);
      }
      
      .form-input {
        width: 100%;
        height: 44px;
        padding: 0 40px 0 40px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        color: #fff;
        font-size: 14px;
        outline: none;
        
        &:focus {
          border-color: #00d4ff;
        }
        
        &::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }
      }
      
      .toggle-btn {
        position: absolute;
        right: 12px;
        background: transparent;
        border: none;
        color: rgba(255, 255, 255, 0.4);
        cursor: pointer;
        
        &:hover {
          color: #00d4ff;
        }
      }
    }
    
    .error-text {
      display: block;
      font-size: 12px;
      color: #ef4444;
      margin-top: 6px;
    }
  }
  
  .form-actions {
    display: flex;
    gap: 12px;
    
    .btn {
      flex: 1;
      height: 44px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      border: none;
      
      &-secondary {
        background: rgba(255, 255, 255, 0.05);
        color: rgba(255, 255, 255, 0.7);
        border: 1px solid rgba(255, 255, 255, 0.1);
        
        &:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      }
      
      &-primary {
        background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
        color: #fff;
        
        &:hover:not(:disabled) {
          box-shadow: 0 5px 20px rgba(0, 212, 255, 0.3);
        }
        
        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .btn-icon {
          display: inline-block;
          width: 16px;
          height: 16px;
          margin-right: 8px;
          vertical-align: middle;
          
          &.spinning {
            animation: spin 1s linear infinite;
          }
        }
      }
      
      &-danger {
        background: linear-gradient(135deg, #ff4757 0%, #c0392b 100%);
        color: #fff;
        
        &:hover {
          box-shadow: 0 5px 20px rgba(255, 71, 87, 0.3);
        }
      }
    }
  }
}

.login-tip {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  text-align: center;
  
  p {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
    margin: 0;
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.dropdown-wrapper {
  position: relative;
  width: 100%;
  
  .dropdown-btn {
    width: 100%;
    height: 44px;
    padding: 0 15px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    color: #fff;
    font-size: 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    outline: none;
    transition: all 0.3s ease;
    
    &:hover, &:focus {
      border-color: #00d4ff;
    }
    
    .dropdown-icon {
      width: 16px;
      height: 16px;
      color: rgba(255, 255, 255, 0.4);
      margin-right: 10px;
    }
    
    .dropdown-value {
      flex: 1;
      text-align: left;
    }
    
    .dropdown-arrow {
      width: 16px;
      height: 16px;
      color: rgba(255, 255, 255, 0.4);
      transition: transform 0.3s ease;
      
      &.rotated {
        transform: rotate(180deg);
      }
    }
  }
  
  .dropdown-menu {
    position: absolute;
    top: calc(100% + 5px);
    left: 0;
    right: 0;
    background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    overflow: hidden;
    z-index: 100;
    
    .dropdown-item {
      width: 100%;
      padding: 12px 15px;
      background: transparent;
      border: none;
      color: rgba(255, 255, 255, 0.8);
      font-size: 14px;
      text-align: left;
      cursor: pointer;
      transition: all 0.2s ease;
      
      &:hover {
        background: rgba(0, 212, 255, 0.1);
        color: #fff;
      }
      
      &.active {
        background: rgba(0, 212, 255, 0.2);
        color: #00d4ff;
      }
    }
  }
}
</style>