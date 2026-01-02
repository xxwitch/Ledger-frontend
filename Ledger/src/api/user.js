import request from './request'

// 搜索用户（支持分页和过滤）- 使用优化后的search接口
export function searchUsers(params) {
  // 处理参数：空字符串转为undefined，避免后端收到空字符串
  const processedParams = {}
  
  Object.keys(params).forEach(key => {
    if (params[key] !== '' && params[key] !== null && params[key] !== undefined) {
      processedParams[key] = params[key]
    }
  })
  
  return request({
    url: '/users/search',
    method: 'get',
    params: processedParams
  })
}

// 获取用户列表（旧接口，保留兼容性）
export function getUsers(params) {
  return request({
    url: '/users',
    method: 'get',
    params: {
      page: params.page || 1,
      size: params.size || params.pageSize || 10,
      username: params.username || '',
      userType: params.userType || '',
      status: params.status || ''
    }
  })
}

// 搜索用户列表（不分页）
export function searchUsersList(params) {
  // 处理参数：空字符串转为undefined
  const processedParams = {}
  
  Object.keys(params).forEach(key => {
    if (params[key] !== '' && params[key] !== null && params[key] !== undefined) {
      processedParams[key] = params[key]
    }
  })
  
  return request({
    url: '/users/search/list',
    method: 'get',
    params: processedParams
  })
}

// 重置用户密码
export function resetPassword(userId) {
  return request({
    url: `/users/${userId}/reset-password`,
    method: 'put'
  })
}

// 修改用户状态
export function updateUserStatus(userId, status) {
  return request({
    url: `/users/${userId}/status`,
    method: 'put',
    params: { status }
  })
}

// 删除用户
export function deleteUser(userId) {
  return request({
    url: `/users/${userId}`,
    method: 'delete'
  })
}

// 添加用户
export function addUser(userData) {
  return request({
    url: '/users',
    method: 'post',
    data: userData
  })
}

// 编辑用户
export function updateUser(userData) {
  return request({
    url: `/users/${userData.id}`,
    method: 'put',
    data: userData
  })
}

// 批量重置密码
export function batchResetPassword(userIds) {
  return request({
    url: '/users/batch-reset-password',
    method: 'post',
    data: userIds,
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

// 用户修改密码
export function changePassword(data) {
  return request({
    url: '/users/me/password',
    method: 'put',
    data
  })
}

// 管理员修改用户密码
export function adminChangePassword(userId, data) {
  return request({
    url: `/users/${userId}/password`,
    method: 'put',
    data
  })
}