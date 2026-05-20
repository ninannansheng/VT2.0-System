<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { User, Lock, View, Hide, Refresh } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const username = ref('')
const password = ref('')
const captcha = ref('')
const showPassword = ref(false)
const rememberPassword = ref(false)
const loading = ref(false)
const captchaCode = ref('')
const errorMsg = ref({ username: '', password: '', captcha: '' })

function generateCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  captchaCode.value = code
}

onMounted(() => {
  generateCaptcha()
  const savedUser = localStorage.getItem('vt2_remember_user')
  const savedPwd = localStorage.getItem('vt2_remember_pwd')
  const expireTime = localStorage.getItem('vt2_remember_expire')
  
  if (savedUser && savedPwd && expireTime) {
    const now = Date.now()
    if (now < parseInt(expireTime)) {
      username.value = savedUser
      password.value = savedPwd
      rememberPassword.value = true
    } else {
      localStorage.removeItem('vt2_remember_user')
      localStorage.removeItem('vt2_remember_pwd')
      localStorage.removeItem('vt2_remember_expire')
    }
  }
})

const isFormValid = computed(() => {
  return username.value.trim() && password.value && captcha.value.trim()
})

function clearErrors() {
  errorMsg.value = { username: '', password: '', captcha: '' }
}

async function handleLogin() {
  clearErrors()
  
  if (!username.value.trim()) {
    errorMsg.value.username = '请输入用户名'
    return
  }
  
  if (!password.value) {
    errorMsg.value.password = '请输入密码'
    return
  }
  
  if (!captcha.value.trim()) {
    errorMsg.value.captcha = '请输入验证码'
    return
  }
  
  if (captcha.value.toLowerCase() !== captchaCode.value.toLowerCase()) {
    errorMsg.value.captcha = '验证码错误，请重新输入'
    generateCaptcha()
    captcha.value = ''
    return
  }
  
  loading.value = true
  
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  const success = userStore.login(username.value, password.value)
  
  loading.value = false
  
  if (success) {
    if (rememberPassword.value) {
      const expireTime = Date.now() + 7 * 24 * 60 * 60 * 1000
      localStorage.setItem('vt2_remember_user', username.value)
      localStorage.setItem('vt2_remember_pwd', password.value)
      localStorage.setItem('vt2_remember_expire', expireTime.toString())
    } else {
      localStorage.removeItem('vt2_remember_user')
      localStorage.removeItem('vt2_remember_pwd')
      localStorage.removeItem('vt2_remember_expire')
    }
    
    router.push('/market')
  } else {
    errorMsg.value.password = '用户名或密码错误，请重新输入'
    generateCaptcha()
    captcha.value = ''
  }
}


</script>

<template>
  <div class="login-container">
    <div class="login-bg"></div>
    <div class="login-box">
      <div class="logo-area">
        <div class="logo">
          <img src="/image/vtlogo.png" alt="VT Logo" class="logo-image" />
        </div>
        <div class="logo-text">微冠VT2.0交易系统</div>
        <div class="logo-subtitle">新一代智能量化交易平台</div>
      </div>
      
      <div class="form-area">
        <div class="form-title">系统登录</div>
        
        <div class="form-item">
          <span class="form-icon">
            <User class="icon" />
          </span>
          <input 
            v-model="username" 
            type="text" 
            placeholder="请输入系统用户名"
            class="form-input"
            :class="{ error: errorMsg.username }"
            @keyup.enter="handleLogin"
            @input="clearErrors"
          />
          <span v-if="errorMsg.username" class="error-text">{{ errorMsg.username }}</span>
        </div>
        
        <div class="form-item">
          <span class="form-icon">
            <Lock class="icon" />
          </span>
          <input 
            v-model="password" 
            :type="showPassword ? 'text' : 'password'" 
            placeholder="请输入系统密码"
            class="form-input"
            :class="{ error: errorMsg.password }"
            @keyup.enter="handleLogin"
            @input="clearErrors"
          />
          <span class="eye-icon" @click="showPassword = !showPassword">
            <View v-if="showPassword" class="icon" />
            <Hide v-else class="icon" />
          </span>
          <span v-if="errorMsg.password" class="error-text">{{ errorMsg.password }}</span>
        </div>
        
        <div class="form-item captcha-item">
          <div class="captcha-input-wrap">
            <input 
              v-model="captcha" 
              type="text" 
              placeholder="请输入验证码"
              class="form-input captcha-input"
              :class="{ error: errorMsg.captcha }"
              @keyup.enter="handleLogin"
              @input="clearErrors"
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
            <input type="checkbox" v-model="rememberPassword" />
            <span class="checkmark"></span>
            <span class="label-text">记住密码（最长7天）</span>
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
      </div>
      
      <div class="footer">
        <div class="footer-info">
          <span>版本 V2.0.0</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login-container {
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

.logo-area {
  text-align: center;
  margin-bottom: 45px;
  
  .logo {
    margin-bottom: 15px;
    
    .logo-image {
      width: 80px;
      height: 80px;
      object-fit: contain;
    }
  }
  
  .logo-text {
    font-size: 22px;
    color: #fff;
    font-weight: 600;
    margin-bottom: 8px;
    letter-spacing: 2px;
  }
  
  .logo-subtitle {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.4);
  }
}

.form-area {
  .form-title {
    font-size: 20px;
    color: #fff;
    text-align: center;
    margin-bottom: 35px;
    font-weight: 600;
  }
  
  .form-item {
    position: relative;
    margin-bottom: 22px;
    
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
        text-shadow: 0 0 10px rgba(0, 150, 200, 0.5);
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
        background: rgba(0, 150, 200, 0.1);
        
        .refresh-icon {
          color: #0099cc;
        }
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
    margin-bottom: 25px;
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
}

.footer {
  margin-top: 35px;
  padding-top: 25px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  
  .footer-info {
    display: flex;
    justify-content: center;
    
    span {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.3);
    }
  }
}
</style>
