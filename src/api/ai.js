import request from '@/utils/request'

// 法律知识问答
export const aiChat = (message) => {
    return request.post('/ai/chat', { message })
}

// 获取聊天历史
export const getChatHistory = () => {
    return request.get('/ai/chat/history')
}

// 删除聊天历史
export const deleteChatHistory = () => {
    return request.delete('/ai/chat/history')
}
