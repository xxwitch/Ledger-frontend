<template>
  <div class="upload-ledger">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <h2>台账数据上传</h2>
          <el-button type="text" @click="showUploadHistory">
            <el-icon><Histogram /></el-icon>
            查看上传历史
          </el-button>
        </div>
      </template>
      
      <el-form ref="formRef" :model="form" label-width="120px" :rules="formRules">
        <el-form-item label="选择单位" prop="unitName" required>
          <el-select 
            v-model="form.unitName" 
            placeholder="请选择单位" 
            style="width: 100%"
            filterable
            clearable
            @change="handleUnitChange"
          >
            <el-option
              v-for="unit in unitList"
              :key="unit"
              :label="unit"
              :value="unit"
            />
          </el-select>
          <div class="form-tip">请选择要上传数据的单位</div>
        </el-form-item>
        
        <el-form-item label="选择文件" prop="file" required>
          <el-upload
            class="upload-demo"
            drag
            action=""
            :auto-upload="false"
            :on-change="handleFileChange"
            :on-remove="handleFileRemove"
            :limit="1"
            :file-list="fileList"
            accept=".xlsx,.xls,.xlsm"
            :disabled="uploading"
            :before-upload="beforeUpload"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将Excel文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 .xlsx, .xls, .xlsm 格式，文件大小不超过50MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="上传描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入上传描述（可选）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item >
          <el-space direction="vertical" :size="20">
            <!-- <div class="upload-options">
              <el-checkbox v-model="form.validateRequiredFields" :disabled="uploading">
                验证必填项
              </el-checkbox>
              <el-checkbox v-model="form.skipInvalidRows" :disabled="uploading">
                跳过无效行
              </el-checkbox>
              <el-checkbox v-model="form.keepHistorical" :disabled="uploading">
                保留历史数据
              </el-checkbox>
            </div> -->
            
            <!-- <div class="process-mode">
              <span class="option-label">处理模式：</span>
              <el-radio-group v-model="form.processMode" :disabled="uploading">
                <el-radio label="REPLACE">覆盖更新</el-radio>
                <el-radio label="UPDATE">智能更新</el-radio>
                <el-radio label="INSERT">仅新增</el-radio>
              </el-radio-group>
              <div class="option-description">
                <div v-if="form.processMode === 'REPLACE'">
                  <el-tag type="warning" size="small">注意</el-tag>
                  将删除该单位的所有旧数据，替换为本次上传的数据
                </div>
                <div v-if="form.processMode === 'UPDATE'">
                  智能更新：更新匹配到的数据，新增不匹配的数据
                </div>
                <div v-if="form.processMode === 'INSERT'">
                  仅新增：只添加新数据，不修改现有数据
                </div>
              </div>
            </div> -->
          </el-space>
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            @click="handleSubmit" 
            :loading="uploading" 
            :disabled="!form.unitName || fileList.length === 0"
          >
            {{ uploading ? '上传中...' : '开始上传' }}
          </el-button>
          <el-button @click="handleReset" :disabled="uploading">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 单位数据统计 -->
      <div v-if="unitStatistics.total > 0" class="unit-statistics">
        <el-alert 
          :title="`${form.unitName} 已有 ${unitStatistics.total} 条数据`"
          type="info"
          :closable="false"
          show-icon
        />
        <div class="stats-detail">
          <el-space :size="20">
            <span>有效数据：{{ unitStatistics.valid }}</span>
            <span>无效数据：{{ unitStatistics.invalid }}</span>
            <span>待验证：{{ unitStatistics.pending }}</span>
          </el-space>
        </div>
      </div>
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
    
    <!-- 上传历史对话框 -->
    <el-dialog
      v-model="historyDialogVisible"
      title="上传历史"
      width="800px"
    >
      <UploadHistory 
        :unit-name="form.unitName"
        @select-upload="handleSelectUpload"
      />
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled, Histogram } from '@element-plus/icons-vue'
import UploadProgressDialog from '@/components/UploadProgressDialog.vue'
import UploadHistory from '@/components/UploadHistory.vue'
import { 
  uploadLedger, 
  getUnitList, 
  getLedgerStatistics,
  deleteUpload
} from '@/api/ledger'

export default {
  name: 'UploadLedger',
  components: {
    UploadFilled,
    Histogram,
    UploadProgressDialog,
    UploadHistory
  },
  setup() {
    const formRef = ref()
    const form = reactive({
      unitName: '',
      description: '',
      validateRequiredFields: true,
      skipInvalidRows: true,
      keepHistorical: true,
      processMode: 'REPLACE'
    })
    
    const formRules = {
      unitName: [
        { required: true, message: '请选择单位', trigger: 'blur' }
      ],
      file: [
        { required: true, message: '请选择文件', trigger: 'blur' }
      ]
    }
    
    const fileList = ref([])
    const unitList = ref([])
    const uploading = ref(false)
    
    // 单位统计数据
    const unitStatistics = reactive({
      total: 0,
      valid: 0,
      invalid: 0,
      pending: 0
    })
    
    // 上传进度相关
    const progressDialogVisible = ref(false)
    const currentUploadId = ref(null)
    const currentUploadData = ref({})
    
    // 历史对话框
    const historyDialogVisible = ref(false)

    // 计算是否可以上传
    const canUpload = computed(() => {
      return form.unitName && fileList.value.length > 0 && !uploading.value
    })

    // 加载单位列表
    const loadUnitList = async () => {
      try {
        const res = await getUnitList()
        if (res.code === 200 && res.data) {
          unitList.value = res.data.units || []
          if (unitList.value.length === 0) {
            ElMessage.warning('暂无单位数据，请先创建模板')
          }
        }
      } catch (error) {
        console.error('加载单位列表失败:', error)
        ElMessage.error('加载单位列表失败')
      }
    }
    
    // 单位变化时加载统计数据
    const handleUnitChange = async (unitName) => {
      if (!unitName) {
        Object.assign(unitStatistics, {
          total: 0,
          valid: 0,
          invalid: 0,
          pending: 0
        })
        return
      }
      
      try {
        const res = await getLedgerStatistics(unitName)
        if (res.code === 200 && res.data) {
          const stats = res.data
          unitStatistics.total = stats.total || 0
          unitStatistics.valid = stats.valid || 0
          unitStatistics.invalid = stats.invalid || 0
          unitStatistics.pending = stats.pending || 0
        }
      } catch (error) {
        console.error('加载统计数据失败:', error)
      }
    }
    
    // 文件上传前检查
    const beforeUpload = (file) => {
      const allowedTypes = ['.xlsx', '.xls', '.xlsm']
      const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
      
      if (!allowedTypes.includes(fileExt)) {
        ElMessage.error(`不支持的文件格式，请上传Excel文件（${allowedTypes.join(', ')}）`)
        return false
      }
      
      // 检查文件大小（50MB）
      const maxSize = 50 * 1024 * 1024
      if (file.size > maxSize) {
        ElMessage.error('文件大小不能超过50MB')
        return false
      }
      
      return true
    }
    
    // 文件选择变化
    const handleFileChange = (file) => {
      if (!file.raw) return
      
      // 检查文件
      if (!beforeUpload(file.raw)) {
        fileList.value = []
        return
      }
      
      fileList.value = [file]
    }
    
    // 文件移除
    const handleFileRemove = () => {
      fileList.value = []
    }
    
    // 提交上传
    const handleSubmit = async () => {
      if (!form.unitName) {
        ElMessage.warning('请选择单位')
        return
      }
      
      if (fileList.value.length === 0) {
        ElMessage.warning('请选择要上传的文件')
        return
      }
      
      // 如果是覆盖更新模式，提示确认
      if (form.processMode === 'REPLACE' && unitStatistics.total > 0) {
        try {
          await ElMessageBox.confirm(
            `确认要覆盖 ${form.unitName} 的现有数据吗？<br>这将删除 ${unitStatistics.total} 条现有数据并替换为新的数据。`,
            '确认覆盖更新',
            {
              dangerouslyUseHTMLString: true,
              confirmButtonText: '确认覆盖',
              cancelButtonText: '取消',
              type: 'warning'
            }
          )
        } catch {
          return // 用户取消
        }
      }
      
      uploading.value = true
      
      try {
        const file = fileList.value[0].raw
        const formData = new FormData()
        
        // 必须字段
        formData.append('unitName', form.unitName)
        formData.append('file', file)
        
        // 可选字段
        if (form.description) {
          formData.append('description', form.description)
        }
        
        // 上传选项
        formData.append('processMode', form.processMode)
        formData.append('keepHistorical', form.keepHistorical.toString())
        formData.append('validateRequiredFields', form.validateRequiredFields.toString())
        formData.append('skipInvalidRows', form.skipInvalidRows.toString())
        
        console.log('上传参数:', {
          unitName: form.unitName,
          processMode: form.processMode,
          keepHistorical: form.keepHistorical,
          validateRequiredFields: form.validateRequiredFields,
          skipInvalidRows: form.skipInvalidRows
        })
        
        const res = await uploadLedger(formData)
        
        if (res.code === 200) {
          currentUploadId.value = res.data.id
          currentUploadData.value = {
            isCoverageUpdate: res.data.isCoverageUpdate || false,
            oldDataCount: res.data.oldDataCount || 0,
            processMode: form.processMode
          }
          
          progressDialogVisible.value = true
          ElMessage.success(res.data.message || '上传已开始处理')
          
          // 重置表单（保留单位和选项）
          form.description = ''
          fileList.value = []
        } else {
          ElMessage.error(res.message || '上传失败')
        }
      } catch (error) {
        console.error('上传失败:', error)
        ElMessage.error('上传失败: ' + (error.message || '未知错误'))
      } finally {
        uploading.value = false
      }
    }
    
    // 重置表单
    const handleReset = () => {
      if (uploading.value) {
        ElMessage.warning('正在上传中，请稍候...')
        return
      }
      
      form.description = ''
      fileList.value = []
      
      // 重置选项为默认值
      form.validateRequiredFields = true
      form.skipInvalidRows = true
      form.keepHistorical = true
      form.processMode = 'REPLACE'
      
      ElMessage.success('表单已重置')
    }
    
    // 上传完成处理
    const handleUploadComplete = ({ status, uploadId, data }) => {
      // 刷新单位统计数据
      if (form.unitName) {
        handleUnitChange(form.unitName)
      }
      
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
      // router.push(`/upload/detail/${uploadId}`)
    }
    
    // 取消上传
    const handleCancelUpload = async (uploadId) => {
      try {
        await ElMessageBox.confirm(
          '确定要取消上传吗？',
          '确认取消',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        // 调用取消接口（需要后端支持）或直接删除
        await deleteUpload(uploadId)
        ElMessage.success('上传已取消')
        progressDialogVisible.value = false
      } catch (error) {
        if (error !== 'cancel') {
          console.error('取消上传失败:', error)
        }
      }
    }
    
    // 显示上传历史
    const showUploadHistory = () => {
      historyDialogVisible.value = true
    }
    
    // 选择历史记录
    const handleSelectUpload = (upload) => {
      historyDialogVisible.value = false
      // 可以填充表单或显示详情
      ElMessage.info(`选择了上传记录：${upload.uploadNo}`)
    }
    
    onMounted(() => {
      loadUnitList()
    })
    
    return {
      formRef,
      form,
      formRules,
      fileList,
      unitList,
      unitStatistics,
      uploading,
      canUpload,
      progressDialogVisible,
      currentUploadId,
      currentUploadData,
      historyDialogVisible,
      handleUnitChange,
      beforeUpload,
      handleFileChange,
      handleFileRemove,
      handleSubmit,
      handleReset,
      handleUploadComplete,
      handleViewUploadDetails,
      handleCancelUpload,
      showUploadHistory,
      handleSelectUpload
    }
  }
}
</script>

<style scoped>
.upload-ledger {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.upload-demo {
  width: 100%;
}

:deep(.el-upload-dragger) {
  width: 100%;
  height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border: 2px dashed #dcdfe6;
  border-radius: 6px;
  background-color: #f5f7fa;
  transition: border-color 0.3s;
}

:deep(.el-upload-dragger:hover) {
  border-color: #409eff;
}

:deep(.el-upload__tip) {
  margin-top: 10px;
  color: #909399;
  font-size: 14px;
}

.form-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.upload-options {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.process-mode {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  border-left: 4px solid #409eff;
}

.option-label {
  font-weight: 600;
  color: #606266;
  margin-right: 10px;
}

.option-description {
  margin-top: 10px;
  padding: 10px;
  background-color: white;
  border-radius: 4px;
  border: 1px solid #ebeef5;
}

.option-description div {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #606266;
}

.unit-statistics {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.stats-detail {
  margin-top: 10px;
  padding: 10px;
  background-color: #f8f9fa;
  border-radius: 4px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .upload-ledger {
    padding: 10px;
  }
  
  :deep(.el-form-item__label) {
    width: 100% !important;
    text-align: left !important;
    margin-bottom: 8px;
  }
  
  :deep(.el-form-item__content) {
    margin-left: 0 !important;
  }
  
  .upload-options {
    flex-direction: column;
    gap: 10px;
  }
}

/* 上传按钮样式 */
.el-button {
  min-width: 100px;
}

.el-button[type="primary"] {
  box-shadow: 0 2px 4px rgba(64, 158, 255, 0.3);
}

.el-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>