<template>
  <div class="user-management">
    <!-- 搜索和操作栏 -->
    <el-card shadow="never" class="search-card">
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="用户名称" class="search-input">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入用户名或昵称"
            clearable
            @clear="handleSearch"
            @keyup.enter="handleSearch"
            style="width: 240px"
          />
        </el-form-item>
        
        <el-form-item label="用户类型" class="search-select">
          <el-select 
            v-model="searchForm.userType" 
            placeholder="请选择用户类型" 
            clearable 
            @change="handleSearch" 
            style="width: 160px"
          >
            <el-option label="管理员" value="ADMIN" />
            <el-option label="生产用户" value="PRODUCTION" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="状态" class="search-select">
          <el-select 
            v-model="searchForm.status" 
            placeholder="请选择状态" 
            clearable 
            @change="handleSearch" 
            style="width: 140px"
          >
            <el-option label="正常" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        
        <div class="search-actions">
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </div>
      </el-form>
    </el-card>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button type="primary" @click="handleAddUser">
        <el-icon><Plus /></el-icon>
        新增用户
      </el-button>
      <el-button 
        :disabled="!selectedRows.length" 
        @click="handleBatchResetPassword" 
        type="warning"
      >
        <el-icon><Key /></el-icon>
        批量重置密码
      </el-button>
      <el-button 
        :disabled="!selectedRows.length" 
        @click="batchUpdateStatus(1)" 
        type="success"
      >
        <el-icon><Check /></el-icon>
        批量启用
      </el-button>
      <el-button 
        :disabled="!selectedRows.length" 
        @click="batchUpdateStatus(0)" 
        type="warning"
      >
        <el-icon><Close /></el-icon>
        批量禁用
      </el-button>
      <el-button 
        :disabled="!selectedRows.length" 
        @click="handleBatchDelete" 
        type="danger"
      >
        <el-icon><Delete /></el-icon>
        批量删除
      </el-button>
    </div>

    <!-- 用户表格 -->
    <el-card shadow="never" class="table-card">
      <div class="table-container" ref="tableContainer">
        <el-table
          v-loading="loading"
          :data="userList"
          @selection-change="handleSelectionChange"
          style="width: 100%"
          stripe
          border
          :resizable="true"
          @header-dragend="handleHeaderDragEnd"
          :cell-style="{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}"
          height="calc(100vh - 300px)"
        >
          <el-table-column type="selection" width="55" fixed="left" />
          
          <el-table-column 
            prop="username" 
            label="用户名" 
            width="120"
            :show-overflow-tooltip="true"
            fixed="left"
          />
          
          <el-table-column 
            prop="nickname" 
            label="用户昵称" 
            width="120"
            :show-overflow-tooltip="true"
            fixed="left"
          />
          
          <el-table-column 
            prop="userType" 
            label="用户类型" 
            width="100"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row }">
              <el-tag :type="row.userType === 'ADMIN' ? 'danger' : 'primary'" size="small">
                {{ row.userType === 'ADMIN' ? '管理员' : '生产用户' }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column 
            prop="email" 
            label="邮箱" 
            width="180"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row }">
              {{ row.email || '--' }}
            </template>
          </el-table-column>
          
          <el-table-column 
            prop="phone" 
            label="手机号" 
            width="130"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row }">
              {{ row.phone || '--' }}
            </template>
          </el-table-column>
          
          <el-table-column 
            prop="status" 
            label="状态" 
            width="80"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? '正常' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column 
            prop="createTime" 
            label="创建时间" 
            width="170"
            :show-overflow-tooltip="true"
          />
          
          <el-table-column 
            prop="lastLoginTime" 
            label="最后登录" 
            width="170"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row }">
              {{ row.lastLoginTime ? formatDateTime(row.lastLoginTime) : '从未登录' }}
            </template>
          </el-table-column>
          
          <el-table-column 
            prop="lastLoginIp" 
            label="登录IP" 
            width="130"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row }">
              {{ row.lastLoginIp || '--' }}
            </template>
          </el-table-column>
          
          <el-table-column 
            label="操作" 
            fixed="right" 
            width="350"
            :show-overflow-tooltip="false"
          >
            <template #default="{ row }">
              <div class="action-buttons">
                <el-button type="primary" link size="small" @click="editUser(row)">
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
                <el-button type="success" link size="small" @click="handleChangePassword(row)">
                  <el-icon><Key /></el-icon>
                  修改密码
                </el-button>
                <el-button type="warning" link size="small" @click="resetPasswordAction(row.id)">
                  <el-icon><Refresh /></el-icon>
                  重置密码
                </el-button>
                <el-button 
                  :type="row.status === 1 ? 'warning' : 'success'" 
                  link 
                  size="small" 
                  @click="toggleStatus(row)"
                >
                  <el-icon>
                    <Close v-if="row.status === 1" />
                    <Check v-else />
                  </el-icon>
                  {{ row.status === 1 ? '禁用' : '启用' }}
                </el-button>
                <el-button type="danger" link size="small" @click="deleteUserAction(row.id)">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :pager-count="5"
          :background="true"
        />
      </div>
    </el-card>

    <!-- 添加/编辑用户对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      align-center
      @closed="resetForm"
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userRules"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username" v-if="dialogTitle === '新增用户'">
          <el-input 
            v-model="userForm.username" 
            placeholder="请输入用户名（3-20位字母数字）"
            :disabled="dialogTitle === '编辑用户'"
          />
        </el-form-item>
        
        <el-form-item label="用户昵称" prop="nickname">
          <el-input v-model="userForm.nickname" placeholder="请输入用户昵称" />
        </el-form-item>
        
        <el-form-item label="用户类型" prop="userType">
          <el-select v-model="userForm.userType" placeholder="请选择用户类型">
            <el-option label="管理员" value="ADMIN" />
            <el-option label="生产用户" value="PRODUCTION" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="userForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="userForm.status"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>

    <!-- 修改密码对话框 -->
    <el-dialog
      v-model="changePasswordDialogVisible"
      title="修改用户密码"
      width="500px"
      align-center
      :close-on-click-modal="false"
      @closed="resetPasswordForm"
    >
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
        class="password-form"
      >
        <div class="current-user-info" v-if="selectedUser">
          <el-icon size="16" color="#409EFF"><User /></el-icon>
          <span>当前用户：</span>
          <strong>{{ selectedUser.username }}</strong>
          <el-tag size="small" :type="selectedUser.userType === 'ADMIN' ? 'danger' : 'primary'">
            {{ selectedUser.userType === 'ADMIN' ? '管理员' : '生产用户' }}
          </el-tag>
        </div>
        
        <el-divider />

        <el-form-item
          label="新密码"
          prop="newPassword"
        >
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
          <div class="password-tips">
            密码必须包含大小写字母、数字和特殊字符(@$!%*?&)，长度6-20位
          </div>
        </el-form-item>

        <el-form-item
          label="确认密码"
          prop="confirmPassword"
        >
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="changePasswordDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="changingPassword"
            @click="submitChangePassword"
          >
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  searchUsers, 
  resetPassword as resetPasswordApi,
  updateUserStatus, 
  deleteUser as deleteUserApi,
  addUser, 
  updateUser,
  batchResetPassword as batchResetPasswordApi,
  adminChangePassword
} from '@/api/user'
import {
  Search,
  Refresh,
  Plus,
  Key,
  Check,
  Close,
  Delete,
  Edit,
  User
} from '@element-plus/icons-vue'

// 搜索表单
const searchForm = reactive({
  keyword: '',
  userType: '',
  status: ''
})

// 用户表单
const userForm = reactive({
  id: '',
  username: '',
  nickname: '',
  userType: '',
  email: '',
  phone: '',
  status: 1
})

// 修改密码表单
const passwordForm = reactive({
  newPassword: '',
  confirmPassword: ''
})

// 表单验证规则
const userRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入用户昵称', trigger: 'blur' },
    { max: 50, message: '长度不能超过50个字符', trigger: 'blur' }
  ],
  userType: [
    { required: true, message: '请选择用户类型', trigger: 'change' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

// 密码验证规则
const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6 || value.length > 20) {
    callback(new Error('密码长度必须在6-20位之间'))
  } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,20}$/.test(value)) {
    callback(new Error('密码必须包含大小写字母、数字和特殊字符'))
  } else {
    callback()
  }
}

const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请再次输入密码'))
  } else if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  newPassword: [
    { required: true, validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 表格数据
const userList = ref([])
const loading = ref(false)
const selectedRows = ref([])
const selectedUser = ref(null)
const tableContainer = ref(null)
const submitting = ref(false)
const changingPassword = ref(false)

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const changePasswordDialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const userFormRef = ref()
const passwordFormRef = ref()

// 格式化日期时间
const formatDateTime = (datetime) => {
  if (!datetime) return ''
  const date = new Date(datetime)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
}

// 获取用户列表
const fetchUsers = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.current,
      size: pagination.size
    }
    
    if (searchForm.keyword) {
      params.keyword = searchForm.keyword.trim()
    }
    
    if (searchForm.userType) {
      params.userType = searchForm.userType
    }
    
    if (searchForm.status === 0 || searchForm.status === 1) {
      params.status = searchForm.status
    }
    
    console.log('搜索参数:', params)
    
    const response = await searchUsers(params)
    
    if (response.data) {
      userList.value = response.data.content || []
      pagination.total = response.data.totalElements || 0
    } else {
      userList.value = []
      pagination.total = 0
    }
    
  } catch (error) {
    console.error('获取用户列表失败:', error)
    ElMessage.error(error.response?.data?.message || error.message || '获取用户列表失败')
    userList.value = []
    pagination.total = 0
  } finally {
    loading.value = false
    nextTick(() => {
      initTableScroll()
    })
  }
}

// 初始化表格滚动
const initTableScroll = () => {
  if (tableContainer.value) {
    const container = tableContainer.value
    const table = container.querySelector('.el-table')
    if (table) {
      const tableWidth = table.scrollWidth
      container.style.minWidth = `${tableWidth}px`
    }
  }
}

// 处理表头拖拽
const handleHeaderDragEnd = () => {
  nextTick(() => {
    initTableScroll()
  })
}

// 搜索处理
const handleSearch = () => {
  pagination.current = 1
  fetchUsers()
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.userType = ''
  searchForm.status = ''
  pagination.current = 1
  fetchUsers()
}

// 分页处理
const handleSizeChange = (size) => {
  pagination.size = size
  pagination.current = 1
  fetchUsers()
}

const handleCurrentChange = (page) => {
  pagination.current = page
  fetchUsers()
}

// 表格选择处理
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// 新增用户
const handleAddUser = () => {
  dialogTitle.value = '新增用户'
  Object.keys(userForm).forEach(key => {
    if (key === 'status') {
      userForm[key] = 1
    } else if (key === 'id') {
      userForm[key] = ''
    } else {
      userForm[key] = ''
    }
  })
  dialogVisible.value = true
}

// 编辑用户
const editUser = (row) => {
  dialogTitle.value = '编辑用户'
  Object.keys(userForm).forEach(key => {
    userForm[key] = row[key]
  })
  dialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
  if (!userFormRef.value) return
  
  try {
    await userFormRef.value.validate()
    submitting.value = true
    
    const submitData = {
      ...userForm,
      email: userForm.email || null,
      phone: userForm.phone || null
    }
    
    if (dialogTitle.value === '新增用户') {
      await addUser(submitData)
      ElMessage.success('用户添加成功')
    } else {
      await updateUser(submitData)
      ElMessage.success('用户信息更新成功')
    }
    
    dialogVisible.value = false
    fetchUsers()
  } catch (error) {
    console.error('保存用户失败:', error)
    ElMessage.error(error.response?.data?.message || error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

// 重置表单
const resetForm = () => {
  if (userFormRef.value) {
    userFormRef.value.resetFields()
  }
}

// 重置密码表单
const resetPasswordForm = () => {
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  selectedUser.value = null
  if (passwordFormRef.value) {
    passwordFormRef.value.clearValidate()
  }
}

// 修改密码
const handleChangePassword = (row) => {
  selectedUser.value = row
  changePasswordDialogVisible.value = true
}

// 提交修改密码
const submitChangePassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    changingPassword.value = true
    
    const submitData = {
      newPassword: passwordForm.newPassword,
      confirmPassword: passwordForm.confirmPassword
    }
    
    await adminChangePassword(selectedUser.value.id, submitData)
    
    ElMessage.success('密码修改成功')
    changePasswordDialogVisible.value = false
    resetPasswordForm()
  } catch (error) {
    console.error('修改密码失败:', error)
    ElMessage.error(error.response?.data?.message || error.message || '密码修改失败')
  } finally {
    changingPassword.value = false
  }
}

// 单独重置密码（重置为默认密码）
const resetPasswordAction = async (userId) => {
  try {
    await ElMessageBox.confirm('确定要重置该用户的密码吗？重置后密码为默认密码。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await resetPasswordApi(userId)
    ElMessage.success({
      message: response.message,
      duration: 5000,
      showClose: true
    })
    console.log('新密码：', response.data)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('重置密码失败:', error)
      ElMessage.error(error.message || '操作失败')
    }
  }
}

// 切换用户状态
const toggleStatus = async (row) => {
  try {
    const newStatus = row.status === 1 ? 0 : 1
    const action = newStatus === 1 ? '启用' : '禁用'
    
    await ElMessageBox.confirm(`确定要${action}该用户吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await updateUserStatus(row.id, newStatus)
    ElMessage.success(`用户${action}成功`)
    fetchUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

// 删除用户
const deleteUserAction = async (userId) => {
  try {
    await ElMessageBox.confirm('确定要删除该用户吗？删除后数据将无法恢复。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteUserApi(userId)
    ElMessage.success('用户删除成功')
    fetchUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

// 批量重置密码
const handleBatchResetPassword = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要操作的用户')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要重置选中的 ${selectedRows.value.length} 个用户的密码吗？`,
      '批量重置密码',
      {
        confirmButtonText: '确定重置',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--warning'
      }
    )
    
    const userIds = selectedRows.value.map(user => user.id)
    console.log('批量重置密码，用户ID数组:', userIds)
    console.log('发送的JSON数据:', JSON.stringify(userIds))
    
    const response = await batchResetPasswordApi(userIds)
    
    ElMessage.success({
      message: response.message,
      duration: 6000,
      showClose: true
    })
    
    console.log('批量重置密码成功，新密码:', response.data)
    
    selectedRows.value = []
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量重置密码失败：', error)
      ElMessage.error({
        message: error.message || '批量重置密码失败',
        duration: 5000,
        showClose: true
      })
    }
  }
}

// 批量更新状态
const batchUpdateStatus = async (status) => {
  if (!selectedRows.value.length) return
  
  const action = status === 1 ? '启用' : '禁用'
  try {
    await ElMessageBox.confirm(`确定要${action}选中的${selectedRows.value.length}个用户吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const promises = selectedRows.value.map(user => updateUserStatus(user.id, status))
    await Promise.all(promises)
    ElMessage.success(`批量${action}成功`)
    selectedRows.value = []
    fetchUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

// 批量删除
const handleBatchDelete = async () => {
  if (!selectedRows.value.length) return
  
  try {
    await ElMessageBox.confirm(`确定要删除选中的${selectedRows.value.length}个用户吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const promises = selectedRows.value.map(user => deleteUserApi(user.id))
    await Promise.all(promises)
    ElMessage.success('批量删除成功')
    selectedRows.value = []
    fetchUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

// 初始化
onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.user-management {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  padding: 16px;
  background-color: #f0f2f5;
}

.search-card {
  background: white;
  border-radius: 12px;
  padding: 16px 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.search-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.search-form :deep(.el-form-item) {
  margin-bottom: 0;
}

.search-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #333;
  padding-right: 10px;
  font-size: 14px;
}

.search-input {
  width: 260px;
}

.search-input :deep(.el-input) {
  width: 100%;
}

.search-input :deep(.el-input__inner) {
  height: 36px;
  border-radius: 6px;
}

.search-select {
  width: 170px;
}

.search-select :deep(.el-select) {
  width: 100%;
}

.search-select :deep(.el-select__wrapper) {
  height: 36px;
  border-radius: 6px;
}

.search-actions {
  margin-left: auto;
  display: flex;
  gap: 12px;
}

.search-actions .el-button {
  min-width: 80px;
  height: 36px;
  border-radius: 6px;
}

.search-actions .el-button span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.action-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  padding: 0 4px;
}

.table-card {
  flex: 1;
  background: white;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.table-container {
  flex: 1;
  overflow: auto;
  min-width: 1100px;
}

.table-container :deep(.el-table) {
  min-width: 100%;
}

.table-container :deep(.el-table__body-wrapper) {
  overflow-x: auto;
}

.table-container :deep(.el-table th),
.table-container :deep(.el-table td) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table-container :deep(.el-table th) {
  background-color: #f5f7fa;
  font-weight: 600;
  color: #333;
  position: sticky;
  top: 0;
  z-index: 2;
}

/* 操作按钮样式 */
.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
  min-width: 290px;
  justify-content: flex-start;
}

.action-buttons .el-button {
  flex-shrink: 0;
  min-width: 0;
  padding: 0 4px;
}

.action-buttons .el-button span {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  font-size: 12px;
}

.action-buttons .el-button + .el-button {
  margin-left: 0;
}

.pagination {
  margin-top: 20px;
  padding: 16px 0 0;
  border-top: 1px solid var(--el-border-color-light);
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;
}

.pagination :deep(.el-pagination) {
  padding: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.pagination :deep(.el-pagination__total) {
  font-size: 14px;
  color: #606266;
  margin-right: 16px;
}

.pagination :deep(.el-pagination__sizes) {
  margin: 0 24px 0 0;
  position: relative;
}

.pagination :deep(.el-pagination__sizes)::after {
  content: '';
  position: absolute;
  right: -12px;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 16px;
  background-color: #e4e7ed;
}

.pagination :deep(.el-select) {
  width: 120px;
}

.pagination :deep(.el-select .el-input) {
  height: 32px;
}

.pagination :deep(.el-select .el-input__inner) {
  height: 32px;
  line-height: 32px;
  border-radius: 4px;
}

.pagination :deep(.el-pagination__jump) {
  margin-left: 24px;
  display: flex;
  align-items: center;
}

/* 密码修改对话框样式 */
.password-form {
  padding: 20px 20px 0 0;
}

.current-user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-radius: 6px;
  margin-bottom: 16px;
  font-size: 14px;
}

.current-user-info .el-icon {
  flex-shrink: 0;
}

.current-user-info strong {
  color: #409EFF;
}

.current-user-info .el-tag {
  margin-left: 8px;
}

.password-tips {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
  line-height: 1.4;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .search-form {
    gap: 12px;
  }
  
  .search-input {
    width: 180px;
  }
  
  .search-select {
    width: 130px;
  }
}

@media (max-width: 1200px) {
  .search-form {
    flex-wrap: wrap;
  }
  
  .search-input {
    width: 200px;
  }
  
  .search-actions {
    margin-left: 0;
    width: 100%;
    justify-content: flex-end;
  }
}

@media (max-width: 992px) {
  .search-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input,
  .search-select {
    width: 100%;
  }
  
  .search-actions {
    justify-content: flex-start;
    width: 100%;
  }
  
  .table-container {
    min-width: 900px;
  }
}

@media (max-width: 768px) {
  .search-card {
    padding: 12px 16px;
  }
  
  .search-form {
    gap: 10px;
  }
  
  .action-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .action-bar .el-button {
    width: 100%;
  }
  
  .action-buttons {
    flex-wrap: wrap;
    gap: 4px;
    min-width: 200px;
  }
  
  .action-buttons .el-button {
    font-size: 11px;
    padding: 0 2px;
    flex: 0 0 calc(25% - 4px);
  }
  
  .table-container {
    min-width: 800px;
  }
}

/* 滚动条样式 */
.table-container::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.table-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 对话框样式 */
:deep(.el-dialog) {
  border-radius: 8px;
}

:deep(.el-dialog__header) {
  margin: 0;
  padding: 20px 20px 10px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-dialog__footer) {
  padding: 10px 20px 20px;
}

/* 分隔线样式 */
:deep(.el-divider) {
  margin: 16px 0;
}

:deep(.el-divider__text) {
  background-color: white;
  padding: 0 10px;
  font-size: 12px;
  color: #909399;
}
</style>