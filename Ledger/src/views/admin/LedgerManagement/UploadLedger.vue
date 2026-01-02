<template>
  <div class="upload-ledger">
    <!-- 台账上传卡片 -->
    <el-card shadow="hover" class="upload-card">
      <template #header>
        <h2>台账数据上传</h2>
      </template>
      
      <el-form ref="formRef" :model="form" label-width="120px">
        <el-form-item label="选择单位" required>
          <el-select v-model="form.unitName" placeholder="请选择单位" style="width: 100%">
            <el-option
              v-for="unit in unitList"
              :key="unit.value"
              :label="unit.label"
              :value="unit.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="选择文件" required>
          <el-upload
            class="upload-demo"
            drag
            action=""
            :auto-upload="false"
            :on-change="handleFileChange"
            :on-remove="handleFileRemove"
            :limit="1"
            :file-list="fileList"
            accept=".xlsx,.xls"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将Excel文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                请上传Excel文件（支持.xlsx, .xls格式）
              </div>
            </template>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="上传描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入上传描述（可选）"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="uploading">
            开始上传
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 上传进度对话框 -->
    <UploadProgressDialog
      v-model="progressDialogVisible"
      :upload-id="currentUploadId"
      :upload-data="currentUploadData"
      @complete="handleUploadComplete"
      @view-details="handleViewUploadDetails"
      @cancel="handleCancelUpload"
    />
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import UploadProgressDialog from '@/components/UploadProgressDialog.vue'
import { 
  uploadLedger, 
  getUnitList
} from '@/api/ledger'

export default {
  name: 'UploadLedger',
  components: {
    UploadFilled,
    UploadProgressDialog
  },
  setup() {
    const formRef = ref()
    
    // 台账上传相关
    const form = ref({
      unitName: '',
      description: ''
    })
    const fileList = ref([])
    const unitList = ref([])
    const uploading = ref(false)
    const uploadResult = ref(null)
    
    // 上传进度相关
    const progressDialogVisible = ref(false)
    const currentUploadId = ref(null)
    const currentUploadData = ref({})
    
    // 加载单位列表
    const loadUnitList = async () => {
      try {
        const res = await getUnitList()
        if (res.code === 200 && res.data) {
          // 转换格式，支持对象数组
          if (Array.isArray(res.data)) {
            unitList.value = res.data.map(unit => ({
              value: unit,
              label: unit
            }))
          } else if (res.data.units) {
            unitList.value = res.data.units.map(unit => ({
              value: unit,
              label: unit
            }))
          } else {
            unitList.value = []
          }
        }
      } catch (error) {
        console.error('加载单位列表失败:', error)
        ElMessage.error('加载单位列表失败')
      }
    }
    
    // 台账文件选择变化
    const handleFileChange = (file) => {
      if (!file.raw) return
      fileList.value = [file]
    }
    
    // 台账文件移除
    const handleFileRemove = () => {
      fileList.value = []
    }
    
    // 提交台账上传表单
    const handleSubmit = async () => {
      if (!form.value.unitName) {
        ElMessage.warning('请选择单位')
        return
      }
      
      if (fileList.value.length === 0) {
        ElMessage.warning('请选择要上传的文件')
        return
      }
      
      uploading.value = true
      
      try {
        const file = fileList.value[0].raw
        const formData = new FormData()
        formData.append('unitName', form.value.unitName)
        formData.append('file', file)
        if (form.value.description) {
          formData.append('description', form.value.description)
        }
        
        const res = await uploadLedger(formData)
        
        if (res.code === 200) {
          uploadResult.value = res.data
          currentUploadId.value = res.data.id
          currentUploadData.value = {
            isCoverageUpdate: res.data.isCoverageUpdate || false,
            oldDataCount: res.data.oldDataCount || 0
          }
          
          progressDialogVisible.value = true
          ElMessage.success('台账上传开始处理！')
          
          // 清空表单（保留单位）
          form.value.description = ''
          fileList.value = []
        }
      } catch (error) {
        console.error('上传失败:', error)
        ElMessage.error(error.message || '上传失败')
      } finally {
        uploading.value = false
      }
    }
    
    // 重置台账表单
    const handleReset = () => {
      form.value = {
        unitName: form.value.unitName, // 保留单位选择
        description: ''
      }
      fileList.value = []
      uploadResult.value = null
    }
    
    // 上传完成处理
    const handleUploadComplete = ({ status, uploadId, data }) => {
      if (status === 'SUCCESS') {
        ElMessage.success({
          message: '数据上传成功！',
          duration: 3000
        })
      } else if (status === 'PARTIAL_SUCCESS') {
        ElMessage.warning({
          message: `数据部分上传成功，成功 ${data.successRows} 行，失败 ${data.failedRows} 行`,
          duration: 5000
        })
      } else if (status === 'FAILED') {
        ElMessage.error({
          message: `数据上传失败：${data.errorMessage || '未知错误'}`,
          duration: 5000
        })
      }
    }
    
    // 查看上传详情
    const handleViewUploadDetails = (uploadId) => {
      // 这里可以跳转到上传详情页面
      ElMessage.info(`查看上传详情，上传ID: ${uploadId}`)
    }
    
    // 取消上传
    const handleCancelUpload = async (uploadId) => {
      try {
        // 这里需要调用取消上传的API
        ElMessage.success('上传已取消')
        progressDialogVisible.value = false
      } catch (error) {
        console.error('取消上传失败:', error)
      }
    }
    
    // 获取状态类型
    const getStatusType = (status) => {
      const typeMap = {
        'SUCCESS': 'success',
        'FAILED': 'danger',
        'PENDING': 'warning',
        'PROCESSING': 'info',
        'PARTIAL_SUCCESS': 'warning'
      }
      return typeMap[status] || 'info'
    }
    
    // 获取状态文本
    const getStatusText = (status) => {
      const textMap = {
        'SUCCESS': '成功',
        'FAILED': '失败',
        'PENDING': '待处理',
        'PROCESSING': '处理中',
        'PARTIAL_SUCCESS': '部分成功'
      }
      return textMap[status] || status
    }
    
    onMounted(() => {
      loadUnitList()
    })
    
    return {
      formRef,
      form,
      fileList,
      unitList,
      uploading,
      uploadResult,
      progressDialogVisible,
      currentUploadId,
      currentUploadData,
      handleFileChange,
      handleFileRemove,
      handleSubmit,
      handleReset,
      handleUploadComplete,
      handleViewUploadDetails,
      handleCancelUpload,
      getStatusType,
      getStatusText
    }
  }
}
</script>

<style scoped>
.upload-ledger {
  padding: 20px;
}

.upload-demo {
  width: 100%;
}

.upload-result {
  margin-top: 30px;
}

.upload-result h3 {
  margin-bottom: 20px;
  color: #333;
}

.error-message {
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .upload-ledger {
    padding: 10px;
  }
}
</style>