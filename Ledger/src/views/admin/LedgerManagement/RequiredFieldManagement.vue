<template>
  <div class="required-field-management">
    <!-- 单位选择卡片 -->
    <el-card shadow="hover" class="unit-card">
      <template #header>
        <div class="card-header">
          <h3>必填项管理</h3>
          <el-button 
            type="primary" 
            size="small" 
            @click="handleSaveAll"
            :loading="saving"
            :disabled="!selectedUnit || loading"
          >
            保存所有设置
          </el-button>
        </div>
      </template>
      
      <el-form :model="form" label-width="100px">
        <el-form-item label="选择单位">
          <el-select
            v-model="form.unitName"
            placeholder="请选择单位"
            style="width: 300px"
            @change="handleUnitChange"
            filterable
            clearable
            :disabled="loading"
          >
            <el-option
              v-for="unit in unitList"
              :key="unit.value"
              :label="unit.label"
              :value="unit.value"
            />
          </el-select>
          
          <el-tooltip content="刷新单位列表" placement="top">
            <el-button 
              type="info" 
              :icon="Refresh" 
              circle 
              @click="loadUnitList"
              style="margin-left: 10px"
              :disabled="loading"
            />
          </el-tooltip>
        </el-form-item>
        
        <el-form-item label="模板名称">
          <el-input 
            v-model="currentTemplate.templateName" 
            disabled 
            style="width: 300px"
            placeholder="请先选择单位"
          />
        </el-form-item>
        
        <el-form-item label="模板ID">
          <el-input 
            v-model="currentTemplate.id" 
            disabled 
            style="width: 300px"
            placeholder="请先选择单位"
          />
        </el-form-item>
        
        <el-form-item label="状态信息">
          <el-tag v-if="loading" type="info">加载中...</el-tag>
          <el-tag v-else-if="selectedUnit" type="success">
            已加载 {{ templateFields.length }} 个字段
          </el-tag>
        </el-form-item>
      </el-form>
      
      <!-- 批量操作 -->
      <div class="batch-operations" v-if="selectedUnit && !loading">
        <el-space :size="20">
          <el-button-group>
            <el-button type="primary" @click="selectAllFields" :disabled="saving">
              <el-icon><Select /></el-icon>
              全选
            </el-button>
            <el-button type="danger" @click="clearAllFields" :disabled="saving">
              <el-icon><CircleClose /></el-icon>
              设为全非必填
            </el-button>
            <el-button type="warning" @click="resetToDefault" :disabled="saving">
              <el-icon><RefreshLeft /></el-icon>
              恢复默认
            </el-button>
          </el-button-group>
          
          <el-input
            v-model="searchText"
            placeholder="搜索字段名或标签"
            style="width: 200px"
            clearable
            @input="handleSearch"
            :disabled="saving"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          
          <span class="stat-info">
            必填项: <el-tag type="success">{{ requiredFieldCount }}</el-tag> 个
          </span>
        </el-space>
        
        <div style="margin-top: 10px; color: #909399; font-size: 12px;">
          提示：关闭开关表示"非必填"，开启表示"必填"
        </div>
      </div>
    </el-card>

    <!-- 必填项设置卡片 -->
    <el-card shadow="hover" class="fields-card" v-if="selectedUnit && !loading">
      <template #header>
        <h3>字段设置</h3>
        <div style="color: #666; font-size: 12px; margin-top: 5px;">
          共 {{ templateFields.length }} 个字段，已设置 {{ requiredFieldCount }} 个必填项
        </div>
      </template>
      
      <!-- 筛选标签 -->
      <div class="filter-tags" v-if="searchText">
        <el-tag 
          closable 
          @close="clearSearch"
          type="info"
        >
          搜索: {{ searchText }}
          <span style="margin-left: 10px; color: #999">
            ({{ filteredFields.length }} 个结果)
          </span>
        </el-tag>
      </div>
      
      <!-- 字段表格 -->
      <el-table
        :data="pagedFields"
        border
        stripe
        style="width: 100%"
        height="600"
        v-loading="saving"
        :default-sort="{ prop: 'sortOrder', order: 'ascending' }"
      >
        <el-table-column 
          type="index" 
          label="序号" 
          width="60"
          align="center"
        />
        
        <el-table-column 
          prop="fieldLabel" 
          label="字段标签" 
          min-width="200"
        >
          <template #default="{ row }">
            <div class="field-label">
              <strong>{{ row.fieldLabel }}</strong>
              <el-tag 
                v-if="row.isRequired" 
                type="success" 
                size="small"
                effect="plain"
                style="margin-left: 8px"
              >
                必填
              </el-tag>
              <el-tag 
                v-else
                type="info" 
                size="small"
                effect="plain"
                style="margin-left: 8px"
              >
                非必填
              </el-tag>
            </div>
            <div class="field-name">
              <small>字段名: {{ row.fieldName }}</small>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column 
          label="字段类型" 
          width="120"
        >
          <template #default="{ row }">
            <el-tag 
              :type="getFieldTypeTag(row.fieldName)"
              size="small"
            >
              {{ getFieldType(row.fieldName) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column 
          label="是否必填" 
          width="120"
          align="center"
        >
          <template #default="{ row }">
            <el-switch
              v-model="row.isRequired"
              @change="handleFieldChange(row)"
              active-color="#13ce66"
              inactive-color="#dcdfe6"
              :loading="row.saving"
              :disabled="row.saving || saving"
            />
            <div style="font-size: 12px; color: #999; margin-top: 5px;">
              {{ row.isRequired ? '是(必填)' : '否(非必填)' }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column 
          label="提示信息" 
          min-width="200"
        >
          <template #default="{ row }">
            <el-input
              v-model="row.requiredMessage"
              placeholder="请输入必填提示信息"
              size="small"
              @change="handleFieldChange(row)"
              :disabled="!row.isRequired || row.saving || saving"
              clearable
            />
            <div v-if="!row.isRequired" style="font-size: 12px; color: #c0c4cc;">
              非必填字段无需提示信息
            </div>
          </template>
        </el-table-column>
        
        <el-table-column 
          prop="sortOrder" 
          label="排序" 
          width="80"
          align="center"
          sortable
        >
          <template #default="{ row }">
            {{ row.sortOrder || 0 }}
          </template>
        </el-table-column>
        
        <el-table-column 
          label="配置状态" 
          width="100" 
          align="center"
        >
          <template #default="{ row }">
            <el-tag 
              :type="row.id ? (row.isRequired ? 'success' : 'info') : 'info'"
              size="small"
            >
              {{ getFieldStatus(row) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="filteredFields.length"
          :page-sizes="[20, 50, 100, 200]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 空状态 -->
    <div v-if="!selectedUnit && !loading">
      <el-empty description="请先选择单位" />
    </div>
    
    <!-- 加载中状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="10" animated />
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Refresh,
  Select,
  CircleClose,
  RefreshLeft,
  Search
} from '@element-plus/icons-vue'
import {
  getUnitList,
  getTemplateByUnit,
  getTemplateFieldsByUnit
} from '@/api/ledger'
import {
  getRequiredFieldsByUnit,
  createRequiredFieldConfig,
  updateRequiredFieldConfig,
  batchCreateRequiredFieldConfig,
  batchUpdateRequiredFieldConfig
} from '@/api/requiredField'

export default {
  name: 'RequiredFieldManagement',
  components: {
    Refresh,
    Select,
    CircleClose,
    RefreshLeft,
    Search
  },
  
  setup() {
    // 数据
    const form = ref({
      unitName: ''
    })
    const unitList = ref([])
    const currentTemplate = ref({})
    const templateFields = ref([])
    const originalFields = ref([]) // 保存原始数据用于比较
    const searchText = ref('')
    const loading = ref(false)
    const saving = ref(false)
    
    // 分页
    const currentPage = ref(1)
    const pageSize = ref(50)
    
    // 计算属性
    const selectedUnit = computed(() => form.value.unitName)
    
    const requiredFieldCount = computed(() => {
      return templateFields.value.filter(field => field.isRequired).length
    })
    
    const filteredFields = computed(() => {
      let fields = [...templateFields.value]
      
      // 搜索过滤
      if (searchText.value) {
        const search = searchText.value.toLowerCase()
        fields = fields.filter(field => 
          (field.fieldLabel && field.fieldLabel.toLowerCase().includes(search)) ||
          (field.fieldName && field.fieldName.toLowerCase().includes(search))
        )
      }
      
      // 按sortOrder排序
      fields.sort((a, b) => {
        const orderA = a.sortOrder || 0
        const orderB = b.sortOrder || 0
        return orderA - orderB
      })
      
      return fields
    })
    
    const pagedFields = computed(() => {
      const start = (currentPage.value - 1) * pageSize.value
      const end = start + pageSize.value
      return filteredFields.value.slice(start, end)
    })
    
    // 方法：获取字段类型
    const getFieldType = (fieldName) => {
      if (!fieldName) return '其他'
      
      const fieldNameStr = fieldName.toLowerCase()
      
      if (fieldNameStr.includes('名称') || fieldNameStr.includes('描述') || 
          fieldNameStr.includes('备注') || fieldNameStr.includes('要求') ||
          fieldNameStr.includes('地址')) {
        return '文本'
      }
      if (fieldNameStr.includes('编码') || fieldNameStr.includes('号') || 
          fieldNameStr.includes('码')) {
        return '编码'
      }
      if (fieldNameStr.includes('时间') || fieldNameStr.includes('日期')) {
        return '时间'
      }
      if (fieldNameStr.includes('数量') || fieldNameStr.includes('单价') || 
          fieldNameStr.includes('总价') || fieldNameStr.includes('金额')) {
        return '数字'
      }
      if (fieldNameStr.includes('是否')) {
        return '布尔'
      }
      return '其他'
    }
    
    const getFieldTypeTag = (fieldName) => {
      const type = getFieldType(fieldName)
      const tagMap = {
        '文本': '',
        '编码': 'success',
        '时间': 'warning',
        '数字': 'info',
        '布尔': 'danger',
        '其他': 'info'
      }
      return tagMap[type] || 'info'
    }
    
    const getFieldStatus = (field) => {
      if (!field.id) return '未配置'
      return field.isRequired ? '已设为必填' : '已设为非必填'
    }
    
    // 加载单位列表
    const loadUnitList = async () => {
      try {
        const res = await getUnitList()
        if (res.code === 200 && res.data) {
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
          console.log('加载单位列表成功:', unitList.value.length, '个单位')
        }
      } catch (error) {
        console.error('加载单位列表失败:', error)
        ElMessage.error('加载单位列表失败')
      }
    }
    
    // 处理单位变更
    const handleUnitChange = async (unitName) => {
      if (!unitName) {
        currentTemplate.value = {}
        templateFields.value = []
        originalFields.value = []
        return
      }
      
      loading.value = true
      templateFields.value = []
      currentPage.value = 1 // 切换单位时重置到第一页
      
      try {
        console.log('开始加载单位配置:', unitName)
        
        // 获取模板
        const templateRes = await getTemplateByUnit(unitName)
        if (templateRes.code === 200 && templateRes.data) {
          currentTemplate.value = templateRes.data
          console.log('获取模板成功:', currentTemplate.value)
          
          // 获取模板字段
          const fieldsRes = await getTemplateFieldsByUnit(unitName)
          if (fieldsRes.code === 200 && fieldsRes.data) {
            // 按sortOrder排序
            const sortedFields = [...fieldsRes.data].sort((a, b) => {
              const orderA = a.sortOrder || 0
              const orderB = b.sortOrder || 0
              return orderA - orderB
            })
            
            console.log('获取模板字段成功:', sortedFields.length, '个字段')
            
            // 获取必填项配置
            try {
              const requiredRes = await getRequiredFieldsByUnit(unitName)
              if (requiredRes.code === 200 && requiredRes.data) {
                console.log('获取必填项配置成功:', requiredRes.data.length, '个配置')
                
                // 创建字段名到配置的映射
                const configMap = new Map()
                requiredRes.data.forEach(config => {
                  if (config.fieldName) {
                    configMap.set(config.fieldName, config)
                  }
                })
                
                // 合并字段信息
                templateFields.value = sortedFields.map(field => {
                  const config = configMap.get(field.fieldName)
                  if (config) {
                    console.log('找到字段配置:', field.fieldName, '->', config)
                    return {
                      ...field,
                      isRequired: config.isRequired || false,
                      requiredMessage: config.requiredMessage || `${field.fieldLabel}不能为空`,
                      validationRule: config.validationRule || '',
                      id: config.id || null,
                      saving: false
                    }
                  } else {
                    return {
                      ...field,
                      isRequired: false,
                      requiredMessage: '',
                      validationRule: '',
                      id: null,
                      saving: false
                    }
                  }
                })
                
                // 保存原始数据用于比较
                originalFields.value = JSON.parse(JSON.stringify(templateFields.value))
                
                console.log('合并后的字段:', templateFields.value.length)
                ElMessage.success(`已加载 ${unitName} 的字段配置，发现 ${requiredRes.data.length} 个必填项配置`)
              } else {
                // 没有必填项配置或获取失败
                console.log('没有找到必填项配置或获取失败:', requiredRes)
                templateFields.value = sortedFields.map(field => ({
                  ...field,
                  isRequired: false,
                  requiredMessage: '',
                  validationRule: '',
                  id: null,
                  saving: false
                }))
                originalFields.value = JSON.parse(JSON.stringify(templateFields.value))
                ElMessage.success(`已加载 ${unitName} 的字段配置，暂无必填项设置`)
              }
            } catch (error) {
              console.error('获取必填项配置失败:', error)
              // 即使获取配置失败，也显示字段
              templateFields.value = sortedFields.map(field => ({
                ...field,
                isRequired: false,
                requiredMessage: '',
                validationRule: '',
                id: null,
                saving: false
              }))
              originalFields.value = JSON.parse(JSON.stringify(templateFields.value))
              ElMessage.warning(`加载字段成功，但获取必填项配置失败`)
            }
          } else {
            ElMessage.error('获取模板字段失败')
          }
        } else {
          ElMessage.error('获取模板失败')
        }
      } catch (error) {
        console.error('加载字段配置失败:', error)
        ElMessage.error('加载字段配置失败: ' + error.message)
      } finally {
        loading.value = false
      }
    }
    
    // 处理搜索
    const handleSearch = () => {
      currentPage.value = 1 // 搜索时重置到第一页
    }
    
    // 清除搜索
    const clearSearch = () => {
      searchText.value = ''
      currentPage.value = 1 // 清除搜索时重置到第一页
    }
    
    // 处理字段变更
    const handleFieldChange = async (field) => {
      console.log('字段变更:', field.fieldName, 'isRequired:', field.isRequired, 'id:', field.id)
      
      field.saving = true
      
      try {
        const requestData = {
          templateId: currentTemplate.value.id,
          fieldName: field.fieldName,
          fieldLabel: field.fieldLabel,
          isRequired: field.isRequired,
          requiredMessage: field.isRequired ? (field.requiredMessage || `${field.fieldLabel}不能为空`) : '',
          validationRule: field.isRequired ? field.validationRule : ''
        }
        
        if (field.id) {
          // 更新现有配置
          requestData.id = field.id
          const res = await updateRequiredFieldConfig(requestData)
          if (res.code === 200) {
            field.id = res.data.id
            console.log('更新配置成功:', field.fieldName, '-> id:', field.id)
            ElMessage.success(`"${field.fieldLabel}" 已设为${field.isRequired ? '必填' : '非必填'}`)
          }
        } else {
          // 创建新配置
          const res = await createRequiredFieldConfig(requestData)
          if (res.code === 200) {
            field.id = res.data.id
            console.log('创建配置成功:', field.fieldName, '-> id:', field.id)
            ElMessage.success(`"${field.fieldLabel}" 已设为${field.isRequired ? '必填' : '非必填'}`)
          }
        }
      } catch (error) {
        console.error('保存配置失败:', error)
        // 恢复原始状态
        const originalField = originalFields.value.find(f => f.fieldName === field.fieldName)
        if (originalField) {
          field.isRequired = originalField.isRequired
          field.requiredMessage = originalField.requiredMessage
          field.validationRule = originalField.validationRule
          field.id = originalField.id
        } else {
          // 如果没有原始记录，设为非必填
          field.isRequired = false
          field.requiredMessage = ''
          field.validationRule = ''
          field.id = null
        }
        
        ElMessage.error(`"${field.fieldLabel}" 保存失败: ${error.message}`)
      } finally {
        field.saving = false
      }
    }
    
    // 全选
    const selectAllFields = async () => {
      try {
        await ElMessageBox.confirm(
          '确定要将当前页所有字段设为必填吗？',
          '确认全选',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        saving.value = true
        const fieldsToSave = pagedFields.value.filter(field => !field.isRequired)
        
        for (const field of fieldsToSave) {
          field.isRequired = true
          await handleFieldChange(field)
          await new Promise(resolve => setTimeout(resolve, 100)) // 避免请求过快
        }
        
        ElMessage.success(`已设置 ${fieldsToSave.length} 个字段为必填`)
      } catch (error) {
        if (error !== 'cancel') {
          console.error('全选失败:', error)
          ElMessage.error('全选失败')
        }
      } finally {
        saving.value = false
      }
    }
    
    // 设为全非必填
    const clearAllFields = async () => {
      try {
        await ElMessageBox.confirm(
          '确定要将当前页所有字段设为非必填吗？',
          '确认设为非必填',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        saving.value = true
        const fieldsToSave = pagedFields.value.filter(field => field.isRequired)
        
        for (const field of fieldsToSave) {
          field.isRequired = false
          await handleFieldChange(field)
          await new Promise(resolve => setTimeout(resolve, 100)) // 避免请求过快
        }
        
        ElMessage.success(`已设置 ${fieldsToSave.length} 个字段为非必填`)
      } catch (error) {
        if (error !== 'cancel') {
          console.error('设为非必填失败:', error)
          ElMessage.error('设为非必填失败')
        }
      } finally {
        saving.value = false
      }
    }
    
    // 恢复默认
    const resetToDefault = async () => {
      try {
        await ElMessageBox.confirm(
          '确定要恢复默认设置吗？这将把常用字段设为必填。',
          '确认恢复默认',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        saving.value = true
        
        // 常用的必填字段（根据您的需求调整）
        const commonRequiredFields = [
          '项目名称',
          'erp系统编码_11位码_',
          '采购业务经办人员名字',
          '需求数量',
          '供应商名称',
          '单价_含税_元_',
          '合同签订时间'
        ]
        
        // 先获取所有字段的当前状态
        const fieldsToUpdate = []
        
        for (const field of templateFields.value) {
          const shouldBeRequired = commonRequiredFields.includes(field.fieldName) || 
                                  commonRequiredFields.includes(field.fieldLabel)
          
          if (field.isRequired !== shouldBeRequired) {
            field.isRequired = shouldBeRequired
            if (shouldBeRequired) {
              field.requiredMessage = `${field.fieldLabel}不能为空`
            } else {
              field.requiredMessage = ''
              field.validationRule = ''
            }
            fieldsToUpdate.push(field)
          }
        }
        
        // 批量更新
        for (const field of fieldsToUpdate) {
          await handleFieldChange(field)
          await new Promise(resolve => setTimeout(resolve, 100)) // 避免请求过快
        }
        
        ElMessage.success(`已恢复默认设置，${fieldsToUpdate.length} 个字段已更新`)
      } catch (error) {
        if (error !== 'cancel') {
          console.error('恢复默认失败:', error)
          ElMessage.error('恢复默认失败')
        }
      } finally {
        saving.value = false
      }
    }
    
    // 保存所有设置
    const handleSaveAll = async () => {
      saving.value = true
      
      try {
        // 找出需要更新的字段（有变化或新建的字段）
        const fieldsToUpdate = templateFields.value.filter(field => {
          // 如果有ID但状态有变化
          if (field.id) {
            const original = originalFields.value.find(f => f.id === field.id)
            if (!original) return true
            return field.isRequired !== original.isRequired ||
                   field.requiredMessage !== original.requiredMessage ||
                   field.validationRule !== original.validationRule
          }
          // 如果没有ID但是必填的字段
          return field.isRequired
        })
        
        if (fieldsToUpdate.length === 0) {
          ElMessage.info('没有需要保存的变更')
          return
        }
        
        await ElMessageBox.confirm(
          `确定要保存 ${fieldsToUpdate.length} 个字段的设置吗？`,
          '确认保存',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        // 批量保存
        for (const field of fieldsToUpdate) {
          await handleFieldChange(field)
          await new Promise(resolve => setTimeout(resolve, 50)) // 避免请求过快
        }
        
        // 更新原始数据
        originalFields.value = JSON.parse(JSON.stringify(templateFields.value))
        
        ElMessage.success(`已保存 ${fieldsToUpdate.length} 个字段的设置`)
      } catch (error) {
        if (error !== 'cancel') {
          console.error('保存失败:', error)
          ElMessage.error('保存失败: ' + error.message)
        }
      } finally {
        saving.value = false
      }
    }
    
    // 分页处理
    const handleSizeChange = (size) => {
      pageSize.value = size
      currentPage.value = 1 // 修改每页大小时重置到第一页
    }
    
    const handleCurrentChange = (page) => {
      currentPage.value = page
    }
    
    // 初始化
    onMounted(() => {
      loadUnitList()
    })
    
    // 监听单位变化时重置分页
    watch(selectedUnit, () => {
      currentPage.value = 1
    })
    
    return {
      form,
      unitList,
      currentTemplate,
      templateFields,
      searchText,
      loading,
      saving,
      currentPage,
      pageSize,
      selectedUnit,
      requiredFieldCount,
      filteredFields,
      pagedFields,
      
      // 方法
      loadUnitList,
      handleUnitChange,
      handleSearch,
      clearSearch,
      handleFieldChange,
      selectAllFields,
      clearAllFields,
      resetToDefault,
      handleSaveAll,
      handleSizeChange,
      handleCurrentChange,
      getFieldType,
      getFieldTypeTag,
      getFieldStatus
    }
  }
}
</script>

<style scoped>
.required-field-management {
  padding: 20px;
}

.unit-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.batch-operations {
  margin-top: 20px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
}

.stat-info {
  font-size: 14px;
  color: #666;
}

.stat-info .el-tag {
  margin: 0 5px;
}

.fields-card {
  margin-top: 20px;
}

.filter-tags {
  margin-bottom: 15px;
}

.field-label {
  display: flex;
  align-items: center;
}

.field-name {
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.loading-container {
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .required-field-management {
    padding: 10px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .batch-operations {
    flex-direction: column;
    gap: 10px;
  }
}
</style>