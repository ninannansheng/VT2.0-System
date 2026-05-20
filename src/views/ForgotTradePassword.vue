<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock, Refresh } from '@element-plus/icons-vue'

const router = useRouter()

const accountNo = ref('')
const captcha = ref('')
const captchaCode = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const step = ref(1)
const loading = ref(false)
const errorMsg = ref({ accountNo: '', captcha: '', password: '' })

function generateCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  captchaCode.value = code
}

generateCaptcha()

const isStep1Valid = computed(() => {
  return accountNo.value.trim()
})

const isStep2Valid = computed(() => {
  return captcha.value.trim() && captcha.value.toLowerCase() === captchaCode.value.toLowerCase()
})

const isStep3Valid = computed(() => {
  if (!newPassword.value) return false
  if (newPassword.value !== confirmPassword.value) return false
  return true
})

function clearErrors() {
  errorMsg.value = { accountNo: '', captcha: '', password: '' }
}

async function handleStep1() {
  clearErrors()
  
  if (!accountNo.value.trim()) {
    errorMsg.value.accountNo = '请输入交易账户号'
    return
  }
  
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  loading.value = false
  step.value = 2
}

async function handleStep2() {
  clearErrors()
  
  if (!captcha.value.trim()) {
    errorMsg.value.captcha = '请输入验证码'
    return
  }
  
  if (captcha.value.toLowerCase() !== captchaCode.value.toLowerCase()) {
    errorMsg.value.captcha = '验证码错误'
    generateCaptcha()
    return
  }
  
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  loading.value = false
  step.value = 3
}

async function handleStep3() {
  clearErrors()
  
  if (!newPassword.value) {
    errorMsg.value.password = '请输入新密码'
    return
  }
  
  if (newPassword.value !== confirmPassword.value) {
    errorMsg.value.password = '两次输入的密码不一致'
    return
  }
  
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 1000))
  loading.value = false
  step.value = 4
}

function handleBack() {
  if (step.value > 1) {
    step.value--
  } else {
    router.push('/account-login')
  }
}
</script>

<template>
  <div class="forgot-trade-password-container">
    <div class="login-bg"></div>
    <div class="login-box">
      <div class="header-area">
        <button class="back-btn" @click="handleBack">
          <span class="back-icon">←</span>
          返回
        </button>
        <div class="title-area">
          <div class="title">找回交易密码</div>
        </div>
        <div class="placeholder"></div>
      </div>
      
      <div class="form-area" v-if="step === 1">
        <div class="step-info">
          <span>请输入您的交易账户号</span>
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <User class="icon" />
          </span>
          <input 
            v-model="accountNo" 
            type="text" 
            placeholder="请输入交易账户号"
            class="form-input"
            :class="{ error: errorMsg.accountNo }"
          />
          <span v-if="errorMsg.accountNo" class="error-text">{{ errorMsg.accountNo }}</span>
        </div>
        
        <button 
          class="submit-btn" 
          :disabled="!isStep1Valid || loading"
          :loading="loading"
          @click="handleStep1"
        >
          下一步
        </button>
      </div>
      
      <div class="form-area" v-else-if="step === 2">
        <div class="step-info">
          <span>请输入验证码</span>
        </div>
        
        <div class="form-item captcha-item">
          <input 
            v-model="captcha" 
            type="text" 
            placeholder="请输入验证码"
            class="form-input"
            :class="{ error: errorMsg.captcha }"
          />
          <div class="captcha-code" @click="generateCaptcha">
            <span>{{ captchaCode }}</span>
            <Refresh class="refresh-icon" />
          </div>
          <span v-if="errorMsg.captcha" class="error-text">{{ errorMsg.captcha }}</span>
        </div>
        
        <button 
          class="submit-btn" 
          :disabled="!isStep2Valid || loading"
          :loading="loading"
          @click="handleStep2"
        >
          下一步
        </button>
      </div>
      
      <div class="form-area" v-else-if="step === 3">
        <div class="step-info">
          <span>请设置新交易密码</span>
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <Lock class="icon" />
          </span>
          <input 
            v-model="newPassword" 
            type="password" 
            placeholder="请输入新交易密码"
            class="form-input"
          />
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <Lock class="icon" />
          </span>
          <input 
            v-model="confirmPassword" 
            type="password" 
            placeholder="请确认新交易密码"
            class="form-input"
            :class="{ error: errorMsg.password }"
          />
          <span v-if="errorMsg.password" class="error-text">{{ errorMsg.password }}</span>
        </div>
        
        <button 
          class="submit-btn" 
          :disabled="!isStep3Valid || loading"
          :loading="loading"
          @click="handleStep3"
        >
          确认修改
        </button>
      </div>
      
      <div class="success-area" v-else-if="step === 4">
        <div class="success-icon">✓</div>
        <div class="success-title">交易密码修改成功</div>
        <div class="success-desc">您的交易密码已成功修改，请使用新密码登录</div>
        <button class="login-btn" @click="router.push('/account-login')">
          返回登录
        </button>
      </div>
      
      <div class="footer">
        <span>版本 V2.0.0</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.forgot-trade-password-container {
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
  width: 420px;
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
    }
  }
  
  .placeholder {
    width: 70px;
  }
}

.form-area {
  .step-info {
    text-align: center;
    margin-bottom: 30px;
    
    span {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.5);
    }
  }
  
  .form-item {
    position: relative;
    margin-bottom: 20px;
    
    &.captcha-item {
      display: flex;
      gap: 12px;
    }
    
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
    
    .captcha-code {
      width: 100px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      
      span {
        font-size: 18px;
        font-weight: bold;
        color: #0099cc;
        letter-spacing: 3px;
      }
      
      .refresh-icon {
        position: absolute;
        right: 8px;
        bottom: 8px;
        width: 14px;
        height: 14px;
        color: rgba(255, 255, 255, 0.3);
      }
      
      &:hover {
        border-color: #0099cc;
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
  
  .submit-btn {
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
    margin-top: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 12px 35px rgba(0, 150, 200, 0.4);
    }
    
    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}

.success-area {
  text-align: center;
  padding: 30px 0;
  
  .success-icon {
    width: 80px;
    height: 80px;
    margin: 0 auto 20px;
    border-radius: 50%;
    background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 40px;
    color: #fff;
  }
  
  .success-title {
    font-size: 22px;
    color: #fff;
    font-weight: 600;
    margin-bottom: 10px;
  }
  
  .success-desc {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin-bottom: 30px;
  }
  
  .login-btn {
    padding: 14px 50px;
    background: linear-gradient(135deg, #0099cc 0%, #006699 100%);
    border: none;
    border-radius: 12px;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 35px rgba(0, 150, 200, 0.4);
    }
  }
}

.footer {
  text-align: center;
  padding-top: 25px;
  margin-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  
  span {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.3);
  }
}
</style>
