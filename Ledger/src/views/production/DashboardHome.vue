<template>
  <div class="dashboard-home">
    <el-row :gutter="20" class="welcome-section">
      <el-col :span="24">
        <el-card shadow="hover" class="welcome-card">
          <template #header>
            <div class="card-header">
              <h2>欢迎回来，{{ userInfo?.nickname || userInfo?.username || '生产员' }}！</h2>
              <div class="header-actions">
                <el-tag type="success" size="large">
                  {{ userInfo?.userType === 'ADMIN' ? '管理员' : '生产账号' }}
                </el-tag>
                <el-date-picker
                  v-model="selectedYear"
                  type="year"
                  placeholder="选择年份"
                  format="YYYY"
                  value-format="YYYY"
                  @change="handleYearChange"
                  style="width: 120px; margin-left: 20px;"
                />
                <el-select
                  v-model="selectedUnit"
                  placeholder="选择单位"
                  clearable
                  @change="handleUnitChange"
                  style="width: 150px; margin-left: 20px;"
                >
                  <el-option
                    v-for="unit in unitList"
                    :key="unit"
                    :label="unit"
                    :value="unit"
                  />
                </el-select>
              </div>
            </div>
          </template>
          
          <div class="welcome-content">
            <el-space direction="vertical" :size="20">
              <p class="system-status">
                台账数据管理 | 当前查看年份：{{ selectedYear }}年 | 当前单位：{{ selectedUnit || '全部' }} | 系统数据统计
              </p>
              <div class="quick-actions">
                <el-button :icon="Upload" @click="handleUploadLedger" type="primary">
                  上传台账
                </el-button>
                <el-button :icon="Search" @click="handleQueryLedger">
                  查询台账
                </el-button>
                <el-dropdown @command="handleExportCommand">
                  <el-button :icon="Download">
                    导出台账
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="selected">导出选中数据</el-dropdown-item>
                      <el-dropdown-item command="unit">按单位导出</el-dropdown-item>
                      <el-dropdown-item command="template">按模板导出</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </el-space>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 台账数据统计 -->
    <el-row :gutter="20" class="stats-section">
      <el-col :span="12">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #FF6B35;">
              <el-icon :size="24" color="white">
                <Files />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ yearTotalLedgers }}</div>
              <div class="stat-label">{{ selectedYear }}年台账总数</div>
              <div class="stat-trend" v-if="yearTrend !== 0" :class="yearTrend > 0 ? 'trend-up' : 'trend-down'">
                <el-icon :size="12">
                  <component :is="yearTrend > 0 ? ArrowUp : ArrowDown" />
                </el-icon>
                <span>{{ Math.abs(yearTrend) }}%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #4ECDC4;">
              <el-icon :size="24" color="white">
                <Calendar />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ monthCompleted }}</div>
              <div class="stat-label">本月上传台账</div>
              <div class="stat-trend" v-if="monthTrend !== 0" :class="monthTrend > 0 ? 'trend-up' : 'trend-down'">
                <el-icon :size="12">
                  <component :is="monthTrend > 0 ? ArrowUp : ArrowDown" />
                </el-icon>
                <span>{{ Math.abs(monthTrend) }}%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 待完成任务和最近台账 -->
    <el-row :gutter="20" class="tasks-section">
      <!-- <el-col :span="12">
        <el-card shadow="hover" class="tasks-card">
          <template #header>
            <div class="tasks-header">
              <h3>待完成任务</h3>
              <el-button type="primary" link size="small" @click="refreshPendingTasks">
                刷新
              </el-button>
            </div>
          </template>
          
          <el-table 
            :data="pendingTasks" 
            style="width: 100%"
            v-loading="pendingLoading"
            :empty-text="'暂无待完成任务'"
          >
            <el-table-column prop="rowNumber" label="行号" width="80">
              <template #default="{ row }">
                <span>第{{ row.rowNumber }}行</span>
              </template>
            </el-table-column>
            <el-table-column prop="unitName" label="单位" />
            <el-table-column prop="fieldName" label="字段" width="120">
              <template #default="{ row }">
                <el-tag size="small" type="warning">{{ row.fieldName }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="当前值" width="120">
              <template #default="{ row }">
                <span>{{ row.fieldValue || '空' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.fieldValue === '已订货' ? 'success' : 'warning'" size="small">
                  {{ row.fieldValue === '已订货' ? '已完成' : '待完成' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="handleEditTask(row)">
                  去编辑
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col> -->

      <el-col :span="12">
        <el-card shadow="hover" class="recent-card">
          <template #header>
            <div class="recent-header">
              <h3>最近上传的台账</h3>
              <el-button type="primary" link size="small" @click="refreshRecentUploads">
                查看全部
              </el-button>
            </div>
          </template>
          
          <div class="recent-list" v-loading="recentLoading">
            <div v-for="upload in recentUploads" :key="upload.id" class="recent-item">
              <div class="ledger-info">
                <el-icon :size="20" color="#FF6B35">
                  <Document />
                </el-icon>
                <div class="ledger-details">
                  <div class="ledger-name">{{ upload.fileName }}</div>
                  <div class="ledger-meta">
                    <span class="ledger-time">{{ formatTime(upload.uploadTime) }}</span>
                    <span class="ledger-size">{{ formatFileSize(upload.fileSize) }}</span>
                    <span class="ledger-unit">{{ upload.unitName }}</span>
                  </div>
                </div>
              </div>
              <el-tag :type="upload.importStatus === 'SUCCESS' ? 'success' : 'warning'" size="small">
                {{ getStatusText(upload.importStatus) }}
              </el-tag>
            </div>
            <div v-if="recentUploads.length === 0" class="empty-tips">
              暂无上传记录
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { ElMessage } from 'element-plus'
import {
  Upload,
  Search,
  Download,
  Document,
  Files,
  Calendar,
  ArrowUp,
  ArrowDown,
  Edit
} from '@element-plus/icons-vue'

import {
  getLedgerStats,
  getYearLedgerCount,
  getMonthLedgerCount,
  getPendingTasks,
  getRecentUploads,
  getUnitList,
  queryMultiFieldsMyLedgerData
} from '@/api/ledger'

export default {
  name: 'DashboardHome',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()

    // 用户信息
    const userInfo = computed(() => authStore.user)
    
    // 年份选择
    const selectedYear = ref(new Date().getFullYear().toString())
    
    // 单位选择
    const selectedUnit = ref('')
    const unitList = ref([])
    
    // 统计数据
    const yearTotalLedgers = ref(0)
    const monthCompleted = ref(0)
    const yearTrend = ref(0)
    const monthTrend = ref(0)
    
    // 待完成任务
    const pendingTasks = ref([])
    const pendingLoading = ref(false)
    
    // 最近上传记录
    const recentUploads = ref([])
    const recentLoading = ref(false)
    
    // 初始化加载数据
    const loadDashboardData = async () => {
      try {
        // 获取单位列表
        await loadUnitList()
        
        // 获取年度统计数据
        await loadYearStats()
        
        // 获取本月数据
        await loadMonthStats()
        
        // 获取待完成任务
        await loadPendingTasks()
        
        // 获取最近上传记录
        await loadRecentUploads()
      } catch (error) {
        console.error('加载仪表板数据失败:', error)
      }
    }
    
    // 加载单位列表
    const loadUnitList = async () => {
      try {
        const res = await getUnitList()
        if (res.code === 200 && res.data && res.data.units) {
          unitList.value = res.data.units
        }
      } catch (error) {
        console.error('加载单位列表失败:', error)
        ElMessage.error('加载单位列表失败')
      }
    }
    
    // 加载年度统计数据（当前用户在当前单位的数据）
    const loadYearStats = async () => {
      try {
        const year = parseInt(selectedYear.value)
        const unitName = selectedUnit.value
        
        // 构建查询条件：当前年份 + 当前单位 + 当前用户
        const request = {
          startTime: `${year}-01-01T00:00:00`,
          endTime: `${year}-12-31T23:59:59`,
          unitName: unitName || undefined,
          viewOwnOnly: true, // 只看自己的数据
          page: 1,
          size: 1
        }
        
        const res = await queryMultiFieldsMyLedgerData(request)
        yearTotalLedgers.value = res.data?.totalElements || 0
        
        // 计算趋势（与去年对比）
        if (year > 2020) {
          const lastYearRequest = {
            startTime: `${year - 1}-01-01T00:00:00`,
            endTime: `${year - 1}-12-31T23:59:59`,
            unitName: unitName || undefined,
            viewOwnOnly: true,
            page: 1,
            size: 1
          }
          
          const lastYearRes = await queryMultiFieldsMyLedgerData(lastYearRequest)
          const lastYearTotal = lastYearRes.data?.totalElements || 0
          
          if (lastYearTotal > 0) {
            yearTrend.value = ((yearTotalLedgers.value - lastYearTotal) / lastYearTotal * 100).toFixed(1)
          }
        }
      } catch (error) {
        console.error('加载年度统计数据失败:', error)
        ElMessage.error('加载统计数据失败')
      }
    }
    
    // 加载本月统计数据（当前用户在当前单位的数据）
    const loadMonthStats = async () => {
      try {
        const currentDate = new Date()
        const year = currentDate.getFullYear()
        const month = currentDate.getMonth() + 1
        
        // 计算本月开始和结束时间
        const startDate = new Date(year, month - 1, 1)
        const endDate = new Date(year, month, 0)
        
        const startTime = startDate.toISOString().split('T')[0] + 'T00:00:00'
        const endTime = endDate.toISOString().split('T')[0] + 'T23:59:59'
        
        const unitName = selectedUnit.value
        
        const request = {
          startTime,
          endTime,
          unitName: unitName || undefined,
          viewOwnOnly: true, // 只看自己的数据
          page: 1,
          size: 1
        }
        
        const res = await queryMultiFieldsMyLedgerData(request)
        monthCompleted.value = res.data?.totalElements || 0
        
        // 计算与上月对比
        if (month > 1) {
          const lastMonthStartDate = new Date(year, month - 2, 1)
          const lastMonthEndDate = new Date(year, month - 1, 0)
          
          const lastMonthStartTime = lastMonthStartDate.toISOString().split('T')[0] + 'T00:00:00'
          const lastMonthEndTime = lastMonthEndDate.toISOString().split('T')[0] + 'T23:59:59'
          
          const lastMonthRequest = {
            startTime: lastMonthStartTime,
            endTime: lastMonthEndTime,
            unitName: unitName || undefined,
            viewOwnOnly: true,
            page: 1,
            size: 1
          }
          
          const lastMonthRes = await queryMultiFieldsMyLedgerData(lastMonthRequest)
          const lastMonthTotal = lastMonthRes.data?.totalElements || 0
          
          if (lastMonthTotal > 0) {
            monthTrend.value = ((monthCompleted.value - lastMonthTotal) / lastMonthTotal * 100).toFixed(1)
          }
        }
      } catch (error) {
        console.error('加载本月统计数据失败:', error)
      }
    }
    
    // 加载待完成任务（当前用户的数据中，采购进度不是"已订货"的记录）
    const loadPendingTasks = async () => {
      pendingLoading.value = true
      try {
        const year = parseInt(selectedYear.value)
        const unitName = selectedUnit.value
        
        // 使用多字段查询，查询当前用户的数据中，采购进度不是"已订货"的记录
        const request = {
          startTime: `${year}-01-01T00:00:00`,
          endTime: `${year}-12-31T23:59:59`,
          unitName: unitName || undefined,
          purchaseProgress: '已订货', // 查询已订货的记录
          fuzzySearch: true,
          viewOwnOnly: true,
          page: 1,
          size: 10
        }
        
        const res = await queryMultiFieldsMyLedgerData(request)
        
        if (res.code === 200 && res.data && res.data.data) {
          // 过滤出采购进度不是"已订货"的记录，或者采购进度为空的记录
          pendingTasks.value = res.data.data
            .filter(item => {
              // 获取采购进度字段值
              const purchaseProgress = item.fieldData?.['当前采购进度'] || item.fieldData?.['purchaseProgress']
              return purchaseProgress !== '已订货' && purchaseProgress !== undefined
            })
            .map(item => ({
              id: item.id,
              rowNumber: item.rowNumber,
              unitName: item.unitName,
              templateName: item.templateName,
              fieldName: '采购进度',
              fieldValue: item.fieldData?.['当前采购进度'] || item.fieldData?.['purchaseProgress'] || '空',
              fieldData: item.fieldData
            }))
            .slice(0, 5) // 只显示前5条
        }
      } catch (error) {
        console.error('加载待完成任务失败:', error)
      } finally {
        pendingLoading.value = false
      }
    }
    
    // 加载最近上传记录
    const loadRecentUploads = async () => {
      recentLoading.value = true
      try {
        const res = await getRecentUploads(1, 5)
        
        if (res.code === 200 && res.data) {
          recentUploads.value = res.data
        }
      } catch (error) {
        console.error('加载最近上传记录失败:', error)
      } finally {
        recentLoading.value = false
      }
    }
    
    // 年份改变
    const handleYearChange = async () => {
      await loadDashboardData()
    }
    
    // 单位改变
    const handleUnitChange = async () => {
      await loadDashboardData()
    }
    
    // 刷新待完成任务
    const refreshPendingTasks = async () => {
      await loadPendingTasks()
    }
    
    // 刷新最近上传记录
    const refreshRecentUploads = async () => {
      router.push('/production/ledger/view')
    }
    
    // 处理编辑任务
    const handleEditTask = (task) => {
      // 跳转到台账编辑页面，传递台账ID
      router.push({
        path: '/production/ledger/view',
        query: { 
          editId: task.id,
          unitName: task.unitName,
          year: selectedYear.value
        }
      })
    }
    
    // 上传台账
    const handleUploadLedger = () => {
      router.push('/production/ledger/upload')
    }
    
    // 查询台账
    const handleQueryLedger = () => {
      const query = {}
      if (selectedYear.value) {
        query.year = selectedYear.value
      }
      if (selectedUnit.value) {
        query.unitName = selectedUnit.value
      }
      router.push({
        path: '/production/ledger/view',
        query
      })
    }
    
    // 处理导出命令
    const handleExportCommand = (command) => {
      switch (command) {
        case 'selected':
          ElMessage.info('请在台账查询页面选择数据后导出')
          break
        case 'unit':
          // 跳转到单位导出页面或打开对话框
          handleExportByUnit()
          break
        case 'template':
          ElMessage.info('模板导出功能开发中...')
          break
      }
    }
    
    // 按单位导出
    const handleExportByUnit = () => {
      if (!selectedUnit.value) {
        ElMessage.warning('请先选择单位')
        return
      }
      // 这里可以打开一个对话框让用户选择单位
      ElMessage.info(`准备导出单位 ${selectedUnit.value} 的数据`)
      // 实际导出逻辑需要在台账查询页面实现
      router.push({
        path: '/production/ledger/view',
        query: { 
          unitName: selectedUnit.value,
          exportMode: 'unit'
        }
      })
    }
    
    // 格式化时间
    const formatTime = (timeStr) => {
      if (!timeStr) return ''
      const date = new Date(timeStr)
      const now = new Date()
      const diff = now - date
      const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24))
      
      if (diffDays === 0) {
        const diffHours = Math.floor(diff / (1000 * 60 * 60))
        if (diffHours === 0) {
          const diffMinutes = Math.floor(diff / (1000 * 60))
          return `${diffMinutes}分钟前`
        }
        return `${diffHours}小时前`
      } else if (diffDays === 1) {
        return '昨天'
      } else if (diffDays < 7) {
        return `${diffDays}天前`
      } else {
        return date.toLocaleDateString()
      }
    }
    
    // 格式化文件大小
    const formatFileSize = (bytes) => {
      if (!bytes) return '0 B'
      if (bytes < 1024) return bytes + ' B'
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
    }
    
    // 获取状态文本
    const getStatusText = (status) => {
      const statusMap = {
        'SUCCESS': '成功',
        'FAILED': '失败',
        'PENDING': '待处理',
        'PROCESSING': '处理中',
        'PARTIAL_SUCCESS': '部分成功'
      }
      return statusMap[status] || status
    }
    
    // 页面加载时初始化数据
    onMounted(() => {
      loadDashboardData()
    })
    
    return {
      userInfo,
      selectedYear,
      selectedUnit,
      unitList,
      yearTotalLedgers,
      monthCompleted,
      yearTrend,
      monthTrend,
      pendingTasks,
      pendingLoading,
      recentUploads,
      recentLoading,
      handleYearChange,
      handleUnitChange,
      refreshPendingTasks,
      refreshRecentUploads,
      handleEditTask,
      handleUploadLedger,
      handleQueryLedger,
      handleExportCommand,
      formatTime,
      formatFileSize,
      getStatusText,
      Upload,
      Search,
      Download,
      Document,
      Files,
      Calendar,
      ArrowUp,
      ArrowDown,
      Edit
    }
  }
}
</script>

<style scoped>
.dashboard-home {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 欢迎区域 */
.welcome-section {
  margin-bottom: 10px;
}

.welcome-card {
  border-radius: 16px !important;
  border: none;
}

.welcome-card :deep(.el-card__header) {
  border-bottom: 1px solid #f0f0f0;
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.welcome-content {
  padding: 10px 0;
}

.system-status {
  margin: 0;
  font-size: 16px;
  color: #666;
}

.quick-actions {
  display: flex;
  gap: 12px;
}

/* 统计卡片 */
.stats-section {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px !important;
  border: none;
  height: 100%;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
  height: 100%;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  margin-top: 4px;
}

.trend-up {
  color: #67C23A;
}

.trend-down {
  color: #F56C6C;
}

/* 任务列表 */
.tasks-section {
  margin-top: 10px;
}

.tasks-card, .recent-card {
  border-radius: 16px !important;
  border: none;
  height: 100%;
}

.tasks-header, .recent-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tasks-header h3, .recent-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.tasks-subtitle, .recent-subtitle {
  font-size: 14px;
  color: #666;
  margin-left: 10px;
}

/* 最近台账列表 */
.recent-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 200px;
}

.recent-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  background: #fafafa;
  transition: background 0.3s;
}

.recent-item:hover {
  background: #f0f0f0;
}

.ledger-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ledger-details {
  flex: 1;
}

.ledger-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
  word-break: break-all;
}

.ledger-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #999;
}

.ledger-time, .ledger-size, .ledger-unit {
  display: flex;
  align-items: center;
  gap: 4px;
}

.empty-tips {
  text-align: center;
  color: #999;
  padding: 40px 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-section .el-col {
    margin-bottom: 20px;
  }
  
  .header-actions {
    flex-wrap: wrap;
  }
}

@media (max-width: 768px) {
  .tasks-section .el-col {
    margin-bottom: 20px;
  }
  
  .quick-actions {
    flex-direction: column;
  }
  
  .quick-actions .el-button {
    width: 100%;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
  
  .header-actions > * {
    margin-bottom: 5px;
  }
  
  .stat-content {
    flex-direction: column;
    text-align: center;
    gap: 10px;
  }
  
  .stat-info {
    width: 100%;
  }
  
  .ledger-meta {
    flex-direction: column;
    gap: 4px;
  }
  
  .tasks-header, .recent-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
}
</style>