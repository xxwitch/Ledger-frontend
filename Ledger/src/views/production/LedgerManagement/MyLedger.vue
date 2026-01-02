<template>
  <div class="my-ledger">
    <!-- 搜索和筛选 -->
    <el-card shadow="never" class="search-card">
      <div class="search-header">
        <div class="search-title">
          <el-icon size="18" color="#67C23A"><User /></el-icon>
          <span class="title-text">我的台账数据</span>
        </div>
        <div class="search-actions">
          <el-button type="primary" @click="handleSearch" :loading="loading" size="small">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetSearch" size="small">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button @click="toggleAdvancedSearch" size="small">
            <el-icon>
              <component :is="advancedSearchVisible ? 'ArrowUp' : 'ArrowDown'" />
            </el-icon>
            {{ advancedSearchVisible ? '收起' : '高级搜索' }}
          </el-button>
        </div>
      </div>

      <el-form :model="searchForm" inline class="basic-search-form">
        <!-- 基础筛选 -->
        <div class="search-row">
          <el-form-item label="单位名称">
            <el-select
              v-model="searchForm.unitName"
              placeholder="请选择单位"
              clearable
              filterable
              style="width: 200px"
              @change="handleUnitChange"
              size="small"
            >
              <el-option
                v-for="unit in unitList"
                :key="unit"
                :label="unit"
                :value="unit"
              />
            </el-select>
          </el-form-item>
          
          <!-- 新增：时间查询选项 -->
          <el-form-item label="时间范围">
            <el-select
              v-model="searchForm.timeRangeType"
              placeholder="选择时间类型"
              style="width: 110px"
              size="small"
              @change="handleTimeRangeTypeChange"
            >
              <el-option label="全部" value="ALL" />
              <el-option label="按年" value="YEAR" />
              <el-option label="按月" value="MONTH" />
            </el-select>
          </el-form-item>
          
          <!-- 年份选择 -->
          <el-form-item v-if="['YEAR', 'MONTH', 'YEAR_MONTH'].includes(searchForm.timeRangeType)" label="年份">
            <el-select
              v-model="searchForm.year"
              placeholder="选择年份"
              clearable
              filterable
              style="width: 120px"
              size="small"
              @change="handleYearChange"
            >
              <el-option
                v-for="year in yearList"
                :key="year"
                :label="year + '年'"
                :value="year"
              />
            </el-select>
          </el-form-item>
          
          <!-- 月份选择 -->
          <el-form-item v-if="searchForm.timeRangeType === 'MONTH'" label="月份">
            <el-select
              v-model="searchForm.month"
              placeholder="选择月份"
              clearable
              style="width: 100px"
              size="small"
            >
              <el-option
                v-for="month in monthOptions"
                :key="month.value"
                :label="month.label"
                :value="month.value"
              />
            </el-select>
          </el-form-item>
          
          <!-- <el-form-item label="数据状态">
            <el-select
              v-model="searchForm.dataStatus"
              placeholder="全部状态"
              clearable
              style="width: 110px"
              size="small"
            >
              <el-option label="有效" value="ACTIVE" />
              <el-option label="无效" value="INACTIVE" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="验证状态">
            <el-select
              v-model="searchForm.validationStatus"
              placeholder="全部验证"
              clearable
              style="width: 110px"
              size="small"
            >
              <el-option label="待验证" value="PENDING" />
              <el-option label="有效" value="VALID" />
              <el-option label="无效" value="INVALID" />
            </el-select>
          </el-form-item> -->
        </div>
      </el-form>

      <!-- 高级搜索区域 -->
      <div v-if="advancedSearchVisible" class="advanced-search">
        <el-divider content-position="left">
          <span class="divider-text">高级搜索条件</span>
        </el-divider>
        
        <div class="advanced-search-grid">
          <!-- 项目相关 -->
          <div class="search-group">
            <div class="group-title">项目信息</div>
            <el-form-item label="项目名称">
              <el-input
                v-model="searchForm.projectName"
                placeholder="请输入项目名称"
                clearable
                size="small"
              />
            </el-form-item>
            <el-form-item label="采购业务经办人">
              <el-input
                v-model="searchForm.purchaseAgent"
                placeholder="采购业务经办人"
                clearable
                size="small"
              />
            </el-form-item>
          </div>

          <!-- 物料相关 -->
          <div class="search-group">
            <div class="group-title">物料信息</div>
            <el-form-item label="物料组(9位码)">
              <el-input
                v-model="searchForm.materialGroup9"
                placeholder="物料组9位码"
                clearable
                size="small"
              />
            </el-form-item>
            <el-form-item label="大ERP系统编码（15位码）">
              <el-input
                v-model="searchForm.erpCode11"
                placeholder="大ERP系统编码（15位码）"
                clearable
                size="small"
              />
            </el-form-item>
            <el-form-item label="大ERP物资描述">
              <el-input
                v-model="searchForm.erpMaterialDesc"
                placeholder="名称+规格型号"
                clearable
                size="small"
              />
            </el-form-item>
          </div>

          <!-- 计划相关 -->
          <div class="search-group">
            <div class="group-title">计划信息</div>
            <el-form-item label="需求计划跟踪编号">
              <el-input
                v-model="searchForm.demandPlanNo"
                placeholder="需求计划跟踪编号"
                clearable
                size="small"
              />
            </el-form-item>
            <el-form-item label="采购计划单号">
              <el-input
                v-model="searchForm.purchasePlanNo"
                placeholder="采购计划单号"
                clearable
                size="small"
              />
            </el-form-item>
            <el-form-item label="采购方案号">
              <el-input
                v-model="searchForm.purchaseSchemeNo"
                placeholder="采购方案号"
                clearable
                size="small"
              />
            </el-form-item>
          </div>

          <!-- 合同相关 -->
          <div class="search-group">
            <div class="group-title">合同信息</div>
            <el-form-item label="合同号">
              <el-input
                v-model="searchForm.contractNo"
                placeholder="(框架、一单一采)合同号"
                clearable
                size="small"
              />
            </el-form-item>
            <el-form-item label="报审序号">
              <el-input
                v-model="searchForm.reportNo"
                placeholder="报审序号"
                clearable
                size="small"
              />
            </el-form-item>
          </div>

          <!-- 订单相关 -->
          <div class="search-group">
            <div class="group-title">订单信息</div>
            <el-form-item label="订单号">
              <el-input
                v-model="searchForm.orderNo"
                placeholder="(即买即结、框架下的)订单号"
                clearable
                size="small"
              />
            </el-form-item>
          </div>

          <!-- 供应商相关 -->
          <div class="search-group">
            <div class="group-title">供应商信息</div>
            <el-form-item label="供应商名称">
              <el-input
                v-model="searchForm.supplierName"
                placeholder="供应商名称"
                clearable
                size="small"
              />
            </el-form-item>
            <el-form-item label="供应商编码">
              <el-input
                v-model="searchForm.supplierCode"
                placeholder="供应商编码"
                clearable
                size="small"
              />
            </el-form-item>
          </div>
          <div class="search-group">
          <div class="group-title">采购进度</div>
          <el-form-item label="采购进度">
              <el-select
                v-model="searchForm.purchaseProgress"
                placeholder="选择进度"
                clearable
                size="small"
              >
                <el-option label="方案审批" value="方案审批" />
                <el-option label="结果审批" value="结果审批" />
                <el-option label="已订货" value="已订货" />
                <el-option label="已到货" value="已到货" />
                <el-option label="取消采购" value="取消采购" />
              </el-select>
            </el-form-item>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 总数据量统计卡片 -->
    <div class="total-stats-section" v-if="pagination.total > 0">
      <el-card shadow="hover" class="total-stat-card">
        <div class="total-stat-content">
          <div class="total-stat-icon">
            <el-icon :size="32" color="#67C23A">
              <UserFilled />
            </el-icon>
          </div>
          <div class="total-stat-info">
            <div class="total-stat-label">我的数据统计</div>
            <div class="total-stat-value">{{ pagination.total.toLocaleString() }} 条</div>
            <div class="total-stat-sub">
              <span v-if="searchForm.unitName" class="unit-info">
                <el-icon><OfficeBuilding /></el-icon> {{ searchForm.unitName }}
              </span>
              <span v-else class="unit-info">
                <el-icon><OfficeBuilding /></el-icon> 所有单位
              </span>
              <span v-if="timeRangeText" class="time-info">
                <el-icon><Clock /></el-icon> {{ timeRangeText }}
              </span>
            </div>
          </div>
          <div class="total-stat-extra">
            <el-tag type="success" size="small" effect="dark">我的台账</el-tag>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 台账表格 -->
    <el-card shadow="never" class="table-card">
      <div class="table-header">
        <div class="table-title-section">
          <div class="table-title">
            <el-icon><Document /></el-icon>
            <span>我的台账列表</span>
          </div>
          <div class="table-subtitle">
            <el-tag size="small" type="info">{{ pagination.total }} 条记录</el-tag>
            <!-- <el-tag v-if="timeRangeText" size="small" type="success">
              <el-icon><Clock /></el-icon> {{ timeRangeText }}
            </el-tag> -->
          </div>
        </div>
        <div class="table-controls">
          <!-- 排序控件 -->
          <div class="sort-controls">
            <el-select
              v-model="searchForm.sortOrder"
              placeholder="排序方向"
              size="small"
              style="width: 100px; margin-right: 16px;"
              @change="handleSortChange"
            >
              <el-option label="正序(台账顺序)" value="ASC" />
              <el-option label="倒序" value="DESC" />
            </el-select>
          </div>
          
          <!-- 操作按钮 -->
          <div class="action-buttons">
            <el-button type="success" size="small" @click="exportData" :disabled="selectedRows.length === 0">
              <el-icon><Download /></el-icon>
              导出({{ selectedRows.length }})
            </el-button>
            <el-button type="info" size="small" @click="loadYearStatistics">
              <el-icon><DataAnalysis /></el-icon>
              年份统计
            </el-button>
          </div>
        </div>
      </div>

      <el-table
        v-loading="loading"
        :data="ledgerList"
        style="width: 100%"
        stripe
        border
        @selection-change="handleSelectionChange"
        :row-key="row => row.id"
        height="calc(100vh - 420px)"
      >
        <!-- 选择列 -->
        <el-table-column type="selection" width="55" fixed="left" />
        
        <!-- 序号列 -->
        <el-table-column label="序号" type="index" width="60" fixed="left" align="center" />
        
        <!-- 时间列（新增） -->
        <el-table-column
          label="创建时间"
          prop="createdTime"
          width="160"
          sortable
          fixed="left"
          :show-overflow-tooltip="true"
        >
          <template #default="{ row }">
            <span>{{ formatDateTime(row.createdTime) }}</span>
          </template>
        </el-table-column>
        
        <!-- 动态列：根据模板字段生成 -->
        <el-table-column
          v-for="column in dynamicColumns"
          :key="column.fieldName"
          :prop="column.fieldName"
          :label="column.fieldLabel"
          :width="getColumnWidth(column)"
          :show-overflow-tooltip="true"
          :resizable="true"
        >
          <template #default="{ row }">
            <span :class="{'empty-value': !row.fieldData?.[column.fieldName]}">
              {{ formatFieldValue(row.fieldData?.[column.fieldName], column.fieldType) }}
            </span>
          </template>
        </el-table-column>
        
        <!-- 操作列 -->
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-buttons-mini">
              <el-button type="primary" link size="small" @click="viewDetails(row)">
                <el-icon><View /></el-icon>
              </el-button>
              <el-button 
                type="success" 
                link 
                size="small" 
                @click="handleEdit(row)"
              >
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button 
                type="danger" 
                link 
                size="small" 
                @click="handleDelete(row.id)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-section">
        <div class="pagination-info">
          显示第 {{ (pagination.current - 1) * pagination.size + 1 }} 到 
          {{ Math.min(pagination.current * pagination.size, pagination.total) }} 条，共 {{ pagination.total }} 条
          <span v-if="timeRangeText" class="time-range-info">
            | 时间范围: {{ timeRangeText }}
          </span>
        </div>
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[20, 50, 100, 200, 50000]"
          layout="sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          background
        />
      </div>
    </el-card>

    <!-- 年份统计对话框 -->
    <el-dialog
      v-model="yearStatDialogVisible"
      title="年份数据统计"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="yearStatistics.length > 0" class="year-statistics">
        <el-table :data="yearStatistics" border stripe size="small">
          <el-table-column prop="year" label="年份" width="100" align="center" />
          <el-table-column prop="count" label="数据量" width="120" align="center">
            <template #default="{ row }">
              <el-tag type="info" size="small">{{ row.count.toLocaleString() }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" align="center">
            <template #default="{ row }">
              <el-button 
                type="primary" 
                link 
                size="small"
                @click="viewYearData(row.year)"
              >
                查看详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="total-summary" style="margin-top: 16px; text-align: center;">
          <el-tag type="success" size="large">
            总计: {{ yearStatistics.reduce((sum, item) => sum + item.count, 0).toLocaleString() }} 条数据
          </el-tag>
        </div>
      </div>
      <div v-else class="empty-statistics">
        <el-empty description="暂无统计数据" />
      </div>
      
      <template #footer>
        <el-button @click="yearStatDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 台账详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="`我的台账详情 - ${currentLedger?.unitName || ''}`"
      width="900px"
      :close-on-click-modal="false"
      custom-class="ledger-detail-dialog"
    >
      <div v-if="currentLedger" class="ledger-detail">
        <!-- 基本信息 -->
        <div class="detail-header">
          <div class="detail-title">
            <el-icon><Document /></el-icon>
            <span>台账基本信息</span>
          </div>
          <div class="detail-tags">
            <el-tag :type="getDataStatusType(currentLedger.dataStatus)" size="small">
              {{ getDataStatusText(currentLedger.dataStatus) }}
            </el-tag>
            <el-tag :type="getValidationStatusType(currentLedger.validationStatus)" size="small">
              {{ getValidationStatusText(currentLedger.validationStatus) }}
            </el-tag>
            <el-tag type="success" size="small">我的数据</el-tag>
          </div>
        </div>
        
        <el-descriptions :column="2" border size="small" class="detail-descriptions">
          <el-descriptions-item label="数据ID">
            <span class="detail-value">{{ currentLedger.id }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="上传批次号">
            <span class="detail-value">{{ currentLedger.uploadNo }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="模板名称">
            <span class="detail-value">{{ currentLedger.templateName }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="单位名称">
            <span class="detail-value">{{ currentLedger.unitName }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="上传人">
            <span class="detail-value">{{ currentLedger.createdByName || '系统用户' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="行号">
            <el-tag size="small">第{{ currentLedger.rowNumber }}行</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="空字段数">
            <el-tag :type="currentLedger.emptyFieldCount > 0 ? 'warning' : 'success'" size="small">
              {{ currentLedger.emptyFieldCount }} 个
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="上传时间">
            <span class="detail-value">{{ formatDateTime(currentLedger.createdTime) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            <span class="detail-value">{{ formatDateTime(currentLedger.updatedTime) }}</span>
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 字段数据表格 -->
        <div class="field-data-section" v-if="fieldDataList.length > 0">
          <div class="section-header">
            <el-icon><List /></el-icon>
            <span>字段数据详情</span>
          </div>
          <el-table 
            :data="fieldDataList" 
            border 
            stripe
            style="width: 100%; margin-top: 10px;"
            height="300"
            size="small"
          >
            <el-table-column prop="fieldLabel" label="字段名称" width="200" fixed="left" />
            <el-table-column prop="fieldValue" label="字段值" min-width="300">
              <template #default="{ row }">
                <span :class="{'empty-value': !row.fieldValue}">
                  {{ formatFieldValue(row.fieldValue, row.fieldType) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="fieldType" label="字段类型" width="100" align="center" />
          </el-table>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import axios from 'axios'
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Search,
  Refresh,
  View,
  Edit,
  Delete,
  DataAnalysis,
  Download,
  ArrowUp,
  ArrowDown,
  User,
  UserFilled,
  Document,
  OfficeBuilding,
  List,
  Clock
} from '@element-plus/icons-vue'

import { 
  getUnitList,
  queryMultiFieldsLedgerData,
  getTemplateFieldsByUnit,
  exportSelectedLedgerData,
  // 新增的时间查询接口
  getAvailableYears,
  getYearMonthList,
  queryLedgerByYearMonth,
  queryLedgerByYear,
  queryLedgerByMonth,
  getYearStatistics
} from '@/api/ledger'

export default {
  name: 'MyLedger',
  components: {
    Search,
    Refresh,
    View,
    Edit,
    Delete,
    DataAnalysis,
    Download,
    ArrowUp,
    ArrowDown,
    User,
    UserFilled,
    Document,
    OfficeBuilding,
    List,
    Clock
  },
  setup() {
    // 搜索表单
    const searchForm = reactive({
      unitName: '川中油气矿',
      // 新增时间查询字段
      timeRangeType: 'ALL', // ALL, YEAR, MONTH, YEAR_MONTH
      year: null,
      month: null,
      yearMonth: '',
      
      dataStatus: '',
      validationStatus: '',
      sortField: 'uploadId',
      sortOrder: 'ASC',
      
      // 多字段查询参数
      projectName: '',
      materialGroup9: '',
      erpCode11: '',
      erpMaterialDesc: '',
      purchaseAgent: '',
      demandPlanNo: '',
      purchasePlanNo: '',
      purchaseSchemeNo: '',
      contractNo: '',
      reportNo: '',
      orderNo: '',
      supplierCode: '',
      supplierName: '',
      purchaseProgress: '',
      fuzzySearch: true,
      viewOwnOnly: true // 个人数据查询标记
    })

    // 单位列表
    const unitList = ref([])
    
    // 年份列表
    const yearList = ref([])
    
    // 年月列表
    const yearMonthList = ref([])
    
    // 月份选项
    const monthOptions = Array.from({ length: 12 }, (_, i) => ({
      value: i + 1,
      label: `${i + 1}月`
    }))

    // 动态列配置
    const dynamicColumns = ref([])

    // 台账数据
    const ledgerList = ref([])
    const loading = ref(false)
    
    // 分页
    const pagination = reactive({
      current: 1,
      size: 20,
      total: 0
    })

    // 选中的数据行
    const selectedRows = ref([])

    // 详情对话框
    const detailDialogVisible = ref(false)
    const currentLedger = ref(null)

    // 高级搜索显示控制
    const advancedSearchVisible = ref(false)

    // 年份统计对话框
    const yearStatDialogVisible = ref(false)
    const yearStatistics = ref([])

    // 计算时间范围显示文本
    const timeRangeText = computed(() => {
      if (searchForm.timeRangeType === 'YEAR' && searchForm.year) {
        return `${searchForm.year}年`
      } else if (searchForm.timeRangeType === 'MONTH' && searchForm.year && searchForm.month) {
        return `${searchForm.year}年${searchForm.month}月`
      } else if (searchForm.timeRangeType === 'YEAR_MONTH' && searchForm.yearMonth) {
        return searchForm.yearMonth
      }
      return ''
    })

    // 获取排序显示文本
    const getSortDisplayText = () => {
      const fieldMap = {
        'uploadId': '上传批次',
        'createdTime': '创建时间',
        'updatedTime': '更新时间',
        '项目名称': '项目名称',
        '供应商名称': '供应商'
      }
      const orderMap = {
        'ASC': '正序',
        'DESC': '倒序'
      }
      const fieldText = fieldMap[searchForm.sortField] || searchForm.sortField
      const orderText = orderMap[searchForm.sortOrder] || searchForm.sortOrder
      return `${fieldText} ${orderText}`
    }

    // 处理时间范围类型变化
    const handleTimeRangeTypeChange = (type) => {
      if (type === 'ALL') {
        searchForm.year = null
        searchForm.month = null
        searchForm.yearMonth = ''
      } else if (type === 'YEAR') {
        searchForm.month = null
        searchForm.yearMonth = ''
        if (!searchForm.year && yearList.value.length > 0) {
          searchForm.year = yearList.value[0] // 默认选择第一个年份
        }
      } else if (type === 'MONTH') {
        searchForm.yearMonth = ''
        if (!searchForm.year && yearList.value.length > 0) {
          searchForm.year = yearList.value[0]
        }
        if (!searchForm.month) {
          searchForm.month = new Date().getMonth() + 1 // 默认当前月份
        }
      } else if (type === 'YEAR_MONTH') {
        searchForm.year = null
        searchForm.month = null
        if (!searchForm.yearMonth && yearMonthList.value.length > 0) {
          searchForm.yearMonth = yearMonthList.value[0] // 默认选择第一个年月
        }
      }
    }

    // 处理年份变化
    const handleYearChange = (year) => {
      if (year) {
        // 年份改变时重新加载该年份的月份列表
        loadYearMonthList(year)
      }
    }

    // 排序变化处理
    const handleSortChange = () => {
      pagination.current = 1
      loadMyLedgerData()
    }

    // 加载年份列表
    const loadYearList = async (unitName) => {
      try {
        const res = await getAvailableYears(unitName)
        if (res.code === 200) {
          yearList.value = res.data.years || []
          
          // 如果当前没有选择年份且有年份列表，默认选择最新的一年
          if (!searchForm.year && yearList.value.length > 0) {
            searchForm.year = yearList.value[0]
          }
        }
      } catch (error) {
        console.error('加载年份列表失败:', error)
        yearList.value = []
      }
    }

    // 加载年月列表
    const loadYearMonthList = async (unitName) => {
      try {
        const res = await getYearMonthList(unitName)
        if (res.code === 200) {
          yearMonthList.value = res.data.yearMonths || []
          
          // 如果当前没有选择年月且有年月列表，默认选择最新的一个
          if (!searchForm.yearMonth && yearMonthList.value.length > 0) {
            searchForm.yearMonth = yearMonthList.value[0]
          }
        }
      } catch (error) {
        console.error('加载年月列表失败:', error)
        yearMonthList.value = []
      }
    }

    // 加载年份统计
    const loadYearStatistics = async () => {
      try {
        const res = await getYearStatistics(searchForm.unitName)
        if (res.code === 200) {
          yearStatistics.value = res.data.statistics || []
          yearStatDialogVisible.value = true
        }
      } catch (error) {
        console.error('加载年份统计失败:', error)
        ElMessage.error('加载年份统计失败')
      }
    }

    // 查看某一年份的数据
    const viewYearData = (year) => {
      searchForm.timeRangeType = 'YEAR'
      searchForm.year = year
      yearStatDialogVisible.value = false
      handleSearch()
    }

    // 加载单位列表
    const loadUnitList = async () => {
      try {
        const res = await getUnitList()
        if (res.code === 200 && res.data) {
          unitList.value = res.data.units || []
          
          // 检查是否有"川中油气矿"这个单位
          const targetUnit = "川中油气矿"
          if (unitList.value.includes(targetUnit)) {
            // 加载该单位的年份和年月列表
            loadYearList(targetUnit)
            loadYearMonthList(targetUnit)
            // 单位已经默认设置为川中油气矿，直接加载数据
            handleUnitChange(targetUnit)
          } else if (unitList.value.length > 0) {
            // 如果没有"川中油气矿"，使用第一个单位
            searchForm.unitName = unitList.value[0]
            loadYearList(unitList.value[0])
            loadYearMonthList(unitList.value[0])
            handleUnitChange(unitList.value[0])
          }
        }
      } catch (error) {
        console.error('加载单位列表失败:', error)
        ElMessage.error('加载单位列表失败')
      }
    }

    // 单位变化时加载模板字段
    const handleUnitChange = async (unitName) => {
      if (!unitName) {
        dynamicColumns.value = []
        // 没有选择单位，清空数据
        ledgerList.value = []
        pagination.total = 0
        return
      }

      try {
        // 1. 重新加载年份和年月列表
        loadYearList(unitName)
        loadYearMonthList(unitName)
        
        // 2. 获取单位对应的模板字段
        const res = await getTemplateFieldsByUnit(unitName)
        if (res.code === 200) {
          // 过滤掉field_label为空的字段和field_0字段
          dynamicColumns.value = res.data
            .filter(field => 
              field.fieldLabel && 
              field.fieldLabel.trim() !== '' && 
              field.fieldName !== 'field_0'
            )
            .map(field => ({
              fieldName: field.fieldName,
              fieldLabel: field.fieldLabel,
              fieldType: field.fieldType,
              excelColumn: field.excelColumn,
              sortOrder: field.sortOrder
            }))
            .sort((a, b) => a.sortOrder - b.sortOrder)
          
          // 2. 自动搜索数据
          pagination.current = 1
          loadMyLedgerData()
        }
      } catch (error) {
        console.error('加载模板字段失败:', error)
        dynamicColumns.value = []
        ElMessage.error('加载模板字段失败')
      }
    }

    // 加载我的台账数据
    const loadMyLedgerData = async () => {
      // 如果没有选择单位，清空数据
      if (!searchForm.unitName) {
        ledgerList.value = []
        pagination.total = 0
        return
      }

      loading.value = true
      try {
        // 根据时间范围类型选择不同的查询方式
        let apiPromise
        
        const baseParams = {
          unitName: searchForm.unitName,
          page: pagination.current,
          size: pagination.size,
          sortField: searchForm.sortField,
          sortOrder: searchForm.sortOrder,
          dataStatus: searchForm.dataStatus || undefined,
          validationStatus: searchForm.validationStatus || undefined,
          viewOwnOnly: true,
          // 多字段查询参数
          projectName: searchForm.projectName || undefined,
          materialGroup9: searchForm.materialGroup9 || undefined,
          erpCode11: searchForm.erpCode11 || undefined,
          erpMaterialDesc: searchForm.erpMaterialDesc || undefined,
          purchaseAgent: searchForm.purchaseAgent || undefined,
          demandPlanNo: searchForm.demandPlanNo || undefined,
          purchasePlanNo: searchForm.purchasePlanNo || undefined,
          purchaseSchemeNo: searchForm.purchaseSchemeNo || undefined,
          contractNo: searchForm.contractNo || undefined,
          reportNo: searchForm.reportNo || undefined,
          orderNo: searchForm.orderNo || undefined,
          supplierCode: searchForm.supplierCode || undefined,
          supplierName: searchForm.supplierName || undefined,
          purchaseProgress: searchForm.purchaseProgress || undefined,
          fuzzySearch: searchForm.fuzzySearch
        }

        if (searchForm.timeRangeType === 'YEAR' && searchForm.year) {
          // 按年查询
          apiPromise = queryLedgerByYear({
            ...baseParams,
            year: searchForm.year
          })
        } else if (searchForm.timeRangeType === 'MONTH' && searchForm.year && searchForm.month) {
          // 按月查询
          apiPromise = queryLedgerByMonth({
            ...baseParams,
            year: searchForm.year,
            month: searchForm.month
          })
        } else if (searchForm.timeRangeType === 'YEAR_MONTH' && searchForm.yearMonth) {
          // 按年月查询
          apiPromise = queryLedgerByYearMonth({
            ...baseParams,
            yearMonth: searchForm.yearMonth
          })
        } else {
          // 全部时间或多字段查询
          apiPromise = queryMultiFieldsLedgerData(baseParams)
        }

        const res = await apiPromise
        
        if (res.code === 200) {
          const pageData = res.data
          ledgerList.value = pageData.data || []
          pagination.total = pageData.totalElements || 0
          
          console.log('加载我的台账成功，总数:', pagination.total, '排序:', getSortDisplayText())
        } else {
          ElMessage.error(res.message || '查询失败')
        }
      } catch (error) {
        console.error('加载我的台账失败:', error)
        ElMessage.error('加载数据失败: ' + (error.message || '未知错误'))
        ledgerList.value = []
        pagination.total = 0
      } finally {
        loading.value = false
      }
    }

    // 切换高级搜索显示
    const toggleAdvancedSearch = () => {
      advancedSearchVisible.value = !advancedSearchVisible.value
    }

    // 重置搜索表单（保留单位）
    const resetSearchForm = () => {
      const currentUnit = searchForm.unitName
      Object.assign(searchForm, {
        unitName: currentUnit,
        timeRangeType: 'ALL',
        year: null,
        month: null,
        yearMonth: '',
        dataStatus: '',
        validationStatus: '',
        sortField: 'uploadId',
        sortOrder: 'ASC',
        projectName: '',
        materialGroup9: '',
        erpCode11: '',
        erpMaterialDesc: '',
        purchaseAgent: '',
        demandPlanNo: '',
        purchasePlanNo: '',
        purchaseSchemeNo: '',
        contractNo: '',
        reportNo: '',
        orderNo: '',
        supplierCode: '',
        supplierName: '',
        purchaseProgress: '',
        fuzzySearch: true
      })
    }

    // 搜索处理
    const handleSearch = () => {
      if (!searchForm.unitName) {
        ElMessage.warning('请先选择单位')
        return
      }
      
      pagination.current = 1
      loadMyLedgerData()
    }

    // 重置搜索
    const resetSearch = () => {
      searchForm.unitName = "川中油气矿"
      resetSearchForm()
      dynamicColumns.value = []
      ledgerList.value = []
      pagination.current = 1
      pagination.total = 0
      
      // 触发川中油气矿的加载
      handleUnitChange("川中油气矿")
    }

    // 分页处理
    const handleSizeChange = (size) => {
      pagination.size = size
      pagination.current = 1
      loadMyLedgerData()
    }

    const handleCurrentChange = (page) => {
      pagination.current = page
      loadMyLedgerData()
    }

    // 表格行选择
    const handleSelectionChange = (rows) => {
      selectedRows.value = rows
    }

    // 查看详情
    const viewDetails = (row) => {
      currentLedger.value = row
      detailDialogVisible.value = true
    }

    // 编辑数据
    const handleEdit = (row) => {
      ElMessage.info('编辑功能开发中...')
    }

    // 删除数据
    const handleDelete = (id) => {
      ElMessage.info('删除功能开发中...')
    }

    // 导出数据
    const exportData = async () => {
      if (!selectedRows.value.length) {
        ElMessage.warning('请先选择要导出的数据')
        return
      }

      try {
        const dataIds = selectedRows.value.map(row => row.id)
        const templateId = ledgerList.value[0]?.templateId
        
        if (!templateId) {
          ElMessage.error('无法获取模板ID')
          return
        }

        const requestData = {
          templateId: templateId,
          dataIds: dataIds,
          includeHeader: true,
          exportType: "SELECTED"
        }
        
        // 显示简单的提示消息
        ElMessage.info('正在导出数据，请稍候...')
        
        // 使用 fetch API，避免axios拦截器问题
        const response = await fetch('http://localhost:8080/api/ledger/export/selected', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token') || ''}`
          },
          body: JSON.stringify(requestData)
        })
        
        // 检查响应状态
        if (!response.ok) {
          // 尝试读取错误信息
          const errorText = await response.text()
          try {
            const errorJson = JSON.parse(errorText)
            ElMessage.error(errorJson.message || '导出失败')
          } catch {
            ElMessage.error(errorText || '导出失败')
          }
          return
        }
        
        // 获取响应数据
        const blob = await response.blob()
        
        // 检查数据是否为空
        if (!blob || blob.size === 0) {
          ElMessage.error('导出文件为空')
          return
        }
        
        // 获取文件名
        let fileName = `台账数据_${new Date().getTime()}.xlsx`
        const contentDisposition = response.headers.get('content-disposition')
        
        if (contentDisposition) {
          const matches = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i) ||
                        contentDisposition.match(/filename="([^"]+)"/i)
          if (matches && matches[1]) {
            fileName = decodeURIComponent(matches[1])
          }
        }
        
        // 确保文件名以.xlsx结尾
        if (!fileName.toLowerCase().endsWith('.xlsx')) {
          fileName += '.xlsx'
        }
        
        // 创建下载链接
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = fileName
        link.style.display = 'none'
        
        // 添加到DOM并触发点击
        document.body.appendChild(link)
        link.click()
        
        // 清理
        setTimeout(() => {
          window.URL.revokeObjectURL(url)
          document.body.removeChild(link)
        }, 100)
        
        ElMessage.success('导出成功，文件已开始下载')
        
      } catch (error) {
        console.error('导出失败:', error)
        ElMessage.error(`导出失败: ${error.message || '未知错误'}`)
      }
    }
    
    // 工具函数 - 验证状态
    const getValidationStatusType = (status) => {
      const typeMap = {
        'VALID': 'success',
        'INVALID': 'danger',
        'PENDING': 'warning'
      }
      return typeMap[status] || 'info'
    }

    const getValidationStatusText = (status) => {
      const textMap = {
        'VALID': '有效',
        'INVALID': '无效',
        'PENDING': '待验证'
      }
      return textMap[status] || status
    }

    // 工具函数 - 数据状态
    const getDataStatusType = (status) => {
      const typeMap = {
        'ACTIVE': 'success',
        'INACTIVE': 'warning',
        'DELETED': 'danger'
      }
      return typeMap[status] || 'info'
    }

    const getDataStatusText = (status) => {
      const textMap = {
        'ACTIVE': '有效',
        'INACTIVE': '无效',
        'DELETED': '已删除'
      }
      return textMap[status] || status
    }

    // 格式化日期时间
    const formatDateTime = (dateTime) => {
      if (!dateTime) return ''
      try {
        const date = new Date(dateTime)
        return date.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }).replace(/\//g, '-')
      } catch (e) {
        return dateTime
      }
    }

    // 格式化字段值
    const formatFieldValue = (value, fieldType) => {
      if (value === null || value === undefined || value === '') {
        return '(空)'
      }
      
      // 根据字段类型格式化
      switch (fieldType) {
        case 'DATE':
          try {
            return formatDateTime(value)
          } catch (e) {
            return value
          }
        case 'NUMBER':
          // 尝试格式化为数字，保留2位小数
          const num = parseFloat(value)
          if (!isNaN(num)) {
            // 如果是整数，不显示小数位
            if (num === Math.floor(num)) {
              return num.toString()
            }
            return num.toFixed(2)
          }
          return value
        case 'BOOLEAN':
          return value === 'true' || value === true ? '是' : '否'
        default:
          return String(value)
      }
    }

    // 字段数据列表（用于详情对话框）
    const fieldDataList = computed(() => {
      if (!currentLedger.value || !currentLedger.value.fieldData) {
        return []
      }
      
      // 根据动态列的顺序来显示字段
      return dynamicColumns.value
        .filter(column => currentLedger.value.fieldData[column.fieldName] !== undefined)
        .map(column => ({
          fieldName: column.fieldName,
          fieldLabel: column.fieldLabel,
          fieldType: column.fieldType,
          fieldValue: currentLedger.value.fieldData[column.fieldName]
        }))
    })

    // 根据字段类型和内容确定列宽
    const getColumnWidth = (column) => {
      // 根据字段标签长度和类型设置宽度
      const labelLength = column.fieldLabel.length
      let baseWidth = Math.max(120, labelLength * 15) // 根据标签长度动态调整
      
      // 根据字段类型微调
      switch (column.fieldType) {
        case 'DATE':
          return baseWidth + 30
        case 'NUMBER':
          return baseWidth + 20
        case 'BOOLEAN':
          return baseWidth
        default:
          return baseWidth + 50
      }
    }

    // 初始化
    onMounted(() => {
      loadUnitList()
    })

    return {
      // 数据
      searchForm,
      unitList,
      yearList,
      yearMonthList,
      monthOptions,
      dynamicColumns,
      ledgerList,
      loading,
      pagination,
      selectedRows,
      advancedSearchVisible,
      yearStatDialogVisible,
      yearStatistics,
      
      // 对话框
      detailDialogVisible,
      currentLedger,
      
      // 计算属性
      timeRangeText,
      fieldDataList,
      
      // 方法
      handleSearch,
      resetSearch,
      handleSizeChange,
      handleCurrentChange,
      handleSelectionChange,
      viewDetails,
      handleEdit,
      handleDelete,
      handleUnitChange,
      toggleAdvancedSearch,
      handleSortChange,
      exportData,
      handleTimeRangeTypeChange,
      handleYearChange,
      loadYearStatistics,
      viewYearData,
      
      // 工具函数
      getValidationStatusType,
      getValidationStatusText,
      getDataStatusType,
      getDataStatusText,
      formatDateTime,
      formatFieldValue,
      getColumnWidth,
      getSortDisplayText
    }
  }
}
</script>

<style scoped>
.my-ledger {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background-color: #f5f7fa;
}

/* 搜索卡片样式 */
.search-card {
  border-radius: 12px !important;
  border: 1px solid #ebeef5;
  background: white;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.05) !important;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f2f5;
}

.search-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #67C23A;
}

.search-title .title-text {
  position: relative;
  top: 1px;
}

.search-actions {
  display: flex;
  gap: 8px;
}

/* 基础搜索表单 */
.basic-search-form {
  margin-top: 8px;
}

.search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-start;
}

.search-row :deep(.el-form-item) {
  margin-bottom: 8px;
  margin-right: 0;
}

.search-row :deep(.el-form-item__label) {
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}

/* 高级搜索区域 */
.advanced-search {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f2f5;
}

.divider-text {
  font-size: 14px;
  font-weight: 600;
  color: #67C23A;
}

.advanced-search-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 16px;
}

.search-group {
  background: #f8fafc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e4e7ed;
}

.group-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #dcdfe6;
}

.search-group :deep(.el-form-item) {
  margin-bottom: 12px;
  margin-right: 0;
}

.search-group :deep(.el-form-item__label) {
  font-size: 13px;
  color: #666;
}

.search-group :deep(.el-input),
.search-group :deep(.el-select) {
  width: 100%;
}

/* 总数据量统计卡片 */
.total-stats-section {
  margin-bottom: 8px;
}

.total-stat-card {
  border-radius: 12px !important;
  border: none;
  background: linear-gradient(135deg, #42b983 0%, #3498db 100%);
  color: white;
  box-shadow: 0 6px 20px rgba(66, 185, 131, 0.3) !important;
}

.total-stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 12px;
}

.total-stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  backdrop-filter: blur(4px);
}

.total-stat-info {
  flex: 1;
}

.total-stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 4px;
  opacity: 0.9;
}

.total-stat-value {
  font-size: 32px;
  font-weight: 700;
  color: white;
  line-height: 1;
  margin-bottom: 6px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.total-stat-sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.unit-info {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 8px;
  border-radius: 4px;
}

.time-info {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.15);
  padding: 4px 8px;
  border-radius: 4px;
  margin-left: 8px;
}

.total-stat-extra {
  margin-left: auto;
}

/* 表格卡片 */
.table-card {
  border-radius: 12px !important;
  border: 1px solid #ebeef5;
  background: white;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.05) !important;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 8px 0;
  flex-wrap: wrap;
  gap: 16px;
}

.table-title-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.table-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #67C23A;
}

.table-subtitle {
  display: flex;
  align-items: center;
  gap: 8px;
}

.table-controls {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sort-controls {
  display: flex;
  align-items: center;
  gap: 4px;
}

.sort-controls :deep(.el-select) {
  transition: all 0.3s ease;
}

.sort-controls :deep(.el-select:hover) {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.2);
}

.action-buttons {
  display: flex;
  gap: 8px;
}

/* 表格样式 */
:deep(.el-table) {
  font-size: 13px;
}

:deep(.el-table__header) {
  background-color: #f8fafc;
}

:deep(.el-table th) {
  background-color: #f8fafc;
  color: #606266;
  font-weight: 600;
}

:deep(.el-table tr:hover) {
  background-color: #f5f7fa !important;
}

.empty-value {
  color: #c0c4cc;
  font-style: italic;
}

.action-buttons-mini {
  display: flex;
  justify-content: center;
  gap: 8px;
}

/* 分页区域 */
.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.pagination-info {
  font-size: 13px;
  color: #909399;
}

.time-range-info {
  margin-left: 16px;
  color: #666;
  font-size: 12px;
}

/* 详情对话框 */
:deep(.ledger-detail-dialog .el-dialog__header) {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 16px;
  margin-bottom: 16px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.detail-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.detail-tags {
  display: flex;
  gap: 8px;
}

:deep(.detail-descriptions) {
  margin-bottom: 20px;
}

:deep(.detail-descriptions .el-descriptions__label) {
  background-color: #f8fafc;
  font-weight: 500;
  color: #606266;
}

.detail-value {
  font-weight: 500;
  color: #303133;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  padding-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
}

/* 年份统计表格样式 */
.year-statistics {
  max-height: 400px;
  overflow-y: auto;
}

/* 调整搜索行样式，确保时间控件在一行内 */
.search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-start;
}

.search-row :deep(.el-form-item) {
  margin-bottom: 8px;
  margin-right: 0;
  flex-shrink: 0;
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .advanced-search-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 992px) {
  .table-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .table-controls {
    justify-content: space-between;
    width: 100%;
  }
  
  .advanced-search-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .search-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .search-actions {
    justify-content: flex-start;
  }
  
  .table-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .sort-controls {
    justify-content: space-between;
  }
  
  .pagination-section {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  :deep(.el-pagination) {
    justify-content: center;
  }
  
  .total-stat-content {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }
  
  .total-stat-extra {
    margin-left: 0;
  }
}
</style>