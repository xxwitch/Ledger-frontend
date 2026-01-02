import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/store/auth'

// 懒加载组件
const Login = () => import('@/views/Login.vue')
const AdminLayout = () => import('@/views/AdminLayout.vue')
const ProductionLayout = () => import('@/views/ProductionLayout.vue')
const NotFound = () => import('@/views/404.vue')

// 管理员子页面
const UserManagement = () => import('@/views/admin/UserManagement.vue')
const TemplateManagement = () => import('@/views/admin/TemplateManagement.vue')
const AdminUploadLedger = () => import('@/views/admin/LedgerManagement/UploadLedger.vue')
const AdminViewLedger = () => import('@/views/admin/LedgerManagement/ViewLedger.vue')
const AdminMyLedger = () => import('@/views/admin/LedgerManagement/MyLedger.vue') // 新增
const RequiredFieldManagement = () => import('@/views/admin/LedgerManagement/RequiredFieldManagement.vue')
const AdminOperationMonitor = () => import('@/views/admin/OperationMonitor.vue')
const AdminDataAnalysis = () => import('@/views/admin/DataAnalysis.vue')

// 生产用户子页面
const DashboardHome = () => import('@/views/production/DashboardHome.vue')
const ProductionUploadLedger = () => import('@/views/production/LedgerManagement/UploadLedger.vue')
const ProductionViewLedger = () => import('@/views/production/LedgerManagement/ViewLedger.vue')
const ProductionMyLedger = () => import('@/views/production/LedgerManagement/MyLedger.vue') // 新增
const ProductionOperationMonitor = () => import('@/views/production/OperationMonitor.vue')
const ProductionDataAnalysis = () => import('@/views/production/DataAnalysis.vue')

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresGuest: true }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: AdminLayout,
    meta: { requiresAuth: true, role: 'ADMIN' },
    redirect: '/admin/users',
    children: [
      {
        path: 'users',
        name: 'UserManagement',
        component: UserManagement,
        meta: { title: '用户管理' }
      },
      {
        path: 'template',
        name: 'TemplateManagement',
        component: TemplateManagement,
        meta: { title: '单位模板管理' }
      },
      {
        path: 'ledger/upload',
        name: 'AdminUploadLedger',
        component: AdminUploadLedger,
        meta: { title: '上传台账' }
      },
      {
        path: 'ledger/view',
        name: 'AdminViewLedger',
        component: AdminViewLedger,
        meta: { title: '查看台账' }
      },
      {
        path: 'ledger/my',
        name: 'AdminMyLedger',
        component: AdminMyLedger,
        meta: { title: '我的台账' }
      },
      {
        path: 'ledger/required-fields',
        name: 'RequiredFieldManagement',
        component: RequiredFieldManagement,
        meta: { title: '必填项管理' }
      },
      {
        path: 'monitor',
        name: 'AdminOperationMonitor',
        component: AdminOperationMonitor,
        meta: { title: '操作监控' }
      },
      {
        path: 'analysis',
        name: 'AdminDataAnalysis',
        component: AdminDataAnalysis,
        meta: { title: '数据分析' }
      }
    ]
  },
  {
    path: '/production',
    name: 'Production',
    component: ProductionLayout,
    meta: { requiresAuth: true, role: 'PRODUCTION' },
    redirect: '/production/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'DashboardHome',
        component: DashboardHome,
        meta: { title: '工作台' }
      },
      {
        path: 'ledger/upload',
        name: 'ProductionUploadLedger',
        component: ProductionUploadLedger,
        meta: { title: '上传台账' }
      },
      {
        path: 'ledger/view',
        name: 'ProductionViewLedger',
        component: ProductionViewLedger,
        meta: { title: '查看台账' }
      },
      {
        path: 'ledger/my',
        name: 'ProductionMyLedger',
        component: ProductionMyLedger,
        meta: { title: '我的台账' }
      },
      {
        path: 'monitor',
        name: 'ProductionOperationMonitor',
        component: ProductionOperationMonitor,
        meta: { title: '操作监控' }
      },
      {
        path: 'analysis',
        name: 'ProductionDataAnalysis',
        component: ProductionDataAnalysis,
        meta: { title: '数据分析' }
      }
    ]
  },
  {
    path: '/404',
    name: 'NotFound',
    component: NotFound
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // 如果路由需要认证
  if (to.meta.requiresAuth) {
    // 先检查本地是否有 token
    const token = localStorage.getItem('access_token')
    
    if (!token) {
      // 没有 token，直接跳转到登录页
      next('/login')
      return
    }
    
    // 有 token，检查 store 中是否已认证
    if (!authStore.isAuthenticated) {
      try {
        // 设置 token 到 store
        authStore.token = token
        
        // 尝试恢复用户状态
        await authStore.fetchCurrentUser()
        next()
      } catch (error) {
        console.error('恢复登录状态失败:', error)
        // 恢复失败，清除 token 并跳转到登录页
        authStore.clearAuth()
        next('/login')
      }
    } else {
      // 已认证，检查角色权限
      if (to.meta.role && !authStore.hasPermission(to.meta.role)) {
        // 根据用户角色重定向到对应的首页
        if (authStore.user.userType === 'ADMIN') {
          next('/admin')
        } else if (authStore.user.userType === 'PRODUCTION') {
          next('/production')
        } else {
          next('/login')
        }
        return
      }
      
      next()
    }
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    // 如果已登录，阻止访问登录页
    if (authStore.user.userType === 'ADMIN') {
      next('/admin')
    } else if (authStore.user.userType === 'PRODUCTION') {
      next('/production')
    }
    return
  } else {
    // 不需要认证的路由
    next()
  }
})

export default router