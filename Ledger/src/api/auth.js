import request from './request'

// 用户登录
export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data: data
  })
}

// 获取当前用户信息
export function getCurrentUser() {
  return request({
    url: '/users/me',  // 使用正确的后端接口地址
    method: 'get'
  })
}