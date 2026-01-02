import { defineStore } from 'pinia'
import { login, getCurrentUser } from '@/api/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('access_token') || '',
    user: JSON.parse(localStorage.getItem('user_info') || '{}'),
    isAuthenticated: !!localStorage.getItem('access_token')
  }),

  actions: {
    // 用户登录
    async userLogin(loginForm) {
      try {
        const response = await login(loginForm)
        
        if (response.code === 200) {
          const { token, userId, username, nickname, userType } = response.data
          
          // 保存token和用户信息
          this.token = token
          this.user = { userId, username, nickname, userType }
          this.isAuthenticated = true
          
          // 存储到localStorage
          localStorage.setItem('access_token', token)
          localStorage.setItem('user_info', JSON.stringify(this.user))
          
          return { success: true, userType }
        }
      } catch (error) {
        throw error
      }
    },

    // 获取当前用户
    async fetchCurrentUser() {
      try {
        // 先从本地存储恢复基本信息
        const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}')
        
        if (userInfo && userInfo.username) {
          this.user = userInfo
          this.isAuthenticated = true
          console.log('从本地存储恢复用户:', userInfo.username)
          return userInfo
        }
        
        // 如果没有本地信息，再尝试从服务器获取
        const response = await getCurrentUser()
        if (response.code === 200) {
          this.user = response.data
          localStorage.setItem('user_info', JSON.stringify(response.data))
          return response.data
        } else {
          throw new Error(response.message || '获取用户信息失败')
        }
      } catch (error) {
        console.error('获取用户信息失败，但继续使用本地存储:', error)
        // 如果API调用失败，尝试使用本地存储的信息
        const localUser = JSON.parse(localStorage.getItem('user_info') || '{}')
        if (localUser.username) {
          this.user = localUser
          this.isAuthenticated = true
          return localUser
        }
        throw error
      }
    },

    // 用户退出
    async userLogout() {
      // JWT 无状态认证，只需清除本地存储
      this.clearAuth()
      
      // 为了保持接口一致性，返回成功响应
      return {
        code: 200,
        message: '登出成功',
        data: null
      }
    },

    // 清除认证信息
    clearAuth() {
      // 清除 store 状态
      this.token = ''
      this.user = {}
      this.isAuthenticated = false
      
      // 清除本地存储
      localStorage.removeItem('access_token')
      localStorage.removeItem('user_info')
      
      // 可选：清除其他相关存储
      localStorage.removeItem('token_expire_time')
      
      // 清除 sessionStorage（如果有）
      sessionStorage.clear()
      
      // 清除所有 cookie（如果需要）
      this.clearCookies()
    },

    // 清除所有认证相关的 cookies
    clearCookies() {
      const cookies = document.cookie.split(';')
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i]
        const eqPos = cookie.indexOf('=')
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim()
        
        // 清除所有可能包含认证信息的 cookie
        if (name.includes('token') || name.includes('auth') || name.includes('session')) {
          document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'
        }
      }
    },

    // 检查是否有权限
    hasPermission(requiredType) {
      if (!this.isAuthenticated) return false
      return this.user.userType === requiredType
    },

    // 检查 token 是否过期（如果需要）
    checkTokenExpired() {
      // 如果有 token 过期时间，可以在这里检查
      const expireTime = localStorage.getItem('token_expire_time')
      if (expireTime && Date.now() > parseInt(expireTime)) {
        this.clearAuth()
        return true
      }
      return false
    },

    // 刷新用户信息
    async refreshUserInfo() {
      if (!this.isAuthenticated) {
        return
      }
      
      try {
        await this.fetchCurrentUser()
      } catch (error) {
        console.warn('刷新用户信息失败:', error)
        // 如果刷新失败，可能需要重新登录
        this.clearAuth()
      }
    }
  }
})