import request from '@/utils/request'

// 律师登录
export const lawyerLogin = ({ username, password }) => {
    return request.post('/lawyer/login', { username, password })
}

// 获取当前律师信息
export const getLawyerInfo = () => {
    return request.get('/lawyer/current/info')
}

// 获取所有律师信息（分页）
export const getAllLawyer = ({ page, size }) => {
    return request.post('/employee/pageAllLawyer', { page, size })
}

// 根据ID获取律师详情
export const getLawyerById = (id) => {
    return request.get(`/lawyer/${id}`)
}

// 添加律师
export const addLawyer = (lawyerData) => {
    return request.post('/employee/addLawyer', lawyerData)
}

// 更新律师信息
export const updateLawyer = (id, lawyerData) => {
    return request.put(`/employee/updateLawyer/${id}`, lawyerData)
}

// 删除律师
export const deleteLawyer = (id) => {
    return request.delete(`/employee/deleteLawyer/${id}`)
}

// 搜索律师
export const searchLawyers = ({ keyword, page, size }) => {
    return request.post('/employee/searchLawyers', { keyword, page, size })
}

// 获取招聘列表
export const getRecruitList = () => {
    return request.get('/recruit/list')
}

// 更新招聘状态
export const updateRecruit = (recruitData) => {
    return request.post(`/recruit/update`, recruitData)
}

// 删除招聘记录
export const deleteRecruit = (id) => {
    return request.delete(`/recruit/delete/${id}`)
}
