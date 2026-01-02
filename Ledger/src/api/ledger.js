import request from './request'

// 台账统计接口
export function getLedgerStatistics(unitName) {
  return request({
    url: '/ledger/query/statistics',
    method: 'get',
    params: unitName ? { unitName } : {}
  })
}

// 台账数据查询（基础查询）
export function queryLedgerData(data) {
  return request({
    url: '/ledger/query/basic',
    method: 'post',
    data
  })
}

// 台账数据高级查询（暂时用不到，可以先注释掉）
// export function advancedQueryLedgerData(data) {
//   return request({
//     url: '/ledger/query/advanced',
//     method: 'post',
//     data
//   })
// }

// 获取单位列表
export function getUnitList() {
  return request({
    url: '/ledger/query/units',
    method: 'get'
  })
}

// 获取无效数据
export function getInvalidLedgerData(page = 1, size = 10) {
  return request({
    url: '/ledger/query/invalid',
    method: 'get',
    params: { page, size }
  })
}

// 按单位查询数据
export function getLedgerByUnit(unitName, page = 1, size = 10) {
  return request({
    url: `/ledger/query/unit/${encodeURIComponent(unitName)}`,
    method: 'get',
    params: { page, size }
  })
}

// 查询自己的数据
export function getOwnLedgerData(page = 1, size = 10) {
  return request({
    url: '/ledger/query/own',
    method: 'get',
    params: { page, size }
  })
}

// 台账数据编辑
export function editLedgerData(data) {
  return request({
    url: '/ledger/edit/single',
    method: 'put',
    data
  })
}

// 批量编辑台账数据
export function batchEditLedgerData(data) {
  return request({
    url: '/ledger/edit/batch',
    method: 'put',
    data
  })
}

// 删除台账数据
export function deleteLedgerData(data) {
  return request({
    url: '/ledger/edit',
    method: 'delete',
    data
  })
}

// 获取编辑历史
export function getEditHistory(dataId, page = 1, size = 10) {
  return request({
    url: `/ledger/edit/history/${dataId}`,
    method: 'get',
    params: { page, size }
  })
}

/**
 * 台账数据导出（选中的数据）- 修复版本
 */
export function exportSelectedLedgerData(data) {
  return request({
    url: '/ledger/export/selected',
    method: 'post',
    data: data,
    responseType: 'blob',
    // 禁用默认的JSON转换
    transformResponse: [(data) => data]
  })
}

/**
 * 台账数据导出（选中的数据）- 兼容旧接口
 */
export function exportSelectedLedgerDataLegacy(templateId, dataIds) {
  return request({
    url: '/ledger/export',
    method: 'post',
    params: { templateId },
    data: dataIds,
    responseType: 'blob'
  })
}

// 按单位导出台账数据
export function exportUnitLedgerData(unitName) {
  return request({
    url: `/ledger/export/unit/${encodeURIComponent(unitName)}`,
    method: 'get',
    responseType: 'blob'
  })
}

// 保持原有的函数不变，确保兼容性
export function getLedgerStats(year) {
  return request({
    url: `/ledger/query/statistics${year ? '?year=' + year : ''}`,
    method: 'get'
  })
}

export function getYearLedgerCount(year) {
  return request({
    url: `/ledger/query/basic`,
    method: 'post',
    data: {
      page: 1,
      size: 1,
      startTime: `${year}-01-01T00:00:00`,
      endTime: `${year}-12-31T23:59:59`
    }
  })
}

export function getMonthLedgerCount(year, month) {
  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 0)
  
  const startTime = startDate.toISOString().split('T')[0] + 'T00:00:00'
  const endTime = endDate.toISOString().split('T')[0] + 'T23:59:59'
  
  return request({
    url: `/ledger/query/basic`,
    method: 'post',
    data: {
      page: 1,
      size: 1,
      startTime,
      endTime
    }
  })
}

export function getPendingTasks(year) {
  return request({
    url: `/ledger/query/advanced`,
    method: 'post',
    data: {
      conditions: {
        "采购进度": "",
        "已订货": ""
      },
      matchAll: false,
      page: 1,
      size: 10
    }
  })
}

export function getRecentUploads(page = 1, size = 5) {
  return request({
    url: `/ledger/upload/history`,
    method: 'get',
    params: {
      page,
      size
    }
  })
}

// 上传台账数据 - 更新版本
export function uploadLedger(formData) {
  return request({
    url: '/ledger/upload',
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    timeout: 300000,
    data: formData
  })
}

// 查询上传状态
export function getUploadStatus(id) {
  return request({
    url: `/ledger/upload/status/${id}`,
    method: 'get'
  })
}

// 获取上传进度
export function getUploadProgress(id) {
  return request({
    url: `/ledger/upload/progress/${id}`,
    method: 'get'
  })
}

// 获取上传详情
export function getUploadDetail(id) {
  return request({
    url: `/ledger/upload/${id}`,
    method: 'get'
  })
}

// 获取上传历史
export function getUploadHistory(unitName, userId) {
  return request({
    url: '/ledger/upload/history',
    method: 'get',
    params: {
      unitName: unitName || undefined,
      userId: userId || undefined
    }
  })
}

// 删除上传记录
export function deleteUpload(id) {
  return request({
    url: `/ledger/upload/${id}`,
    method: 'delete'
  })
}

// 创建模板记录
export function createTemplateRecord(data) {
  return request({
    url: '/template',
    method: 'post',
    data
  })
}

// 上传模板文件
export function uploadTemplateFile(formData) {
  return request({
    url: '/template/upload',
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data: formData
  })
}

// 获取模板列表 - 移除 includeDeleted 参数
export function getTemplates() {
  return request({
    url: '/template',
    method: 'get'
  })
}

export function getActiveTemplates() {
  return request({
    url: '/template/active',
    method: 'get'
  })
}

// 根据单位获取模板
export function getTemplateByUnit(unitName) {
  return request({
    url: `/template/unit/${encodeURIComponent(unitName)}`,
    method: 'get'
  })
}

// 删除模板
export function deleteTemplate(id) {
  return request({
    url: `/template/${id}`,
    method: 'delete'
  })
}

// 动态查询台账数据（用于前端表格）
export function queryDynamicLedgerData(data) {
  return request({
    url: '/ledger/query/dynamic',
    method: 'post',
    data
  })
}

// 获取单位模板字段
export function getTemplateFieldsByUnit(unitName) {
  return request({
    url: `/ledger/query/template-fields/${encodeURIComponent(unitName)}`,
    method: 'get'
  })
}

// 获取模板字段（根据ID）
export function getTemplateFieldsByTemplateId(templateId) {
  return request({
    url: `/ledger/query/template-fields/id/${templateId}`,
    method: 'get'
  })
}

export function getMyLedgerData(params) {
  return request({
    url: '/ledger/query/my',
    method: 'get',
    params: {
      unitName: params.unitName || undefined,
      dataStatus: params.dataStatus || undefined,
      validationStatus: params.validationStatus || undefined,
      page: params.page || 1,
      size: params.size || 20,
      sortField: params.sortField || 'uploadId',
      sortOrder: params.sortOrder || 'ASC'
    }
  })
}

/**
 * 多字段查询台账数据（查看所有）
 */
export function queryMultiFieldsLedgerData(data) {
  return request({
    url: '/ledger/query/multi-fields',
    method: 'post',
    data
  })
}

/**
 * 多字段查询我的台账数据
 */
export function queryMultiFieldsMyLedgerData(data) {
  return request({
    url: '/ledger/query/my/multi-fields', 
    method: 'post',
    data
  })
}

/**
 * 获取可用年份列表
 */
export function getAvailableYears(unitName) {
  return request({
    url: '/ledger/query/years',
    method: 'get',
    params: unitName ? { unitName } : {}
  })
}

/**
 * 获取年月列表
 */
export function getYearMonthList(unitName) {
  return request({
    url: '/ledger/query/year-months/list',
    method: 'get',
    params: unitName ? { unitName } : {}
  })
}

/**
 * 获取年份统计
 */
export function getYearStatistics(unitName) {
  return request({
    url: '/ledger/query/year-statistics',
    method: 'get',
    params: unitName ? { unitName } : {}
  })
}

/**
 * 按年月查询台账数据 - 修复版本
 */
export function queryLedgerByYearMonth(params) {
  return request({
    url: '/ledger/query/by-year-month',
    method: 'get',
    params: {
      year: params.year || undefined,
      month: params.month || undefined,
      yearMonth: params.yearMonth || undefined,
      unitName: params.unitName || undefined,
      dataStatus: params.dataStatus || undefined,
      validationStatus: params.validationStatus || undefined,
      page: params.page || 1,
      size: params.size || 20,
      sortField: params.sortField || 'createdTime',
      sortOrder: params.sortOrder || 'DESC'
    }
  })
}

/**
 * 按年查询台账数据 - 修复版本
 */
export function queryLedgerByYear(params) {
  return request({
    url: '/ledger/query/by-year',
    method: 'get',
    params: {
      year: params.year,
      unitName: params.unitName || undefined,
      dataStatus: params.dataStatus || undefined,
      validationStatus: params.validationStatus || undefined,
      page: params.page || 1,
      size: params.size || 20,
      sortField: params.sortField || 'createdTime',
      sortOrder: params.sortOrder || 'DESC'
    }
  })
}

/**
 * 按月查询台账数据 - 修复版本
 */
export function queryLedgerByMonth(params) {
  return request({
    url: '/ledger/query/by-month',
    method: 'get',
    params: {
      year: params.year,
      month: params.month,
      unitName: params.unitName || undefined,
      dataStatus: params.dataStatus || undefined,
      validationStatus: params.validationStatus || undefined,
      page: params.page || 1,
      size: params.size || 20,
      sortField: params.sortField || 'createdTime',
      sortOrder: params.sortOrder || 'DESC'
    }
  })
}