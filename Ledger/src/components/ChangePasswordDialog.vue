<!-- src/components/ChangePasswordDialog.vue -->
<template>
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      align-center
      :close-on-click-modal="false"
      :before-close="handleClose"
    >
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
        class="password-form"
      >
        <!-- 用户自己修改密码时显示旧密码 -->
        <el-form-item
          v-if="!isAdminMode"
          label="旧密码"
          prop="oldPassword"
        >
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            placeholder="请输入旧密码"
            show-password
          />
        </el-form-item>
  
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
          <el-button @click="handleClose">取消</el-button>
          <el-button
            type="primary"
            :loading="loading"
            @click="handleSubmit"
          >
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </template>
  
  <script setup>
  import { ref, reactive, computed } from 'vue'
  import { ElMessage } from 'element-plus'
  
  // 定义props
  const props = defineProps({
    visible: {
      type: Boolean,
      default: false
    },
    // 是否为管理员模式（管理员修改用户密码）
    adminMode: {
      type: Boolean,
      default: false
    },
    // 管理员模式下需要传用户ID
    userId: {
      type: Number,
      default: null
    }
  })
  
  // 定义emit事件
  const emit = defineEmits(['update:visible', 'success'])
  
  // 响应式数据
  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })
  
  const dialogTitle = computed(() => 
    props.adminMode ? '修改用户密码' : '修改密码'
  )
  
  const isAdminMode = props.adminMode
  
  // 表单引用
  const passwordFormRef = ref(null)
  const loading = ref(false)
  
  // 表单数据
  const passwordForm = reactive({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  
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
  
  // 表单验证规则
  const passwordRules = {
    oldPassword: [
      { required: !isAdminMode, message: '请输入旧密码', trigger: 'blur' }
    ],
    newPassword: [
      { required: true, validator: validatePassword, trigger: 'blur' }
    ],
    confirmPassword: [
      { required: true, validator: validateConfirmPassword, trigger: 'blur' }
    ]
  }
  
  // 方法
  const handleClose = () => {
    dialogVisible.value = false
    resetForm()
  }
  
  const resetForm = () => {
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    if (passwordFormRef.value) {
      passwordFormRef.value.clearValidate()
    }
  }
  
  const handleSubmit = async () => {
    if (!passwordFormRef.value) return
    
    try {
      const valid = await passwordFormRef.value.validate()
      if (!valid) return
  
      loading.value = true
      
      // 准备提交数据
      const submitData = {
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword
      }
      
      if (!isAdminMode) {
        submitData.oldPassword = passwordForm.oldPassword
        // 这里调用用户自己修改密码的API
        // 需要在父组件中实现并传入
        emit('submit', submitData)
      } else {
        // 管理员模式，需要用户ID
        emit('submit', props.userId, submitData)
      }
      
    } catch (error) {
      console.error('表单验证失败:', error)
    } finally {
      loading.value = false
    }
  }
  
  // 暴露方法给父组件
  defineExpose({
    resetForm
  })
  </script>
  
  <style scoped>
  .password-form {
    padding: 20px 20px 0 0;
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
  </style>