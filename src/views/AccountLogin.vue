<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { Lock, View, Hide } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const accountNo = ref('')
const tradePassword = ref('')
const fundPassword = ref('')
const showTradePassword = ref(false)
const showFundPassword = ref(false)
const bindAccount = ref(true)
const loading = ref(false)
const requireFundPassword = ref(false)
const errorMsg = ref({ accountNo: '', tradePassword: '', fundPassword: '' })

const isFormValid = computed(() => {
  if (!accountNo.value.trim()) return false
  if (!tradePassword.value) return false
  if (requireFundPassword.value && !fundPassword.value) return false
  return true
})

function clearErrors() {
  errorMsg.value = { accountNo: '', tradePassword: '', fundPassword: '' }
}

async function handleLogin() {
  clearErrors()
  
  if (!accountNo.value.trim()) {
    errorMsg.value.accountNo = '请输入交易账户号'
    return
  }
  
  if (!tradePassword.value) {
    errorMsg.value.tradePassword = '请输入交易密码'
    return
  }
  
  if (requireFundPassword.value && !fundPassword.value) {
    errorMsg.value.fundPassword = '请输入资金密码'
    return
  }
  
  loading.value = true
  
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  const success = userStore.loginTradeAccount(accountNo.value, tradePassword.value)
  
  loading.value = false
  
  if (success) {
    if (bindAccount.value) {
      localStorage.setItem('vt2_bound_account', accountNo.value)
    }
    router.push('/market')
  } else {
    errorMsg.value.accountNo = '交易账户不存在或密码错误，请重新输入'
  }
}

function handleForgotTradePwd() {
  router.push('/forgot-trade-password')
}

function handleBack() {
  router.push('/')
}
</script>

<template>
  <div class="account-login-container">
    <div class="login-bg"></div>
    <div class="login-box">
      <div class="header-area">
        <button class="back-btn" @click="handleBack">
          <span class="back-icon">←</span>
          返回
        </button>
        <div class="title-area">
          <div class="title">交易账户登录</div>
          <div class="subtitle">请输入您的交易账户信息</div>
        </div>
        <div class="placeholder"></div>
      </div>
      
      <div class="form-area">
        <div class="form-item">
          <span class="form-icon">
            <Lock class="icon" />
          </span>
          <input 
            v-model="accountNo" 
            type="text" 
            placeholder="请输入交易账户号"
            class="form-input"
            :class="{ error: errorMsg.accountNo }"
            @keyup.enter="handleLogin"
            @input="clearErrors"
          />
          <span v-if="errorMsg.accountNo" class="error-text">{{ errorMsg.accountNo }}</span>
          dsds
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <Lock class="icon" />
          </span>
          <input 
            v-model="tradePassword" 
            :type="showTradePassword ? 'text' : 'password'" 
            placeholder="请输入交易密码"
            class="form-input"
            :class="{ error: errorMsg.tradePassword }"
            @keyup.enter="handleLogin"
            @input="clearErrors"
          />
          <span class="eye-icon" @click="showTradePassword = !showTradePassword">
            <View v-if="showTradePassword" class="icon" />
            <Hide v-else class="icon" />
          </span>
          <span v-if="errorMsg.tradePassword" class="error-text">{{ errorMsg.tradePassword }}</span>
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <Lock class="icon" />
          </span>
          <input 
            v-model="fundPassword" 
            :type="showFundPassword ? 'text' : 'password'" 
            placeholder="请输入资金密码（可选）"
            class="form-input"
            :class="{ error: errorMsg.fundPassword }"
            @keyup.enter="handleLogin"
            @input="clearErrors"
          />
          <span class="eye-icon" @click="showFundPassword = !showFundPassword">
            <View v-if="showFundPassword" class="icon" />
            <Hide v-else class="icon" />
          </span>
          <span v-if="errorMsg.fundPassword" class="error-text">{{ errorMsg.fundPassword }}</span>
        </div>
        
        <div class="form-options">
          <label class="checkbox-label">
            <input type="checkbox" v-model="bindAccount" />
            <span class="checkmark"></span>
            <span class="label-text">绑定系统账号</span>
            <span class="label-hint">（绑定后下次登录自动关联该账户）</span>
          </label>
        </div>
        
        <button 
          class="login-btn" 
          :disabled="!isFormValid || loading"
          :loading="loading"
          @click="handleLogin"
        >
          登 录
        </button>
        
        <div class="form-links">
          <span class="link" @click="handleForgotTradePwd">忘记交易密码</span>
        </div>
      </div>
      
      <div class="security-tip">
        <span class="tip-icon">⚠</span>
        <span class="tip-text">请妥善保管您的账户密码，切勿泄露</span>
      </div>
      
      <div class="footer">
        <span>版本 V2.0.0</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.account-login-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #0a1628 0%, #1a2640 50%, #0a1628 100%);
}

.login-bg {
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(0, 100, 150, 0.15) 0%, transparent 50%);
  animation: pulse 10s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.1); opacity: 0.8; }
}

.login-box {
  position: relative;
  z-index: 10;
  width: 450px;
  padding: 45px;
  background: rgba(10, 22, 40, 0.95);
  border: 1px solid rgba(0, 150, 200, 0.3);
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 150, 200, 0.15);
  backdrop-filter: blur(10px);
}

.header-area {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40px;
  
  .back-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    color: rgba(255, 255, 255, 0.7);
    font-size: 13px;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      background: rgba(0, 150, 200, 0.1);
      border-color: #0099cc;
      color: #0099cc;
    }
    
    .back-icon {
      font-size: 16px;
      font-weight: bold;
    }
  }
  
  .title-area {
    text-align: center;
    
    .title {
      font-size: 22px;
      color: #fff;
      font-weight: 600;
      margin-bottom: 5px;
    }
    
    .subtitle {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.4);
    }
  }
  
  .placeholder {
    width: 70px;
  }
}

.form-area {
  .form-item {
    position: relative;
    margin-bottom: 22px;
    
    .form-icon {
      position: absolute;
      left: 15px;
      top: 50%;
      transform: translateY(-50%);
      color: rgba(255, 255, 255, 0.4);
      
      .icon {
        width: 18px;
        height: 18px;
      }
    }
    
    .form-input {
      width: 100%;
      height: 48px;
      padding: 0 45px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      color: #fff;
      font-size: 14px;
      outline: none;
      transition: all 0.3s ease;
      
      &::placeholder {
        color: rgba(255, 255, 255, 0.3);
      }
      
      &:focus {
        border-color: #0099cc;
        box-shadow: 0 0 20px rgba(0, 150, 200, 0.2);
      }
      
      &.error {
        border-color: #ef4444;
        box-shadow: 0 0 15px rgba(239, 68, 68, 0.2);
      }
    }
    
    .eye-icon {
      position: absolute;
      right: 15px;
      top: 50%;
      transform: translateY(-50%);
      color: rgba(255, 255, 255, 0.4);
      cursor: pointer;
      transition: color 0.3s ease;
      
      &:hover {
        color: #0099cc;
      }
      
      .icon {
        width: 18px;
        height: 18px;
      }
    }
    
    .error-text {
      display: block;
      margin-top: 8px;
      font-size: 12px;
      color: #ef4444;
      padding-left: 10px;
    }
  }
  
  .form-options {
    margin-bottom: 25px;
    
    .checkbox-label {
      display: flex;
      align-items: center;
      cursor: pointer;
      
      input {
        display: none;
      }
      
      .checkmark {
        width: 18px;
        height: 18px;
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 4px;
        margin-right: 10px;
        position: relative;
        transition: all 0.3s ease;
        
        &::after {
          content: '';
          position: absolute;
          left: 6px;
          top: 2px;
          width: 5px;
          height: 10px;
          border: solid #0099cc;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
          opacity: 0;
          transition: opacity 0.3s ease;
        }
      }
      
      input:checked + .checkmark {
        background: rgba(0, 150, 200, 0.2);
        border-color: #0099cc;
        
        &::after {
          opacity: 1;
        }
      }
      
      .label-text {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.6);
      }
      
      .label-hint {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.3);
        margin-left: 8px;
      }
    }
  }
  
  .login-btn {
    width: 100%;
    height: 48px;
    background: linear-gradient(135deg, #0099cc 0%, #006699 100%);
    border: none;
    border-radius: 12px;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 12px 35px rgba(0, 150, 200, 0.4);
    }
    
    &:active:not(:disabled) {
      transform: translateY(0);
    }
    
    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
  
  .form-links {
    text-align: center;
    
    .link {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.5);
      cursor: pointer;
      transition: color 0.3s ease;
      
      &:hover {
        color: #0099cc;
      }
    }
  }
}

.security-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 15px 20px;
  background: rgba(255, 193, 7, 0.1);
  border: 1px solid rgba(255, 193, 7, 0.2);
  border-radius: 10px;
  margin-bottom: 25px;
  
  .tip-icon {
    font-size: 16px;
    color: #ffc107;
  }
  
  .tip-text {
    font-size: 12px;
    color: rgba(255, 193, 7, 0.8);
  }
}

.footer {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  
  span {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.3);
  }
}
</style>
