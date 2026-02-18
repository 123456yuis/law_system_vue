import request from '@/utils/request'
import { useEmployeeStore } from '@/stores/modules/employee'

// 法律知识问答（支持流式响应）
export const aiChat = (message, memoryId) => {
    const employeeStore = useEmployeeStore()
    const baseURL = '/api'
    const url = `${baseURL}/legal/chat`
    const data = {
        message,
        memoryId: memoryId || Date.now().toString()
    }
    
    return fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'token': employeeStore.token || ''
        },
        body: JSON.stringify(data)
    })
}

// 获取聊天历史
export const getChatHistory = () => {
    return request.get('/ai/chat/history')
}

// 删除聊天历史
export const deleteChatHistory = () => {
    return request.delete('/ai/chat/history')
}
