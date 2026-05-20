<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock, Phone, MessageBox, Refresh } from '@element-plus/icons-vue'

const router = useRouter()

const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const phone = ref('')
const email = ref('')
const captcha = ref('')
const captchaCode = ref('')
const agreeTerms = ref(false)
const loading = ref(false)
const errorMsg = ref({ 
  username: '', 
  password: '', 
  confirmPassword: '', 
  phone: '', 
  email: '', 
  captcha: '',
  terms: ''
})

function generateCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  captchaCode.value = code
}

generateCaptcha()

const isFormValid = computed(() => {
  if (!username.value.trim()) return false
  if (!password.value) return false
  if (password.value !== confirmPassword.value) return false
  if (!phone.value.trim()) return false
  if (!email.value.trim()) return false
  if (!captcha.value.trim()) return false
  if (!agreeTerms.value) return false
  return true
})

function clearErrors() {
  errorMsg.value = { 
    username: '', 
    password: '', 
    confirmPassword: '', 
    phone: '', 
    email: '', 
    captcha: '',
    terms: ''
  }
}

async function handleRegister() {
  clearErrors()
  
  if (!username.value.trim()) {
    errorMsg.value.username = '请输入用户名'
    return
  }
  
  if (!password.value) {
    errorMsg.value.password = '请输入密码'
    return
  }
  
  if (password.value !== confirmPassword.value) {
    errorMsg.value.confirmPassword = '两次输入的密码不一致'
    return
  }
  
  if (!phone.value.trim()) {
    errorMsg.value.phone = '请输入手机号'
    return
  }
  
  if (!email.value.trim()) {
    errorMsg.value.email = '请输入邮箱'
    return
  }
  
  if (!captcha.value.trim()) {
    errorMsg.value.captcha = '请输入验证码'
    return
  }
  
  if (captcha.value.toLowerCase() !== captchaCode.value.toLowerCase()) {
    errorMsg.value.captcha = '验证码错误'
    generateCaptcha()
    return
  }
  
  if (!agreeTerms.value) {
    errorMsg.value.terms = '请阅读并同意用户协议和隐私政策'
    return
  }
  
  loading.value = true
  
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  loading.value = false
  
  router.push('/register-success')
}

function handleBack() {
  router.push('/')
}
</script>

<template>
  <div class="register-container">
    <div class="login-bg"></div>
    <div class="login-box">
      <div class="header-area">
        <button class="back-btn" @click="handleBack">
          <span class="back-icon">←</span>
          返回
        </button>
        <div class="title-area">
          <div class="title">用户注册</div>
        </div>
        <div class="placeholder"></div>
      </div>
      
      <div class="form-area">
        <div class="form-item">
          <span class="form-icon">
            <User class="icon" />
          </span>
          <input 
            v-model="username" 
            type="text" 
            placeholder="请输入用户名"
            class="form-input"
            :class="{ error: errorMsg.username }"
          />
          <span v-if="errorMsg.username" class="error-text">{{ errorMsg.username }}</span>
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <Lock class="icon" />
          </span>
          <input 
            v-model="password" 
            type="password" 
            placeholder="请输入密码"
            class="form-input"
            :class="{ error: errorMsg.password }"
          />
          <span v-if="errorMsg.password" class="error-text">{{ errorMsg.password }}</span>
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <Lock class="icon" />
          </span>
          <input 
            v-model="confirmPassword" 
            type="password" 
            placeholder="请确认密码"
            class="form-input"
            :class="{ error: errorMsg.confirmPassword }"
          />
          <span v-if="errorMsg.confirmPassword" class="error-text">{{ errorMsg.confirmPassword }}</span>
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <Phone class="icon" />
          </span>
          <input 
            v-model="phone" 
            type="tel" 
            placeholder="请输入手机号"
            class="form-input"
            :class="{ error: errorMsg.phone }"
          />
          <span v-if="errorMsg.phone" class="error-text">{{ errorMsg.phone }}</span>
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <MessageBox class="icon" />
          </span>
          <input 
            v-model="email" 
            type="email" 
            placeholder="请输入邮箱"
            class="form-input"
            :class="{ error: errorMsg.email }"
          />
          <span v-if="errorMsg.email" class="error-text">{{ errorMsg.email }}</span>
        </div>
        
        <div class="form-item captcha-item">
          <div class="captcha-input-wrap">
            <input 
              v-model="captcha" 
              type="text" 
              placeholder="请输入验证码"
              class="form-input"
              :class="{ error: errorMsg.captcha }"
            />
          </div>
          <div class="captcha-code" @click="generateCaptcha">
            <span>{{ captchaCode }}</span>
            <Refresh class="refresh-icon" />
          </div>
          <span v-if="errorMsg.captcha" class="error-text">{{ errorMsg.captcha }}</span>
        </div>
        
        <div class="form-options">
          <label class="checkbox-label">
            <input type="checkbox" v-model="agreeTerms" />
            <span class="checkmark"></span>
            <span class="label-text">我已阅读并同意</span>
            <a href="#" class="link-text">用户协议</a>
            <span class="label-text">和</span>
            <a href="#" class="link-text">隐私政策</a>
          </label>
          <span v-if="errorMsg.terms" class="error-text terms-error">{{ errorMsg.terms }}</span>
        </div>
        
        <button 
          class="register-btn" 
          :disabled="!isFormValid || loading"
          :loading="loading"
          @click="handleRegister"
        >
          注 册
        </button>
        
        <div class="form-links">
          <span class="link" @click="handleBack">已有账号？立即登录</span>
        </div>
      </div>
      
      <div class="footer">
        <span>版本 V2.0.0</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.register-container {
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
    }
  }
  
  .placeholder {
    width: 70px;
  }
}

.form-area {
  .form-item {
    position: relative;
    margin-bottom: 20px;
    
    &.captcha-item {
      display: flex;
      gap: 12px;
      
      .captcha-input-wrap {
        flex: 1;
      }
      
      .captcha-input {
        width: 100%;
      }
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
      
      &.terms-error {
        padding-left: 0;
      }
    }
  }
  
  .form-options {
    margin-bottom: 25px;
    
    .checkbox-label {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      cursor: pointer;
      gap: 5px;
      
      input {
        display: none;
      }
      
      .checkmark {
        width: 18px;
        height: 18px;
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 4px;
        margin-right: 8px;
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
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
      }
      
      .link-text {
        font-size: 12px;
        color: #0099cc;
        text-decoration: none;
        
        &:hover {
          text-decoration: underline;
        }
      }
    }
  }
  
  .register-btn {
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
