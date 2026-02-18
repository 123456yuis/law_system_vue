import request from '@/utils/request'
import { mapFrontendToBackend } from '@/utils/caseDataMapper'

// 分页查询案件列表（支持搜索）
export const getCaseList = (params) => {
    console.log("形参",params)
    // 构建后端期望的参数格式
    const backendParams = {
        page: params.page || 1,
        size: params.pageSize || 10,
        clientName: params.clientName || "",
        caseName: params.caseName || "",
        lawyerName: params.lawyerName || "",
        caseType: params.caseType || ""
    }
    return request.post('/lawer/case/page', backendParams)
}

// 律师分页查询案件列表
export const getLawyerCaseList = (params) => {
    console.log("律师案件形参",params)
    const backendParams = {
        page: params.page || 1,
        size: params.pageSize || 10,
        clientName: params.clientName || "",
        caseName: params.caseName || "",
        caseType: params.caseType || ""
    }
    return request.post('/lawyer/case/page', backendParams)
}
// 根据ID获取案件详情
export const getCaseById = (id) => {
    return request.get(`/lawer/case/${id}`)
}

// 添加案件
export const addCase = (caseData) => {
  // 使用映射函数将前端字段转换为后端字段
  const backendData = mapFrontendToBackend(caseData)
  console.log('前端提交数据:', caseData)
  console.log('映射后的后端数据:', backendData)
  return request.post('/lawer/case', caseData)
}

// 更新案件
export const updateCase = (caseData) => {
  // 使用映射函数将前端字段转换为后端字段
  return request.put(`/lawer/case/update`, caseData)
}

// 删除案件
export const deleteCase = (id) => {
    return request.delete(`/lawer/case/delete/${id}`)
}

// 搜索案件（高级搜索）
export const searchCases = (params) => {
    // 构建搜索参数
    const searchParams = {
        page: params.page || 1,
        size: params.pageSize || 10,
        ...params
    }
    
    // 移除前端特定字段
    delete searchParams.pageSize
    
    return request.post('/lawer/case/search', searchParams)
}

// 获取案件统计信息
export const getCaseStatistics = (params = {}) => {
    // 可以接受过滤参数
    return request.post('/lawer/case/statistics', params)
}

// 批量删除案件
export const batchDeleteCases = (ids) => {
    return request.post('/lawer/case/batch-delete', { ids })
}

// 导出案件数据
export const exportCases = (params) => {
    return request.post('/lawer/case/export', params, {
        responseType: 'blob'
    })
}

// 获取案件类型统计
export const getCaseTypeStats = () => {
    return request.get('/lawer/case/type-stats')
}

// 获取案件状态统计
export const getCaseStatusStats = () => {
    return request.get('/lawer/case/status-stats')
}

// 获取时间范围统计
export const getCaseTimeStats = (params) => {
    return request.post('/lawer/case/time-stats', params)
}

// 获取律师列表
export const getLawyerList = () => {
    return request.get('/employee/getAllLawyer')
}

// 律师获取律师列表（用于案件选择）
export const getLawyerListForLawyer = () => {
    return request.get('/lawyer/list')
}

// 获取客户列表
export const getClientList = () => {
    return request.get('/client/getAllClients')
}

// 获取律师的客户列表
export const getLawyerClientList = () => {
    return request.get('/lawyer/client/list')
}

// 获取单个客户信息
export const getClientById = (id) => {
    return request.get(`/client/getClientById/${id}`)
}

// 获取单个律师信息
export const getLawyerById = (id) => {
    return request.get(`/lawyer/${id}`)
}

// 获取案件类型列表
export const getCaseTypeList = () => {
    return request.get('/lawyer/case/types')
}

// 获取案件分类统计
export const getCaseCategoryStatistics = () => {
    return request.get('/statistics/getCaseCategoryStatistics')
}

// 获取律师案件统计
export const getLawyerCaseCount = () => {
    return request.get('/statistics/getLawyerCaseCount')
}