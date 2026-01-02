<template>
    <div class="login-container">
      <!-- 背景装饰元素 -->
      <div class="background-elements">
        <div class="circle circle-1"></div>
        <div class="circle circle-2"></div>
        <div class="circle circle-3"></div>
      </div>
  
      <!-- 登录卡片 -->
      <el-card class="login-card" shadow="hover">
        <!-- 左侧品牌区域 -->
        <div class="brand-section">
          <div class="logo">
            <div class="logo-icon">
              <el-icon :size="48" color="#FF6B35">
                <Document />
              </el-icon>
            </div>
            <div class="logo-text">
              <span class="logo-text-main">台账共享管理平台</span>
              <span class="logo-text-sub">LedgerShare Pro</span>
            </div>
          </div>
          
          <div class="brand-content">
            <h1 class="slogan">实时协作 · 数据共享 · 智能管理</h1>
            
            <el-divider border-style="dashed" />
            
            <div class="features">
              <div class="feature-item" v-for="feature in features" :key="feature.id">
                <el-icon :size="20" color="#FF8B5C" class="feature-icon">
                  <Check />
                </el-icon>
                <span>{{ feature.text }}</span>
              </div>
            </div>
          </div>
          
          <div class="company-info">
            <p>© 2025 川中物资公司台账共享系统 | 内部使用版本 2.0</p>
          </div>
        </div>
  
        <!-- 右侧登录表单 -->
        <div class="form-section">
          <div class="form-header">
            <h2>账户登录</h2>
            <p>请输入您的账号密码以访问台账系统</p>
          </div>
  
          <el-form 
            ref="loginFormRef" 
            :model="loginForm" 
            :rules="loginRules"
            class="login-form"
            @submit.prevent="handleLogin"
          >
            <!-- 账号输入 -->
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                size="large"
                prefix-icon="User"
                clearable
                @keyup.enter="handleLogin"
              />
            </el-form-item>
  
            <!-- 密码输入 -->
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入密码"
                size="large"
                prefix-icon="Lock"
                clearable
                show-password
                @keyup.enter="handleLogin"
              />
            </el-form-item>
  
            <!-- 记住我选项 -->
            <div class="form-options">
              <el-form-item prop="remember" class="remember-me">
                <el-checkbox v-model="loginForm.remember">
                  记住我
                </el-checkbox>
              </el-form-item>
            </div>
  
            <!-- 登录按钮 -->
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                @click="handleLogin"
                :loading="isLoading"
                class="login-button"
              >
                {{ isLoading ? '登录中...' : '登录系统' }}
              </el-button>
            </el-form-item>
          </el-form>
  
          <!-- 版本信息 -->
          <div class="version-info">
            <el-space :size="20">
              <el-link 
                type="info" 
                :underline="false"
                @click="showSystemInfo"
              >
                系统信息
              </el-link>
              <el-divider direction="vertical" />
              <span class="version-text">版本 v2.0.0 | 开发环境</span>
            </el-space>
          </div>
        </div>
      </el-card>
  
      <!-- 系统信息弹窗 -->
      <el-dialog
        v-model="systemInfoVisible"
        title="系统信息"
        width="400px"
        center
      >
        <el-descriptions :column="1" border>
          <el-descriptions-item label="系统名称">
            台账共享管理系统
          </el-descriptions-item>
          <el-descriptions-item label="当前版本">
            v2.0.0 (开发中)
          </el-descriptions-item>
          <el-descriptions-item label="开发">
            吴铭宇
          </el-descriptions-item>
          <el-descriptions-item label="服务状态">
            <el-tag type="success" size="small">运行正常</el-tag>
          </el-descriptions-item>
        </el-descriptions>
        <template #footer>
          <el-button @click="systemInfoVisible = false">关闭</el-button>
        </template>
      </el-dialog>
    </div>
  </template>
  
  <script>
  import { ref, reactive, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import { useAuthStore } from '../store/auth'

  // Element Plus 图标
  import {
    Document,
    Check
  } from '@element-plus/icons-vue'

  export default {
    name: 'Login',
    components: {
      Document,
      Check
    },
    setup() {
      // 路由实例
      const router = useRouter()
      const authStore = useAuthStore()

      // 表单引用
      const loginFormRef = ref(null)

      // 表单数据
      const loginForm = reactive({
        username: '',
        password: '',
        remember: false
      })

      // 表单验证规则
      const loginRules = {
        username: [
          { required: true, message: '请输入账号', trigger: 'blur' },
          { min: 3, message: '账号长度至少3个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度至少6个字符', trigger: 'blur' }
        ]
      }

      // 状态控制
      const showPassword = ref(false)
      const isLoading = ref(false)
      const systemInfoVisible = ref(false)

      // 功能特性列表
      const features = [
        { id: 1, text: '多用户实时协同编辑' },
        { id: 2, text: '数据变更实时同步' },
        { id: 3, text: '权限分级安全管理' },
        { id: 5, text: '智能数据统计分析' }
      ]

      // 页面加载时检查记住的账号
      onMounted(() => {
        const savedUsername = localStorage.getItem('saved_username')
        if (savedUsername) {
          loginForm.username = savedUsername
          loginForm.remember = true
        }
      })

      // 处理登录
      const handleLogin = async () => {
        if (!loginFormRef.value) return
        
        try {
          // 验证表单
          await loginFormRef.value.validate()
          
          isLoading.value = true
          
          // 调用真正的登录接口
          const result = await authStore.userLogin({
            username: loginForm.username,
            password: loginForm.password
          })
          
          if (result.success) {
            // 如果勾选了记住我，保存用户名
            if (loginForm.remember) {
              localStorage.setItem('saved_username', loginForm.username)
            } else {
              localStorage.removeItem('saved_username')
            }
            
            // 显示成功消息
            ElMessage.success({
              message: '登录成功，正在跳转...',
              duration: 1500
            })
            
            // 根据用户类型跳转到不同的页面
            setTimeout(() => {
              if (result.userType === 'ADMIN') {
                router.push('/admin')
              } else if (result.userType === 'PRODUCTION') {
                router.push('/production')
              } else {
                // 未知用户类型
                ElMessage.error('未知的用户类型')
              }
            }, 1500)
          }
        } catch (error) {
          // 使用 ElMessage 在页面顶部显示错误提示
          const errorMessage = error.message || '登录失败，请检查账号密码'
          ElMessage.error({
            message: errorMessage,
            duration: 3000, // 3秒后自动消失
            showClose: true // 显示关闭按钮
          })
          
          // 为了调试，可以在控制台打印错误
          console.error('登录失败:', error)
        } finally {
          isLoading.value = false
        }
      }

      // 显示系统信息
      const showSystemInfo = () => {
        systemInfoVisible.value = true
      }

      return {
        loginFormRef,
        loginForm,
        loginRules,
        showPassword,
        isLoading,
        systemInfoVisible,
        features,
        handleLogin,
        showSystemInfo
      }
    }
  }
  </script>
  
  <style scoped>
  .login-container {
    min-height: 100vh;
    background: linear-gradient(135deg, #f9f9f9 0%, #ffffff 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    position: relative;
    overflow: hidden;
  }
  
  /* 背景装饰元素 */
  .background-elements {
    position: absolute;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  
  .circle {
    position: absolute;
    border-radius: 50%;
    filter: blur(60px);
    opacity: 0.1;
  }
  
  .circle-1 {
    width: 400px;
    height: 400px;
    background: #FF6B35;
    top: -200px;
    right: -100px;
  }
  
  .circle-2 {
    width: 300px;
    height: 300px;
    background: #FF8B5C;
    bottom: -150px;
    left: -100px;
  }
  
  .circle-3 {
    width: 200px;
    height: 200px;
    background: #C44536;
    top: 50%;
    left: 10%;
  }
  
  /* 登录卡片 */
  .login-card {
    display: flex;
    max-width: 1200px;
    width: 100%;
    border-radius: 24px !important;
    border: none;
    overflow: hidden;
    position: relative;
    z-index: 1;
    min-height: 700px;
  }
  
  .login-card :deep(.el-card__body) {
    display: flex;
    padding: 0;
    width: 100%;
    height: 100%;
  }
  
  /* 左侧品牌区域 */
  .brand-section {
    flex: 1;
    background: linear-gradient(135deg, #FF6B35 0%, #FF8B5C 100%);
    padding: 60px 40px;
    color: white;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  
  .logo {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 40px;
  }
  
  .logo-icon {
    width: 60px;
    height: 60px;
    background: white;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8px 20px rgba(255, 107, 53, 0.3);
  }
  
  .logo-text {
    display: flex;
    flex-direction: column;
  }
  
  .logo-text-main {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 1px;
  }
  
  .logo-text-sub {
    font-size: 14px;
    opacity: 0.9;
    margin-top: 2px;
  }
  
  .brand-content {
    flex: 1;
  }
  
  .slogan {
    font-size: 32px;
    font-weight: 600;
    line-height: 1.3;
    margin-bottom: 30px;
    max-width: 400px;
  }
  
  .brand-section :deep(.el-divider) {
    border-color: rgba(255, 255, 255, 0.3);
    margin: 25px 0;
  }
  
  .features {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  
  .feature-item {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 16px;
  }
  
  .feature-icon {
    flex-shrink: 0;
  }
  
  .company-info {
    font-size: 14px;
    opacity: 0.8;
    padding-top: 20px;
    border-top: 1px solid rgba(255, 255, 255, 0.2);
  }
  
  /* 右侧表单区域 */
  .form-section {
    flex: 1;
    padding: 60px 50px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  
  .form-header {
    text-align: center;
    margin-bottom: 40px;
  }
  
  .form-header h2 {
    font-size: 32px;
    color: #333;
    margin-bottom: 10px;
    font-weight: 600;
  }
  
  .form-header p {
    color: #666;
    font-size: 16px;
  }
  
  /* 表单样式 */
  .login-form {
    max-width: 400px;
    margin: 0 auto;
    width: 100%;
  }
  
  .login-form :deep(.el-form-item) {
    margin-bottom: 24px;
  }
  
  .login-form :deep(.el-input) {
    --el-input-border-color: #e0e0e0;
    --el-input-hover-border-color: #FF6B35;
    --el-input-focus-border-color: #FF6B35;
  }
  
  .login-form :deep(.el-input .el-input__wrapper) {
    border-radius: 12px;
    padding: 4px 15px;
    box-shadow: 0 0 0 1px #e0e0e0 inset;
  }
  
  .login-form :deep(.el-input .el-input__wrapper:hover) {
    box-shadow: 0 0 0 1px #FF6B35 inset;
  }
  
  .login-form :deep(.el-input .el-input__wrapper.is-focus) {
    box-shadow: 0 0 0 1px #FF6B35 inset;
  }
  
  /* 表单选项 */
  .form-options {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 10px;
  }
  
  .remember-me {
    margin-bottom: 0;
  }
  
  .login-form :deep(.el-checkbox) {
    --el-checkbox-checked-text-color: #FF6B35;
    --el-checkbox-checked-bg-color: #FF6B35;
    --el-checkbox-checked-input-border-color: #FF6B35;
  }
  
  /* 登录按钮 */
  .login-button {
    width: 100%;
    height: 52px;
    font-size: 16px;
    font-weight: 600;
    border-radius: 12px !important;
    background: linear-gradient(135deg, #FF6B35 0%, #FF8B5C 100%);
    border: none;
    transition: all 0.3s ease;
    margin-top: 10px;
  }
  
  .login-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(255, 107, 53, 0.3);
  }
  
  .login-button:active {
    transform: translateY(0);
  }
  
  /* 版本信息 */
  .version-info {
    text-align: center;
    margin-top: 40px;
    padding-top: 20px;
    border-top: 1px solid #eee;
  }
  
  .version-text {
    color: #999;
    font-size: 13px;
  }
  
  /* 响应式设计 */
  @media (max-width: 1024px) {
    .login-card {
      flex-direction: column;
      max-width: 500px;
      min-height: auto;
    }
    
    .brand-section {
      padding: 40px 30px;
      border-radius: 24px 24px 0 0;
    }
    
    .slogan {
      font-size: 24px;
    }
    
    .form-section {
      padding: 40px 30px;
    }
    
    .version-info {
      margin-top: 30px;
    }
  }
  
  @media (max-width: 480px) {
    .login-container {
      padding: 10px;
    }
    
    .brand-section {
      padding: 30px 20px;
    }
    
    .form-section {
      padding: 30px 20px;
    }
    
    .slogan {
      font-size: 20px;
    }
    
    .form-header h2 {
      font-size: 24px;
    }
    
    .login-button {
      height: 48px;
    }
    
    .version-info {
      margin-top: 20px;
    }
  }
  </style>