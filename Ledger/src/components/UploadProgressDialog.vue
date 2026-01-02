<template>
  <el-dialog
    v-model="dialogVisible"
    :title="getDialogTitle()"
    width="600px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="!isProcessing"
  >
    <div class="upload-progress">
      <!-- 覆盖更新提示 -->
      <div v-if="progressData.oldDataCount > 0" class="coverage-notice">
        <el-alert
          :title="`检测到 ${progressData.oldDataCount} 条旧数据，将执行覆盖更新`"
          type="warning"
          :closable="false"
          show-icon
        />
      </div>
      
      <!-- 进度条 -->
      <el-progress
        :percentage="progressData.percentage || 0"
        :status="getProgressStatus()"
        :stroke-width="8"
        :show-text="true"
        :format="formatProgressText"
        style="margin: 20px 0;"
      />
      
      <!-- 统计信息 -->
      <el-descriptions :column="2" border>
        <el-descriptions-item label="总行数">
          {{ progressData.totalRows || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="成功行数">
          <span style="color: #67c23a">{{ progressData.successRows || 0 }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="失败行数">
          <span style="color: #f56c6c">{{ progressData.failedRows || 0 }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusType(progressData.status)">
            {{ getStatusText(progressData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理模式">
          {{ getProcessModeText(progressData.processMode) }}
        </el-descriptions-item>
        <el-descriptions-item label="覆盖更新">
          <el-tag :type="progressData.isCoverageUpdate ? 'warning' : 'info'">
            {{ progressData.isCoverageUpdate ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      
      <!-- 当前处理信息 -->
      <div v-if="progressData.currentProcessing" class="current-processing">
        <el-alert
          :title="progressData.currentProcessing"
          type="info"
          :closable="false"
          style="margin-top: 20px;"
        />
      </div>
      
      <!-- 错误信息 -->
      <div v-if="progressData.errorMessage" class="error-message">
        <el-alert
          :title="progressData.errorMessage"
          type="error"
          :closable="false"
          style="margin-top: 20px;"
        />
      </div>
      
      <!-- 完成信息 -->
      <div v-if="progressData.status === 'SUCCESS' && progressData.message" class="success-message">
        <el-alert
          :title="progressData.message"
          type="success"
          :closable="false"
          show-icon
          style="margin-top: 20px;"
        />
      </div>
    </div>
    
    <template #footer>
      <el-button @click="handleClose" :disabled="isProcessing">
        关闭
      </el-button>
      <!-- <el-button 
        type="primary" 
        v-if="progressData.status === 'SUCCESS'" 
        @click="handleViewDetails"
      >
        查看详情
      </el-button> -->
      <el-button 
        type="warning" 
        v-if="progressData.status === 'PARTIAL_SUCCESS'" 
        @click="handleViewDetails"
      >
        查看失败记录
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { ref, watch, onUnmounted, computed } from 'vue'
import { getUploadProgress, getUploadDetail } from '@/api/ledger'

export default {
  name: 'UploadProgressDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    uploadId: {
      type: Number,
      default: null
    },
    uploadData: {
      type: Object,
      default: () => ({})
    }
  },
  emits: ['update:modelValue', 'complete', 'view-details', 'cancel'],
  setup(props, { emit }) {
    const dialogVisible = ref(false)
    const progressData = ref({
      totalRows: 0,
      successRows: 0,
      failedRows: 0,
      percentage: 0,
      status: 'PROCESSING',
      currentProcessing: '',
      errorMessage: '',
      message: '',
      oldDataCount: 0,
      isCoverageUpdate: false,
      processMode: 'REPLACE'
    })
    
    let timer = null
    
    // 计算属性
    const isProcessing = computed(() => {
      return progressData.value.status === 'PROCESSING'
    })
    
    // 监听外部传入的可见性
    watch(() => props.modelValue, (val) => {
      dialogVisible.value = val
      if (val && props.uploadId) {
        startPolling()
      } else {
        stopPolling()
      }
    })
    
    // 监听对话框可见性变化
    watch(dialogVisible, (val) => {
      emit('update:modelValue', val)
      if (!val) {
        stopPolling()
      }
    })
    
    // 获取对话框标题
    const getDialogTitle = () => {
      if (progressData.value.isCoverageUpdate) {
        return '上传进度（覆盖更新）'
      }
      return '上传进度'
    }
    
    // 进度条文本格式化
    const formatProgressText = (percentage) => {
      if (progressData.value.status === 'PROCESSING') {
        return `处理中 ${percentage}%`
      }
      if (progressData.value.status === 'SUCCESS') {
        return `完成 ${percentage}%`
      }
      if (progressData.value.status === 'PARTIAL_SUCCESS') {
        return `部分完成 ${percentage}%`
      }
      if (progressData.value.status === 'FAILED') {
        return `失败 ${percentage}%`
      }
      return `${percentage}%`
    }
    
    // 轮询获取进度
    const startPolling = () => {
      if (timer) {
        clearInterval(timer)
      }
      
      // 初始化数据
      progressData.value = {
        ...progressData.value,
        ...props.uploadData,
        status: 'PROCESSING',
        percentage: 0
      }
      
      // 立即获取一次
      fetchProgress()
      
      // 设置轮询，每2秒获取一次
      timer = setInterval(fetchProgress, 2000)
    }
    
    const stopPolling = () => {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }
    
    const fetchProgress = async () => {
      if (!props.uploadId) return
      
      try {
        const res = await getUploadProgress(props.uploadId)
        if (res && res.code === 200) {
          const data = res.data || {}
          
          // 更新进度数据
          progressData.value = {
            ...progressData.value,
            ...data
          }
          
          // 如果处理完成，停止轮询并通知父组件
          if (data.status && data.status !== 'PROCESSING') {
            stopPolling()
            
            // 获取完整的上传详情
            if (data.status === 'SUCCESS' || data.status === 'PARTIAL_SUCCESS') {
              try {
                const detailRes = await getUploadDetail(props.uploadId)
                if (detailRes.code === 200 && detailRes.data) {
                  progressData.value.message = detailRes.data.message
                  progressData.value.oldDataCount = detailRes.data.oldDataCount || 0
                  progressData.value.isCoverageUpdate = detailRes.data.isCoverageUpdate || false
                }
              } catch (error) {
                console.error('获取上传详情失败:', error)
              }
            }
            
            setTimeout(() => {
              emit('complete', {
                status: data.status,
                uploadId: props.uploadId,
                data: progressData.value
              })
            }, 1500)
          }
        } else {
          console.error('获取进度失败:', res)
          if (res && res.message) {
            progressData.value.errorMessage = res.message
          }
        }
      } catch (error) {
        console.error('获取上传进度失败:', error)
        progressData.value.errorMessage = error.message || '获取进度失败'
      }
    }
    
    // 获取进度条状态
    const getProgressStatus = () => {
      const status = progressData.value.status
      if (status === 'SUCCESS') return 'success'
      if (status === 'FAILED') return 'exception'
      if (status === 'PARTIAL_SUCCESS') return 'warning'
      return null
    }
    
    // 获取状态标签类型
    const getStatusType = (status) => {
      const typeMap = {
        'PROCESSING': 'info',
        'SUCCESS': 'success',
        'PARTIAL_SUCCESS': 'warning',
        'FAILED': 'danger',
        'REPLACED': 'info'
      }
      return typeMap[status] || 'info'
    }
    
    // 获取状态文本
    const getStatusText = (status) => {
      const textMap = {
        'PROCESSING': '处理中',
        'SUCCESS': '成功',
        'PARTIAL_SUCCESS': '部分成功',
        'FAILED': '失败',
        'REPLACED': '已替换'
      }
      return textMap[status] || status
    }
    
    // 获取处理模式文本
    const getProcessModeText = (mode) => {
      const textMap = {
        'REPLACE': '覆盖更新',
        'UPDATE': '智能更新',
        'INSERT': '仅新增'
      }
      return textMap[mode] || mode
    }
    
    // 关闭对话框
    const handleClose = () => {
      if (isProcessing.value) {
        // 如果正在处理，确认取消
        emit('cancel', props.uploadId)
      }
      dialogVisible.value = false
    }
    
    // 查看详情
    const handleViewDetails = () => {
      emit('view-details', props.uploadId)
      dialogVisible.value = false
    }
    
    // 组件销毁时清理定时器
    onUnmounted(() => {
      stopPolling()
    })
    
    return {
      dialogVisible,
      progressData,
      isProcessing,
      getDialogTitle,
      formatProgressText,
      getProgressStatus,
      getStatusType,
      getStatusText,
      getProcessModeText,
      handleClose,
      handleViewDetails
    }
  }
}
</script>

<style scoped>
.upload-progress {
  min-height: 200px;
}

.coverage-notice {
  margin-bottom: 15px;
}

.current-processing {
  margin-top: 15px;
}

.error-message {
  margin-top: 15px;
}

.success-message {
  margin-top: 15px;
}
</style>