<template>
  <el-dialog
    v-model="dialogVisible"
    title="上传错误详情"
    width="900px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    :modal="true"
    :lock-scroll="true"
    class="upload-error-dialog"
  >
    <!-- 错误摘要 -->
    <el-alert
      :title="errorSummary"
      type="error"
      show-icon
      :closable="false"
      style="margin-bottom: 20px"
    />
    
    <!-- 错误统计 -->
    <div class="error-stats" v-if="errorDetails.length > 0">
      <el-descriptions :column="3" border size="small">
        <el-descriptions-item label="总行数">
          {{ totalRows }}
        </el-descriptions-item>
        <el-descriptions-item label="错误行数">
          <el-tag type="danger">{{ errorCount }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="成功行数">
          <el-tag type="success">{{ successRows }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </div>
    
    <!-- 错误详情表格 -->
    <div class="error-table" v-if="errorDetails.length > 0">
      <el-table
        :data="errorDetails"
        border
        stripe
        height="400"
        style="width: 100%; margin-top: 20px"
      >
        <el-table-column 
          prop="row" 
          label="行号" 
          width="80"
          align="center"
        >
          <template #default="{ row }">
            <el-tag type="danger" size="small" v-if="row.row !== '-'">
              第{{ row.row }}行
            </el-tag>
            <span v-else>{{ row.row }}</span>
          </template>
        </el-table-column>
        
        <el-table-column 
          prop="excelRow" 
          label="Excel行号" 
          width="100"
          align="center"
        >
          <template #default="{ row }">
            {{ row.excelRow }}
          </template>
        </el-table-column>
        
        <el-table-column 
          prop="field" 
          label="字段名称" 
          width="150"
        >
          <template #default="{ row }">
            <div class="field-info">
              <div class="field-name">{{ row.field }}</div>
              <div class="field-label" v-if="row.fieldLabel && row.fieldLabel !== row.field">
                <small>{{ row.fieldLabel }}</small>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column 
          prop="message" 
          label="错误信息"
          min-width="300"
        >
          <template #default="{ row }">
            <div class="error-message">
              <el-icon color="#F56C6C" style="margin-right: 5px">
                <Warning />
              </el-icon>
              {{ row.message }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column 
          label="字段值" 
          width="120"
        >
          <template #default="{ row }">
            <span :class="{ 'empty-value': !row.value || row.value === '-' }">
              {{ row.value || row.value === '' ? row.value : '[空值]' }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 空状态 -->
    <div v-else class="empty-state">
      <el-empty description="暂无错误详情" />
    </div>
    
    <!-- 错误解决建议 -->
    <el-collapse v-model="activeCollapse" style="margin-top: 20px">
      <el-collapse-item name="suggestions" title="错误解决建议">
        <div class="suggestions-content">
          <el-alert
            title="必填项错误处理指南"
            type="info"
            :closable="false"
            style="margin-bottom: 15px"
          />
          
          <div class="suggestion-list">
            <h4>常见错误及解决方案：</h4>
            <ul>
              <li><strong>必填项为空</strong>：请检查Excel文件，确保必填字段都有值</li>
              <li><strong>字段格式错误</strong>：确保日期、数字等字段格式正确</li>
              <li><strong>数据重复</strong>：检查是否有重复的数据行</li>
              <li><strong>编码错误</strong>：确保ERP编码、物料编码等格式正确</li>
            </ul>
            
            <h4>修改建议：</h4>
            <ol>
              <li>下载错误报告，在Excel中定位到错误行</li>
              <li>根据错误提示修改相应字段的值</li>
              <li>保存修改后的Excel文件</li>
              <li>重新上传修改后的文件</li>
            </ol>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="downloadErrorReport" :disabled="errorDetails.length === 0">
          <el-icon><Download /></el-icon>
          下载错误报告
        </el-button>
        <el-button @click="handleClose">
          关闭窗口 ({{ countdown }}秒)
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { 
  Warning, 
  Download
} from '@element-plus/icons-vue'

export default {
  name: 'UploadErrorDialog',
  components: {
    Warning,
    Download
  },
  
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    errorMessage: {
      type: String,
      default: ''
    },
    uploadData: {
      type: Object,
      default: () => ({})
    },
    autoShow: {
      type: Boolean,
      default: false
    }
  },
  
  emits: ['update:modelValue', 'close'],
  
  setup(props, { emit }) {
    const dialogVisible = ref(false)
    const activeCollapse = ref(['suggestions'])
    const countdown = ref(10) // 10秒后可以关闭
    let countdownTimer = null
    
    // 监听visible变化
    watch(() => props.modelValue, (val) => {
      dialogVisible.value = val
      if (val) {
        startCountdown()
      } else {
        stopCountdown()
      }
    })
    
    // 监听autoShow属性
    watch(() => props.autoShow, (val) => {
      if (val && !dialogVisible.value) {
        dialogVisible.value = true
        startCountdown()
      }
    })
    
    watch(dialogVisible, (val) => {
      emit('update:modelValue', val)
      if (!val) {
        stopCountdown()
        emit('close')
      }
    })
    
    // 倒计时
    const startCountdown = () => {
      countdown.value = 10
      stopCountdown()
      
      countdownTimer = setInterval(() => {
        if (countdown.value > 0) {
          countdown.value--
        } else {
          stopCountdown()
        }
      }, 1000)
    }
    
    const stopCountdown = () => {
      if (countdownTimer) {
        clearInterval(countdownTimer)
        countdownTimer = null
      }
    }
    
    // 处理关闭
    const handleClose = () => {
      if (countdown.value <= 0) {
        dialogVisible.value = false
      }
    }
    
    // 解析错误信息
    const errorDetails = computed(() => {
      if (!props.errorMessage || typeof props.errorMessage !== 'string') {
        return []
      }
      
      const details = []
      const lines = props.errorMessage.split('\n')
      
      lines.forEach(line => {
        const trimmedLine = line.trim()
        if (!trimmedLine) return
        
        try {
          // 解析格式：第X行: 字段标签为必填项，不能为空
          const rowMatch = trimmedLine.match(/第(\d+)行/)
          const fieldMatch = trimmedLine.match(/，(.*?)为必填项/)
          const colonIndex = trimmedLine.indexOf(':')
          
          if (rowMatch) {
            const rowNum = parseInt(rowMatch[1])
            const fieldName = fieldMatch ? fieldMatch[1] : '未知字段'
            
            details.push({
              row: rowNum,
              excelRow: rowNum,
              field: getFieldKey(fieldName),
              fieldLabel: fieldName,
              message: colonIndex > -1 ? trimmedLine.substring(colonIndex + 2) : trimmedLine,
              value: ''
            })
          } else if (trimmedLine.includes('未找到对应列')) {
            // 处理字段未找到的错误
            const fieldMatch = trimmedLine.match(/'(.*?)'在Excel中未找到对应列/)
            if (fieldMatch) {
              details.push({
                row: '-',
                excelRow: '-',
                field: getFieldKey(fieldMatch[1]),
                fieldLabel: fieldMatch[1],
                message: trimmedLine,
                value: '-'
              })
            }
          } else {
            // 通用错误
            details.push({
              row: '-',
              excelRow: '-',
              field: '通用错误',
              fieldLabel: '通用错误',
              message: trimmedLine,
              value: '-'
            })
          }
        } catch (error) {
          console.warn('解析错误行失败:', error)
          // 如果解析失败，添加原始行
          details.push({
            row: '-',
            excelRow: '-',
            field: '解析错误',
            fieldLabel: '解析错误',
            message: trimmedLine,
            value: '-'
          })
        }
      })
      
      return details
    })
    
    // 获取字段键名（将中文标签转为字段名）
    const getFieldKey = (fieldLabel) => {
      const fieldMap = {
        '项目名称': 'field_0',
        '子项目名称': 'field_1',
        '项目批复文号': 'field_2',
        '项目批复时间': 'field_3',
        '物料组_9位码_': 'field_4',
        'erp系统编码_11位码_': 'field_5',
        '大erp系统编码_15位码_': 'field_6',
        '大erp物资描述_名称_规格型号_': 'field_7',
        '物料组_8位码新_': 'field_8',
        'erp系统编码_11位码新_': 'field_9',
        'erp物资描述_名称_规格型号_': 'field_10',
        '辅助物料描述_名称_型号_': 'field_11',
        '技术标准_要求_': 'field_12',
        '采购业务经办人员名字': 'field_13',
        '计划类型_资金渠道_': 'field_14',
        '需求计划编号': 'field_15',
        '采购计划单号': 'field_16',
        '计划委托人': 'field_17',
        '项目负责人': 'field_18',
        '计划分交时间': 'field_19',
        '物资级别_一级_二级_': 'field_20',
        '是否监造': 'field_21',
        '是否检测': 'field_22',
        '控制总价_元_不含税_含采保费_': 'field_23',
        '计量单位': 'field_24',
        '需求数量': 'field_25',
        '需求到货时间': 'field_26',
        '到货性质_直达_入库_': 'field_27',
        '到货详细地址': 'field_28',
        '计划阶段备注': 'field_29',
        '采购方案号': 'field_30',
        '采购方式_一级目录_二级目录_竞争性谈判_询价_单一来源_': 'field_31',
        '_框架_一单一采_合同号': 'field_32',
        '报审序号': 'field_33',
        '_即买即结_框架下的订单_订单号': 'field_34',
        '供应商编码': 'field_35',
        '供应商名称': 'field_36',
        '供应方联系人及电话': 'field_37',
        '新计量单位': 'field_38',
        '新采购数量': 'field_39',
        '单价_不含税_元_': 'field_40',
        '单价_含税_元_': 'field_41',
        '新单价_含税_元_': 'field_42',
        '总价_不含税_元_': 'field_43',
        '总价_含税_元_': 'field_44',
        '订货时间': 'field_45',
        '当前采购进度': 'field_46',
        '结算要求_当年必结_跨年结算_': 'field_47',
        '合同签订时间': 'field_48',
        '约定交货时间': 'field_49',
        '实际到货时间': 'field_50',
        '采购阶段备注': 'field_51',
        'erp申请号': 'field_52',
        'erp采购订单号': 'field_53',
        '结算形式_暂估_正常入账_': 'field_54',
        '发票预制号': 'field_55',
        '结算时间': 'field_56',
        '暂估闭环时间': 'field_57',
        '与用户结算时间': 'field_58',
        'erp转储订单号': 'field_59',
        '备注': 'field_60',
        '大erp订单号': 'field_61'
      }
      
      return fieldMap[fieldLabel] || fieldLabel
    }
    
    // 错误统计
    const errorCount = computed(() => errorDetails.value.length)
    const totalRows = computed(() => props.uploadData?.totalRows || 0)
    const successRows = computed(() => props.uploadData?.successRows || 0)
    
    // 错误摘要
    const errorSummary = computed(() => {
      if (errorCount.value === 0) return '未发现错误'
      
      const requiredErrors = errorDetails.value.filter(e => 
        e.message.includes('必填项') || e.message.includes('不能为空')
      ).length
      
      const formatErrors = errorDetails.value.filter(e => 
        e.message.includes('格式') || e.message.includes('验证')
      ).length
      
      const missingColumnErrors = errorDetails.value.filter(e => 
        e.message.includes('未找到对应列')
      ).length
      
      let summary = `发现 ${errorCount.value} 个错误：`
      
      if (requiredErrors > 0) {
        summary += ` ${requiredErrors} 个必填项错误；`
      }
      
      if (formatErrors > 0) {
        summary += ` ${formatErrors} 个格式错误；`
      }
      
      if (missingColumnErrors > 0) {
        summary += ` ${missingColumnErrors} 个字段缺失；`
      }
      
      summary += ' 请根据下方错误详情修改Excel文件后重新上传。'
      
      return summary
    })
    
    // 下载错误报告
    const downloadErrorReport = () => {
      if (errorDetails.value.length === 0) return
      
      const timestamp = new Date().toLocaleString()
      const uploadNo = props.uploadData?.uploadNo || '未知'
      const unitName = props.uploadData?.unitName || '未知'
      
      const reportContent = `# 台账上传错误报告\n` +
        `生成时间：${timestamp}\n` +
        `上传批次：${uploadNo}\n` +
        `单位名称：${unitName}\n` +
        `\n` +
        `## 错误统计\n` +
        `- 总行数：${totalRows.value}\n` +
        `- 成功行数：${successRows.value}\n` +
        `- 错误行数：${errorCount.value}\n` +
        `\n` +
        `## 错误详情\n` +
        errorDetails.value.map((error, index) => 
          `${index + 1}. 第${error.row}行 [${error.fieldLabel}]：${error.message}`
        ).join('\n') +
        `\n\n` +
        `## 解决建议\n` +
        `1. 请检查Excel文件中标记为错误的行\n` +
        `2. 确保必填字段都有正确的值\n` +
        `3. 验证数据格式是否符合要求\n` +
        `4. 修改后重新上传\n`
      
      try {
        const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `upload_errors_${uploadNo || Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      } catch (error) {
        console.error('下载错误报告失败:', error)
      }
    }
    
    // 组件卸载时清理定时器
    onUnmounted(() => {
      stopCountdown()
    })
    
    return {
      dialogVisible,
      activeCollapse,
      errorDetails,
      errorCount,
      totalRows,
      successRows,
      errorSummary,
      countdown,
      downloadErrorReport,
      handleClose,
      getFieldKey
    }
  }
}
</script>

<style scoped>
.error-stats {
  margin-bottom: 20px;
}

.field-info {
  line-height: 1.4;
}

.field-name {
  font-weight: 500;
}

.field-label {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.error-message {
  display: flex;
  align-items: flex-start;
  color: #f56c6c;
}

.empty-value {
  color: #c0c4cc;
  font-style: italic;
}

.suggestions-content {
  padding: 10px;
}

.suggestion-list {
  line-height: 1.8;
}

.suggestion-list h4 {
  margin: 10px 0 5px 0;
  color: #409EFF;
}

.suggestion-list ul,
.suggestion-list ol {
  margin-left: 20px;
  margin-bottom: 15px;
}

.suggestion-list li {
  margin-bottom: 5px;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
}

/* 对话框样式 */
:deep(.upload-error-dialog) {
  min-height: 700px;
}

:deep(.upload-error-dialog .el-dialog__body) {
  max-height: 70vh;
  overflow-y: auto;
}

:deep(.upload-error-dialog .el-dialog__header) {
  background: #fef0f0;
  border-bottom: 1px solid #fde2e2;
}

:deep(.upload-error-dialog .el-dialog__title) {
  color: #f56c6c;
}
</style>