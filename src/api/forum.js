import request from '@/utils/request'

// 获取论坛帖子列表
export const getForumPosts = (params) => {
    return request.post('/forum/page', params)
}

// 根据ID获取帖子详情
export const getPostById = (id) => {
    return request.get(`/forum/detail/${id}`)
}

// 创建新帖子
export const createPost = (postData) => {
    return request.post('/forum/add', postData)
}

// 更新帖子
export const updatePost = (id, postData) => {
    
    return request.post(`/forum/edit/${id}`, postData)
}

// 删除帖子
export const deletePost = (id) => {
    return request.delete(`/forum/delete/${id}`)
}

// 获取帖子评论
export const getPostComments = (postId) => {
    return request.get(`/forum/getCommentById/${postId}`)
}

// 添加评论
export const addComment = (commentData) => {
    return request.post(`/forum/comment/add`, commentData)
}

// 删除评论
export const deleteComment = (commentId) => {
    return request.delete(`/forum/comment/delete/${commentId}`)
}

// 点赞帖子
export const likePost = (postId) => {
    return request.put(`/forum/post/like/${postId}`)
}

// 取消点赞帖子
export const unlikePost = (postId) => {
    return request.put(`/forum/post/unlike/${postId}`)
}

// 搜索帖子
export const searchPosts = (keyword, params) => {
    return request.get('/forum/search', {
        params: { keyword, ...params }
    })
}

// 获取帖子分类
export const getPostCategories = () => {
    return request.get('/forum/category')
}

// 根据ID获取分类信息
export const getCategoryById = (id) => {
    return request.get(`/forum/getCategoryById/${id}`)
}

// 获取当前用户信息
export const getCurrentUserInfo = () => {
    return request.get('/employee/current/info')
}

// 点赞评论
export const likeComment = (commentId) => {
    return request.put(`/forum/comment/like/${commentId}`)
}

// 取消点赞评论
export const unlikeComment = (commentId) => {
    return request.put(`/forum/comment/unlike/${commentId}`)
}