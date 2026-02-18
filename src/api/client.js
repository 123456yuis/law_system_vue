import request from '@/utils/request'

// 获取所有客户信息（分页）
export const getAllClients = ({ page, size }) => {
    return request.post('/client/pageAllClients', { page, size })
}

// 根据ID获取客户详情
export const getClientById = (id) => {
    return request.get(`/client/${id}`)
}

// 添加客户
export const addClient = (clientData) => {
    return request.post('/client/add', clientData)
}

// 更新客户信息
export const updateClient = (clientData) => {
    return request.put('/client/updateClient', clientData)
}

// 删除客户
export const deleteClient = (id) => {
    return request.delete(`/client/deleteClient/${id}`)
}

// 搜索客户
export const searchClients = ({ keyword, page, size }) => {
    return request.post('/client/client/search', { keyword, page, size })
}

// 创建客户预约
export const createAppointment = (appointmentData) => {
    return request.post('/client/createAppointment', appointmentData)
}

// 根据客户ID查询预约列表
export const getAppointmentsByClientId = (clientId) => {
    return request.get(`/client/getAppointmentsByClientId/${clientId}`)
}

// 根据律师ID查询预约列表
export const getAppointmentsByLawerId = (lawerId) => {
    return request.get(`/client/getAppointmentsByLawerId/${lawerId}`)
}

// 根据预约ID查询预约详情
export const getAppointmentById = (id) => {
    return request.get(`/appointment/getById?id=${id}`)
}

// 删除预约
export const deleteAppointment = (id) => {
    return request.delete(`/appointment/delete/${id}`)
}

// 分页查询所有预约记录
export const pageAllAppointments = (queryDto) => {
    return request.post('/client/pageAllAppointments', queryDto)
}

// 获取客户信息
export const getClientInfo = (clientId) => {
    return request.get(`/client/getClientById/${clientId}`, {
        headers: {
            showError: false
        }
    })
}

// 获取律师信息
export const getLawyerInfo = (lawerId) => {
    return request.get(`/client/getLawyerById/${lawerId}`, {
        headers: {
            showError: false
        }
    })
}

// 获取案件信息
export const getCaseInfo = (caseId) => {
    return request.get(`/client/getCaseById/${caseId}`, {
        headers: {
            showError: false
        }
    })
}

// 法律咨询
export const legalChat = (chatData) => {
    return request.post('/legal/chat', chatData, {
        headers: {
            'Content-Type': 'application/json'
        }
    })
}
