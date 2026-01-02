<template>
    <div class="upload-history">
      <div class="filter-bar">
        <el-input
          v-model="filterKeyword"
          placeholder="搜索文件名"
          style="width: 200px; margin-right: 10px;"
          clearable
        />
        <el-button @click="loadHistory">刷新</el-button>
      </div>
      
      <el-table
        :data="filteredHistory"
        style="width: 100%"
        stripe
        height="400"
        @row-click="handleRowClick"
      >
        <el-table-column prop="uploadNo" label="批次号" width="160" />
        <el-table-column prop="unitName" label="单位" width="120" />
        <el-table-column prop="fileName" label="文件名" />
        <el-table-column prop="totalRows" label="总行数" width="80" />
        <el-table-column prop="successRows" label="成功行" width="80">
          <template #default="{ row }">
            <span style="color: #67c23a">{{ row.successRows }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="failedRows" label="失败行" width="80">
          <template #default="{ row }">
            <span style="color: #f56c6c" v-if="row.failedRows > 0">{{ row.failedRows }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="importStatus" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.importStatus)">
              {{ getStatusText(row.importStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="uploadTime" label="上传时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.uploadTime) }}
          </template>
        </el-table-column>
      </el-table>
    </div>
  </template>
  
  <script>
  import { ref, reactive, computed, onMounted } from 'vue'
  import { getUploadHistory } from '@/api/ledger'
  
  export default {
    name: 'UploadHistory',
    props: {
      unitName: {
        type: String,
        default: ''
      }
    },
    emits: ['select-upload'],
    setup(props, { emit }) {
      const filterKeyword = ref('')
      const historyList = ref([])
      
      const filteredHistory = computed(() => {
        if (!filterKeyword.value) {
          return historyList.value
        }
        const keyword = filterKeyword.value.toLowerCase()
        return historyList.value.filter(item => 
          item.fileName.toLowerCase().includes(keyword) ||
          item.uploadNo.toLowerCase().includes(keyword)
        )
      })
      
      const loadHistory = async () => {
        try {
          const res = await getUploadHistory(props.unitName, null)
          if (res.code === 200) {
            historyList.value = res.data || []
          }
        } catch (error) {
          console.error('加载上传历史失败:', error)
        }
      }
      
      const handleRowClick = (row) => {
        emit('select-upload', row)
      }
      
      const getStatusType = (status) => {
        const typeMap = {
          'SUCCESS': 'success',
          'PARTIAL_SUCCESS': 'warning',
          'FAILED': 'danger',
          'PROCESSING': 'info',
          'REPLACED': 'info'
        }
        return typeMap[status] || 'info'
      }
      
      const getStatusText = (status) => {
        const textMap = {
          'SUCCESS': '成功',
          'PARTIAL_SUCCESS': '部分成功',
          'FAILED': '失败',
          'PROCESSING': '处理中',
          'REPLACED': '已替换'
        }
        return textMap[status] || status
      }
      
      const formatDateTime = (dateTime) => {
        if (!dateTime) return ''
        try {
          const date = new Date(dateTime)
          return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          }).replace(/\//g, '-')
        } catch (e) {
          return dateTime
        }
      }
      
      onMounted(() => {
        loadHistory()
      })
      
      return {
        filterKeyword,
        historyList,
        filteredHistory,
        loadHistory,
        handleRowClick,
        getStatusType,
        getStatusText,
        formatDateTime
      }
    }
  }
  </script>
  
  <style scoped>
  .upload-history {
    height: 100%;
  }
  
  .filter-bar {
    margin-bottom: 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  :deep(.el-table__row) {
    cursor: pointer;
  }
  
  :deep(.el-table__row:hover) {
    background-color: #f5f7fa;
  }
  </style>