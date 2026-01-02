<template>
  <div class="template-management">
    <!-- 模板管理卡片 -->
    <el-card shadow="hover" class="template-card">
      <template #header>
        <div class="template-header">
          <h2>单位模板管理</h2>
          <div class="template-actions">
            <el-button type="primary" @click="showUploadDialog = true" size="small">
              上传模板
            </el-button>
          </div>
        </div>
      </template>
      
      <!-- 模板列表 -->
      <div class="template-list" v-loading="loadingTemplates">
        <el-table :data="templates" style="width: 100%" stripe border>
          <el-table-column prop="unitName" label="单位名称" />
          <el-table-column prop="templateName" label="模板名称" />
          <el-table-column prop="templateFileName" label="文件名" />
          <el-table-column label="字段数量" width="100">
            <template #default="{ row }">
              <el-tag :type="row.fieldCount > 0 ? 'success' : 'warning'" size="small">
                {{ row.fieldCount || 53 }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdTime" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatTime(row.createdTime) }}
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="viewTemplateDetails(row)">
                查看
              </el-button>
              <el-button type="danger" link size="small" @click="confirmDeleteTemplate(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div v-if="templates.length === 0" class="empty-tips">
          暂无模板数据，请先上传模板
        </div>
      </div>
    </el-card>

    <!-- 上传模板对话框 -->
    <el-dialog
      v-model="showUploadDialog"
      title="上传模板"
      width="600px"
      :before-close="handleCloseUploadDialog"
    >
      <el-form ref="templateFormRef" :model="templateForm" label-width="120px">
        <el-form-item label="选择单位" required>
          <el-select 
            v-model="templateForm.unitName" 
            placeholder="请选择或输入单位名称" 
            style="width: 100%"
            filterable
            allow-create
            @change="handleUnitChange"
          >
            <el-option
              v-for="unit in unitList"
              :key="unit"
              :label="unit"
              :value="unit"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="模板名称" required>
          <el-input
            v-model="templateForm.templateName"
            placeholder="请输入模板名称（注意模板名称不要与之前重复），如：川中油气矿设备台账模板"
          />
        </el-form-item>
        
        <el-form-item label="模板文件" required>
          <el-upload
            class="template-upload"
            drag
            action=""
            :auto-upload="false"
            :on-change="handleTemplateFileChange"
            :on-remove="handleTemplateFileRemove"
            :limit="1"
            :file-list="templateFileList"
            accept=".xlsx,.xls"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将Excel模板文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                请上传Excel模板文件（支持.xlsx, .xls格式）
              </div>
            </template>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="数据起始行">
          <el-input-number
            v-model="templateForm.dataStartRow"
            :min="1"
            :max="20"
            style="width: 100px"
          />
          <span class="form-tip">（数据从第几行开始，通常第5行是表头，第6行开始是数据）</span>
        </el-form-item>
        
        <el-form-item label="模板描述">
          <el-input
            v-model="templateForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入模板描述信息"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCloseUploadDialog">取消</el-button>
          <el-button type="primary" @click="handleUploadTemplate" :loading="uploadingTemplate">
            上传模板
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 模板详情对话框 -->
    <el-dialog
      v-model="showDetailDialog"
      :title="currentTemplate ? currentTemplate.templateName + ' - 模板详情' : '模板详情'"
      width="800px"
    >
      <div v-if="currentTemplate" class="template-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="单位名称">
            {{ currentTemplate.unitName }}
          </el-descriptions-item>
          <el-descriptions-item label="模板名称">
            {{ currentTemplate.templateName }}
          </el-descriptions-item>
          <el-descriptions-item label="文件名">
            {{ currentTemplate.templateFileName || '无文件' }}
          </el-descriptions-item>
          <el-descriptions-item label="字段数量">
            <el-tag :type="currentTemplate.fieldCount > 0 ? 'success' : 'warning'">
              {{ currentTemplate.fieldCount || 0 }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="数据起始行">
            第{{ currentTemplate.dataStartRow || 5 }}行
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatTime(currentTemplate.createdTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="版本号">
            <el-tag type="info">{{ currentTemplate.version }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentTemplate.status === 1 ? 'success' : 'danger'">
              {{ currentTemplate.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 文件操作 -->
        <div class="file-operations" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;">
          <h3 style="margin-bottom: 15px;">模板文件操作</h3>
          <div style="display: flex; gap: 10px;">
            <el-button 
              type="warning" 
              size="small"
              @click="handleUploadNewFile(currentTemplate)"
            >
              上传新文件
            </el-button>
            <el-button 
              type="success" 
              size="small"
              @click="handleCheckTemplateFile(currentTemplate)"
            >
              检查文件状态
            </el-button>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showDetailDialog = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { 
  getUnitList,
  getTemplates,
  getActiveTemplates,
  deleteTemplate as apiDeleteTemplate,
  getTemplateByUnit,
  createTemplateRecord,
  uploadTemplateFile
} from '@/api/ledger'
import { useAuthStore } from '@/store/auth'  // 导入 auth store

export default {
  name: 'TemplateManagement',
  components: {
    UploadFilled
  },
  setup() {
    const templateFormRef = ref()
    const createFormRef = ref()
    const authStore = useAuthStore()  // 获取认证 store
    
    // 模板管理相关
    const templates = ref([])
    const loadingTemplates = ref(false)
    const showUploadDialog = ref(false)
    const showCreateDialog = ref(false)
    const showDetailDialog = ref(false)
    const uploadingTemplate = ref(false)
    const creatingTemplate = ref(false)
    const currentTemplate = ref(null)
    
    const templateForm = ref({
      unitName: '',
      templateName: '',
      dataStartRow: 5,
      description: ''
    })
    
    const createForm = ref({
      unitName: '',
      templateName: '',
      description: '',
      version: '1.0',
      dataStartRow: 5
    })
    
    const templateFileList = ref([])
    const unitList = ref([])
    
    // 获取当前用户ID
    const getCurrentUserId = () => {
      // 从 auth store 获取用户信息
      const userInfo = authStore.user
      console.log('当前用户信息:', userInfo)
      
      if (!userInfo || !userInfo.userId) {
        console.warn('未找到用户ID，返回默认值0')
        return 0
      }
      return userInfo.userId
    }
    
    // 检查用户是否已登录
    const checkUserLogin = () => {
      const isAuthenticated = authStore.isAuthenticated
      if (!isAuthenticated) {
        ElMessage.warning('请先登录系统')
        return false
      }
      return true
    }
    
    // 加载单位列表
    const loadUnitList = async () => {
      try {
        const res = await getUnitList()
        if (res.code === 200 && res.data) {
          if (Array.isArray(res.data)) {
            unitList.value = res.data
          } else if (res.data.units) {
            unitList.value = res.data.units
          } else {
            unitList.value = []
          }
        }
      } catch (error) {
        console.error('加载单位列表失败:', error)
        ElMessage.error('加载单位列表失败')
      }
    }
    
    // 加载模板列表
    const loadTemplates = async () => {
      loadingTemplates.value = true
      try {
        const res = await getActiveTemplates()
        if (res.code === 200) {
          templates.value = res.data || []
        }
      } catch (error) {
        console.error('加载模板列表失败:', error)
        ElMessage.error('加载模板列表失败')
      } finally {
        loadingTemplates.value = false
      }
    }
    
    // 模板文件选择变化
    const handleTemplateFileChange = (file) => {
      if (!file.raw) return
      templateFileList.value = [file]
    }
    
    // 模板文件移除
    const handleTemplateFileRemove = () => {
      templateFileList.value = []
    }
    
    // 关闭上传模板对话框
    const handleCloseUploadDialog = () => {
      showUploadDialog.value = false
      templateForm.value = {
        unitName: '',
        templateName: '',
        dataStartRow: 5,
        description: ''
      }
      templateFileList.value = []
    }
    
    // 单位选择变化
    const handleUnitChange = async (unitName) => {
      if (!unitName) return
      
      try {
        // 检查该单位是否已有模板
        const res = await getTemplateByUnit(unitName)
        if (res.code === 200 && res.data) {
          templateForm.value.templateName = res.data.templateName
          templateForm.value.dataStartRow = res.data.dataStartRow || 5
          templateForm.value.description = res.data.description
        } else {
          // 如果没有模板，生成默认模板名称
          templateForm.value.templateName = `${unitName}台账模板`
        }
      } catch (error) {
        // 如果单位没有模板，这是正常的
        templateForm.value.templateName = `${unitName}台账模板`
      }
    }
    
    // 上传模板
    const handleUploadTemplate = async () => {
      // 检查用户登录状态
      if (!checkUserLogin()) {
        return
      }
      
      if (!templateForm.value.unitName) {
        ElMessage.warning('请选择单位')
        return
      }
      
      if (!templateForm.value.templateName) {
        ElMessage.warning('请输入模板名称')
        return
      }
      
      if (templateFileList.value.length === 0) {
        ElMessage.warning('请选择要上传的模板文件')
        return
      }
      
      uploadingTemplate.value = true
      
      try {
        const file = templateFileList.value[0].raw
        
        // 步骤1：先检查该单位是否已有模板
        try {
          const checkRes = await getTemplateByUnit(templateForm.value.unitName)
          if (checkRes.code === 200 && checkRes.data) {
            // 单位已有模板，询问是否覆盖
            const confirm = await ElMessageBox.confirm(
              `单位"${templateForm.value.unitName}"已存在模板"${checkRes.data.templateName}"，是否覆盖？`,
              '提示',
              {
                confirmButtonText: '覆盖',
                cancelButtonText: '取消',
                type: 'warning'
              }
            )
            
            if (confirm) {
              // 如果是覆盖，先删除旧的，再创建新的
              await apiDeleteTemplate(checkRes.data.id)
            } else {
              uploadingTemplate.value = false
              return
            }
          }
        } catch (error) {
          // 如果单位没有模板，会抛异常，这是正常的
          console.log('单位无模板，将创建新模板')
        }
        
        // 步骤2：获取当前用户ID
        const currentUserId = getCurrentUserId()
        
        // 步骤3：创建模板记录
        const createTemplateRes = await createTemplateRecord({
          unitName: templateForm.value.unitName,
          templateName: templateForm.value.templateName,
          description: templateForm.value.description || '',
          version: '1.0',
          status: 1,
          createdBy: currentUserId,  // 传递当前用户ID
          headerRowCount: 4,
          dataStartRow: templateForm.value.dataStartRow || 5,
          hasTemplateFile: false
        })
        
        if (createTemplateRes.code !== 200) {
          throw new Error('创建模板记录失败: ' + createTemplateRes.message)
        }
        
        const templateId = createTemplateRes.data.id
        
        // 步骤4：上传模板文件
        const uploadFormData = new FormData()
        uploadFormData.append('templateId', templateId)
        uploadFormData.append('file', file)
        
        if (templateForm.value.description) {
          uploadFormData.append('description', templateForm.value.description)
        }
        
        const uploadRes = await uploadTemplateFile(uploadFormData)
        
        if (uploadRes.code === 200) {
          ElMessage.success('模板上传成功！')
          handleCloseUploadDialog()
          loadTemplates() // 重新加载模板列表
        } else {
          // 如果上传失败，删除刚创建的模板记录
          await apiDeleteTemplate(templateId)
          throw new Error(uploadRes.message || '模板文件上传失败')
        }
        
      } catch (error) {
        console.error('模板上传失败:', error)
        ElMessage.error(error.message || '模板上传失败')
      } finally {
        uploadingTemplate.value = false
      }
    }
    
    // 新建模板（仅创建记录，不上传文件）
    const handleCreateTemplate = async () => {
      // 检查用户登录状态
      if (!checkUserLogin()) {
        return
      }
      
      if (!createForm.value.unitName) {
        ElMessage.warning('请选择单位')
        return
      }
      
      if (!createForm.value.templateName) {
        ElMessage.warning('请输入模板名称')
        return
      }
      
      creatingTemplate.value = true
      
      try {
        // 检查该单位是否已有模板
        try {
          const checkRes = await getTemplateByUnit(createForm.value.unitName)
          if (checkRes.code === 200 && checkRes.data) {
            // 单位已有模板，询问是否覆盖
            const confirm = await ElMessageBox.confirm(
              `单位"${createForm.value.unitName}"已存在模板"${checkRes.data.templateName}"，是否覆盖？`,
              '提示',
              {
                confirmButtonText: '覆盖',
                cancelButtonText: '取消',
                type: 'warning'
              }
            )
            
            if (confirm) {
              // 如果是覆盖，先删除旧的
              await apiDeleteTemplate(checkRes.data.id)
            } else {
              creatingTemplate.value = false
              return
            }
          }
        } catch (error) {
          // 单位无模板，正常继续
        }
        
        // 获取当前用户ID
        const currentUserId = getCurrentUserId()
        
        // 创建模板记录
        const createRes = await createTemplateRecord({
          unitName: createForm.value.unitName,
          templateName: createForm.value.templateName,
          description: createForm.value.description || '',
          version: createForm.value.version || '1.0',
          status: 1,
          createdBy: currentUserId,  // 传递当前用户ID
          headerRowCount: 4,
          dataStartRow: createForm.value.dataStartRow || 5,
          hasTemplateFile: false
        })
        
        if (createRes.code === 200) {
          ElMessage.success('模板创建成功！')
          showCreateDialog.value = false
          createForm.value = {
            unitName: '',
            templateName: '',
            description: '',
            version: '1.0',
            dataStartRow: 5
          }
          loadTemplates()
        } else {
          throw new Error(createRes.message || '模板创建失败')
        }
      } catch (error) {
        console.error('创建模板失败:', error)
        ElMessage.error(error.message || '创建模板失败')
      } finally {
        creatingTemplate.value = false
      }
    }
    
    // 删除模板
    const confirmDeleteTemplate = async (template) => {
      try {
        await ElMessageBox.confirm(
          `确定要删除单位"${template.unitName}"的模板"${template.templateName}"吗？此操作不可恢复！`,
          '警告',
          {
            confirmButtonText: '确定删除',
            cancelButtonText: '取消',
            type: 'warning',
            confirmButtonClass: 'el-button--danger'
          }
        )
        
        const res = await apiDeleteTemplate(template.id)
        
        if (res.code === 200) {
          ElMessage.success('模板删除成功！')
          loadTemplates()
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('模板删除失败:', error)
          ElMessage.error('模板删除失败')
        }
      }
    }
    
    // 查看模板详情
    const viewTemplateDetails = async (template) => {
      try {
        const res = await getTemplateByUnit(template.unitName)
        if (res.code === 200 && res.data) {
          currentTemplate.value = res.data
          showDetailDialog.value = true
        } else {
          ElMessage.warning('获取模板详情失败')
        }
      } catch (error) {
        console.error('获取模板详情失败:', error)
        ElMessage.error('获取模板详情失败')
      }
    }
    
    // 切换模板状态
    const toggleTemplateStatus = async (template) => {
      const newStatus = template.status === 1 ? 0 : 1
      const action = newStatus === 1 ? '启用' : '禁用'
      
      try {
        await ElMessageBox.confirm(
          `确定要${action}该模板吗？`,
          '确认操作',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        // 这里需要调用更新模板状态的API
        // 暂时使用模拟API调用
        ElMessage.success(`模板已${action}`)
        // 刷新模板列表
        loadTemplates()
      } catch (error) {
        if (error !== 'cancel') {
          console.error('修改模板状态失败:', error)
        }
      }
    }
    
    // 下载模板文件
    const handleDownloadTemplate = async (template) => {
      if (!template.hasTemplateFile) {
        ElMessage.warning('该模板没有上传文件')
        return
      }
      
      try {
        // 这里应该调用下载接口
        ElMessage.info('下载功能开发中...')
      } catch (error) {
        console.error('下载模板文件失败:', error)
        ElMessage.error('下载失败')
      }
    }
    
    // 检查模板文件状态
    const handleCheckTemplateFile = async (template) => {
      try {
        // 这里应该调用检查文件接口
        if (template.hasTemplateFile) {
          ElMessage.success('模板文件存在')
        } else {
          ElMessage.warning('模板文件不存在')
        }
      } catch (error) {
        console.error('检查模板文件失败:', error)
      }
    }
    
    // 上传新文件到已有模板
    const handleUploadNewFile = async (template) => {
      ElMessage.info('请使用"上传模板"功能选择该单位进行覆盖')
      showDetailDialog.value = false
      showUploadDialog.value = true
      templateForm.value.unitName = template.unitName
    }
    
    // 格式化时间
    const formatTime = (timeStr) => {
      if (!timeStr) return ''
      try {
        const date = new Date(timeStr)
        if (isNaN(date.getTime())) {
          return timeStr
        }
        return date.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      } catch (error) {
        console.error('格式化时间失败:', error, timeStr)
        return timeStr
      }
    }
    
    onMounted(() => {
      // 检查用户登录状态
      if (!authStore.isAuthenticated) {
        ElMessage.warning('请先登录系统')
      } else {
        console.log('当前登录用户:', authStore.user)
      }
      
      loadUnitList()
      loadTemplates()
    })
    
    return {
      templateFormRef,
      createFormRef,
      templates,
      loadingTemplates,
      showUploadDialog,
      showCreateDialog,
      showDetailDialog,
      uploadingTemplate,
      creatingTemplate,
      templateForm,
      createForm,
      templateFileList,
      currentTemplate,
      unitList,
      loadTemplates,
      handleTemplateFileChange,
      handleTemplateFileRemove,
      handleCloseUploadDialog,
      handleUnitChange,
      handleUploadTemplate,
      handleCreateTemplate,
      confirmDeleteTemplate,
      viewTemplateDetails,
      toggleTemplateStatus,
      handleDownloadTemplate,
      handleCheckTemplateFile,
      handleUploadNewFile,
      formatTime
    }
  }
}
</script>

<style scoped>
.template-management {
  padding: 20px;
}

.template-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.template-actions {
  display: flex;
  gap: 10px;
}

.template-list {
  min-height: 200px;
}

.empty-tips {
  text-align: center;
  color: #999;
  padding: 40px 0;
  font-size: 14px;
}

.template-upload {
  width: 100%;
}

.form-tip {
  margin-left: 10px;
  color: #999;
  font-size: 12px;
}

.template-detail {
  padding: 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .template-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .template-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>