import request from './request'

// 获取模板的必填项配置列表
export function getRequiredFieldsByTemplate(templateId) {
  return request({
    url: `/required-field/template/${templateId}`,
    method: 'get'
  })
}

// 获取单位的必填项配置列表
export function getRequiredFieldsByUnit(unitName) {
  return request({
    url: `/required-field/unit/${encodeURIComponent(unitName)}`,
    method: 'get'
  })
}

// 创建必填项配置
export function createRequiredFieldConfig(data) {
  return request({
    url: '/required-field',
    method: 'post',
    data
  })
}

// 批量创建必填项配置
export function batchCreateRequiredFieldConfig(data) {
  return request({
    url: '/required-field/batch',
    method: 'post',
    data
  })
}

// 更新必填项配置
export function updateRequiredFieldConfig(data) {
  return request({
    url: `/required-field/${data.id}`,
    method: 'put',
    data
  })
}

// 批量更新必填项配置
export function batchUpdateRequiredFieldConfig(data) {
  return request({
    url: '/required-field/batch-update',
    method: 'put',
    data
  })
}

// 设置模板的默认必填项
export function setDefaultRequiredFields(templateId, fieldNames) {
  return request({
    url: `/required-field/template/${templateId}/set-default`,
    method: 'post',
    data: fieldNames
  })
}

// 检查字段是否为必填项
export function checkFieldIsRequired(templateId, fieldName) {
  return request({
    url: '/required-field/check',
    method: 'get',
    params: { templateId, fieldName }
  })
}

// 验证数据行的必填项
export function validateRequiredFieldsForRow(data) {
  return request({
    url: '/required-field/validate-row',
    method: 'post',
    data
  })
}