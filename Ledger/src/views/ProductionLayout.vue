<template>
  <div class="production-layout">
    <!-- 左侧导航栏 -->
    <el-aside class="sidebar" width="240px">
      <div class="sidebar-header">
        <div class="logo">
          <el-icon :size="32" color="#FF6B35">
            <Document />
          </el-icon>
          <span class="logo-text">台账系统</span>
        </div>
      </div>

      <el-menu
        :default-active="activeMenu"
        class="sidebar-menu"
        @select="handleMenuSelect"
        background-color="#1a1a1a"
        text-color="#b0b0b0"
        active-text-color="#FF6B35"
      >
        <el-menu-item index="/production/dashboard">
          <el-icon><House /></el-icon>
          <span>工作台</span>
        </el-menu-item>
        
        <el-sub-menu index="ledger">
          <template #title>
            <el-icon><Files /></el-icon>
            <span>台账管理</span>
          </template>
          <el-menu-item index="/production/ledger/upload">
            <el-icon><Upload /></el-icon>
            <span>上传台账</span>
          </el-menu-item>
          <el-menu-item index="/production/ledger/view">
            <el-icon><Search /></el-icon>
            <span>查看台账</span>
          </el-menu-item>
          <el-menu-item index="/production/ledger/my">
            <el-icon><User /></el-icon>
            <span>我的台账</span>
          </el-menu-item>
        </el-sub-menu>
        
        <!-- <el-menu-item index="/production/monitor">
          <el-icon><Monitor /></el-icon>
          <span>操作监控</span>
        </el-menu-item>
        
        <el-menu-item index="/production/analysis">
          <el-icon><DataAnalysis /></el-icon>
          <span>数据分析</span>
        </el-menu-item> -->
      </el-menu>
    </el-aside>

    <!-- 右侧内容区域 -->
    <div class="main-content">
      <!-- 顶部导航栏 -->
      <el-header class="main-header">
        <div class="header-content">
          <div class="breadcrumb">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item>生产控制台</el-breadcrumb-item>
              <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
            </el-breadcrumb>
            <h2 class="page-title">{{ currentTitle }}</h2>
          </div>
          
          <div class="header-actions">
            
            <!-- 用户信息下拉菜单 -->
            <el-dropdown trigger="click" @command="handleUserCommand">
              <div class="user-dropdown">
                <div class="user-info">
                  <el-avatar :size="36" :icon="UserFilled" class="user-avatar" />
                  <div class="user-details">
                    <div class="user-name">{{ userInfo.nickname || userInfo.username || '生产员' }}</div>
                    <div class="user-role">{{ userRole }}</div>
                  </div>
                  <el-icon class="dropdown-arrow">
                    <ArrowDown />
                  </el-icon>
                </div>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <!-- <el-dropdown-item command="profile">
                    <el-icon><User /></el-icon>
                    个人中心
                  </el-dropdown-item> -->
                  <el-dropdown-item command="changePassword">
                    <el-icon><Key /></el-icon>
                    修改密码
                  </el-dropdown-item>
                  <el-dropdown-item divided command="logout">
                    <el-icon><SwitchButton /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-header>

      <!-- 主内容区域 -->
      <el-main class="main-body">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </div>

    <!-- 登出确认对话框 -->
    <el-dialog
      v-model="logoutDialogVisible"
      title="确认退出"
      width="400px"
      align-center
    >
      <span>确定要退出登录吗？</span>
      <template #footer>
        <el-button @click="logoutDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmLogout">确定</el-button>
      </template>
    </el-dialog>

    <!-- 修改密码对话框 -->
    <ChangePasswordDialog
      v-model:visible="changePasswordDialogVisible"
      @submit="handleChangePassword"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { ElMessage, ElMessageBox } from 'element-plus'
import { changePassword } from '@/api/user'
import ChangePasswordDialog from '@/components/ChangePasswordDialog.vue'
import {
  Document,
  House,
  Files,
  Upload,
  Search,
  Monitor,
  DataAnalysis,
  Bell,
  UserFilled,
  SwitchButton,
  ArrowDown,
  User,
  Key
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const logoutDialogVisible = ref(false)
const changePasswordDialogVisible = ref(false)
const notificationCount = ref(3)

// 计算当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 计算当前页面标题
const currentTitle = computed(() => {
  const matched = route.matched.find(item => item.meta.title)
  return matched ? matched.meta.title : '生产控制台'
})

// 用户信息
const userInfo = computed(() => authStore.user)

// 用户角色显示
const userRole = computed(() => {
  return '生产用户'
})

// 菜单选择处理
const handleMenuSelect = (index) => {
  router.push(index)
}

// 用户操作命令处理
const handleUserCommand = (command) => {
  switch (command) {
    case 'profile':
      ElMessage.info('个人中心功能开发中...')
      break
    case 'changePassword':
      changePasswordDialogVisible.value = true
      break
    case 'logout':
      logoutDialogVisible.value = true
      break
  }
}

// 修改密码处理
const handleChangePassword = async (data) => {
  try {
    // 显示确认对话框
    await ElMessageBox.confirm(
      '确定要修改密码吗？修改后需要重新登录。',
      '确认修改密码',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        beforeClose: async (action, instance, done) => {
          if (action === 'confirm') {
            instance.confirmButtonLoading = true
            instance.confirmButtonText = '修改中...'
            
            try {
              const response = await changePassword(data)
              if (response.code === 200) {
                ElMessage.success('密码修改成功，请重新登录')
                changePasswordDialogVisible.value = false
                
                // 密码修改成功后强制重新登录
                setTimeout(async () => {
                  await authStore.userLogout()
                  router.push('/login')
                }, 1000)
              }
            } catch (error) {
              ElMessage.error(error.message || '密码修改失败')
            } finally {
              instance.confirmButtonLoading = false
              instance.confirmButtonText = '确定'
              done()
            }
          } else {
            done()
          }
        }
      }
    )
  } catch (error) {
    // 用户取消了操作
    if (error !== 'cancel') {
      console.error('修改密码失败:', error)
    }
  }
}

// 确认退出登录
const confirmLogout = async () => {
  try {
    await authStore.userLogout()
    ElMessage.success('退出登录成功')
    router.push('/login')
  } catch (error) {
    ElMessage.error('退出登录失败')
  } finally {
    logoutDialogVisible.value = false
  }
}

// 页面加载时检查登录状态
onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/login')
  }
})
</script>

<style scoped>
.production-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f7fa;
}

/* 侧边栏样式 */
.sidebar {
  background: #1a1a1a;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #333;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: white;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
}

.sidebar-menu :deep(.el-menu-item) {
  height: 50px;
  line-height: 50px;
  margin: 4px 0;
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background-color: #333 !important;
  border-right: 3px solid #FF6B35;
}

.sidebar-menu :deep(.el-sub-menu__title) {
  height: 50px;
  line-height: 50px;
  margin: 4px 0;
}

.sidebar-menu :deep(.el-sub-menu .el-menu-item) {
  padding-left: 56px !important;
}

/* 主内容区域 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-header {
  background: white;
  border-bottom: 1px solid #e4e7ed;
  padding: 0 24px;
  height: auto;
  min-height: 80px;
  display: flex;
  align-items: center;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.breadcrumb {
  flex: 1;
}

.breadcrumb :deep(.el-breadcrumb) {
  margin-bottom: 8px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

/* 通知图标 */
.notification-badge {
  cursor: pointer;
}

.notification-icon {
  color: #666;
  transition: color 0.3s;
  cursor: pointer;
}

.notification-icon:hover {
  color: #FF6B35;
}

/* 用户信息下拉菜单 */
.user-dropdown {
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  border-radius: 8px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f5f5;
}

.user-avatar {
  background: linear-gradient(135deg, #4ECDC4 0%, #45B7D1 100%);
}

.user-details {
  display: flex;
  flex-direction: column;
  text-align: right;
}

.user-name {
  font-weight: 600;
  font-size: 14px;
  color: #333;
  line-height: 1.2;
}

.user-role {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.dropdown-arrow {
  color: #999;
  font-size: 12px;
  transition: transform 0.3s;
}

.el-dropdown :deep(.el-dropdown__popper) .el-dropdown-menu__item {
  min-width: 120px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
}

.el-dropdown :deep(.el-dropdown__popper) .el-dropdown-menu__item .el-icon {
  font-size: 16px;
}

.main-body {
  flex: 1;
  padding: 20px;
  overflow: auto;
}

/* 页面切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 60px;
  }
  
  .sidebar-header .logo-text,
  .sidebar-menu span,
  .user-details {
    display: none;
  }
  
  .logo {
    justify-content: center;
  }
  
  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .user-info {
    padding: 8px;
  }
  
  .user-name, .user-role {
    display: block;
  }
}
</style>