<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ChatDotSquare, User, Calendar, Tickets, Star } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPostById, likePost, unlikePost, getPostComments, addComment, deleteComment, getCategoryById, getCurrentUserInfo, likeComment, unlikeComment } from '@/api/forum'

const route = useRoute()
const router = useRouter()

const postId = ref(route.params.id)
const postDetail = ref(null)
const comments = ref([])
const loading = ref(true)
const loadingComments = ref(false)
const submittingComment = ref(false)
const commentContent = ref('')
const isLiked = ref(false)
const categoryInfo = ref(null)
const currentUser = ref(null)
const commentLikes = ref(new Map()) // 存储评论的点赞状态
const commentLoading = ref(new Map()) // 存储评论的加载状态

// 格式化日期时间
const formatDate = (dateData) => {
  if (!dateData) return ''
  try {
    if (Array.isArray(dateData) && dateData.length >= 5) {
      const [year, month, day, hours, minutes] = dateData
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
    }
    let date
    if (typeof dateData === 'string') {
      const formattedString = dateData.replace('T', ' ')
      date = new Date(formattedString)
    } else {
      date = new Date(dateData)
    }
    if (isNaN(date.getTime())) {
      console.warn('无效的日期格式:', dateData)
      return ''
    }
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  } catch (error) {
    console.error('日期格式化错误:', error)
    return ''
  }
}

// 获取分类信息
const fetchCategoryInfo = async (categoryId) => {
    try {
        console.log('获取分类信息，分类ID:', categoryId)
        if (!categoryId) {
            console.log('分类ID为空，跳过获取分类信息')
            return
        }
        const response = await getCategoryById(categoryId)
        console.log('获取分类信息响应:', response)
        if (response.data.code === 1 || response.data.code === 200) {
            categoryInfo.value = response.data.data
            console.log('分类信息更新:', categoryInfo.value)
        } else {
            console.log('获取分类信息失败，响应码:', response.data.code)
        }
    } catch (error) {
        console.error('获取分类信息失败:', error)
    }
}

// 获取帖子详情
const fetchPostDetail = async () => {
    try {
        loading.value = true
        const response = await getPostById(postId.value)
        console.log('获取帖子详情响应:', response)
        if (response.data.code === 1 || response.data.code === 200) {
            postDetail.value = response.data.data
            console.log('帖子详情数据:', postDetail.value)
            isLiked.value = postDetail.value.isLiked || false
            // 检查分类字段，可能是category、categoryId或其他名称
            const categoryField = postDetail.value.category || postDetail.value.categoryId || postDetail.value.category_id
            console.log('分类字段值:', categoryField)
            // 获取分类信息
            await fetchCategoryInfo(categoryField)
        } else {
            ElMessage.error(response.data.msg || '获取帖子详情失败')
        }
    } catch (error) {
        console.error('获取帖子详情失败:', error)
        ElMessage.error('获取帖子详情失败，请稍后重试')
    } finally {
        loading.value = false
    }
}

// 获取评论列表
const fetchComments = async () => {
    try {
        loadingComments.value = true
        const response = await getPostComments(postId.value)
        console.log('获取评论响应:', response)
        if (response.data.code === 1 || response.data.code === 200) {
            comments.value = response.data.data
        } else {
            console.log('获取评论失败，响应码:', response.data.code)
        }
    } catch (error) {
        console.error('获取评论失败:', error)
    } finally {
        loadingComments.value = false
    }
}

// 点赞帖子
const handleLike = async () => {
    try {
        if (isLiked.value) {
            // 取消点赞
            console.log('开始取消点赞，帖子ID:', postId.value)
            const unlikeResponse = await unlikePost(postId.value)
            console.log('取消点赞响应:', unlikeResponse)
            postDetail.value.likeCount = Math.max(0, (postDetail.value.likeCount || 0) - 1)
            isLiked.value = false
            ElMessage.success('取消点赞成功')
        } else {
            // 点赞
            console.log('开始点赞，帖子ID:', postId.value)
            const likeResponse = await likePost(postId.value)
            console.log('点赞响应:', likeResponse)
            postDetail.value.likeCount = (postDetail.value.likeCount || 0) + 1
            isLiked.value = true
            ElMessage.success('点赞成功')
        }
    } catch (error) {
        console.error('点赞/取消点赞错误:', error)
        console.error('错误详情:', error.response || error.message)
        ElMessage.error(isLiked.value ? '取消点赞失败' : '点赞失败')
    }
}

// 提交评论
const handleSubmitComment = async () => {
    if (!commentContent.value.trim()) {
        ElMessage.warning('请输入评论内容')
        return
    }
    
    try {
        submittingComment.value = true
        // 构建评论数据，包含所有必要字段
        console.log('提交评论时的当前用户信息:', currentUser.value)
        console.log('提交评论时的currentUser.value?.name:', currentUser.value?.name)
        console.log('提交评论时的currentUser.value?.username:', currentUser.value?.username)
        
        const commentData = {
            postId: postId.value,
            authorId: currentUser.value?.id || 1, // 使用当前用户ID，如果获取失败则使用默认值
            authorName: currentUser.value?.name || currentUser.value?.username || '当前用户', // 使用当前用户名，如果获取失败则使用默认值
            content: commentContent.value,
            parentId: null // 顶级评论，父评论ID为null
        }
        
        console.log('提交的评论数据:', commentData)
        
        const response = await addComment(commentData)
        console.log('提交评论响应:', response)
        if (response.data.code === 1 || response.data.code === 200) {
            ElMessage.success('评论成功')
            commentContent.value = ''
            await fetchComments()
        } else {
            ElMessage.error(response.data.msg || '评论失败')
        }
    } catch (error) {
        console.error('评论失败:', error)
        ElMessage.error('评论失败，请稍后重试')
    } finally {
        submittingComment.value = false
    }
}

// 删除评论
const handleDeleteComment = async (commentId) => {
    try {
        // 显示确认对话框
        await ElMessageBox.confirm('确定要删除该评论吗？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        })
        
        const response = await deleteComment(commentId)
        console.log('删除评论响应:', response)
        if (response.data.code === 1 || response.data.code === 200) {
            ElMessage.success('删除评论成功')
            await fetchComments()
        } else {
            ElMessage.error(response.data.msg || '删除评论失败')
        }
    } catch (error) {
        // 如果是用户取消操作，不显示错误信息
        if (error !== 'cancel') {
            console.error('删除评论失败:', error)
            ElMessage.error('删除评论失败，请稍后重试')
        }
    }
}

// 点赞评论
const handleLikeComment = async (commentId) => {
    try {
        commentLoading.value.set(commentId, true)
        const response = await likeComment(commentId)
        console.log('点赞评论响应:', response)
        if (response.data.code === 1 || response.data.code === 200) {
            ElMessage.success('点赞成功')
            commentLikes.value.set(commentId, true)
            // 更新评论的点赞数
            const comment = comments.value.find(c => c.id === commentId)
            if (comment) {
                comment.likeCount = (comment.likeCount || 0) + 1
            }
        } else {
            ElMessage.error(response.data.msg || '点赞失败')
        }
    } catch (error) {
        console.error('点赞评论失败:', error)
        ElMessage.error('点赞失败，请稍后重试')
    } finally {
        commentLoading.value.set(commentId, false)
    }
}

// 取消点赞评论
const handleUnlikeComment = async (commentId) => {
    try {
        commentLoading.value.set(commentId, true)
        const response = await unlikeComment(commentId)
        console.log('取消点赞评论响应:', response)
        if (response.data.code === 1 || response.data.code === 200) {
            ElMessage.success('取消点赞成功')
            commentLikes.value.set(commentId, false)
            // 更新评论的点赞数
            const comment = comments.value.find(c => c.id === commentId)
            if (comment) {
                comment.likeCount = Math.max(0, (comment.likeCount || 0) - 1)
            }
        } else {
            ElMessage.error(response.data.msg || '取消点赞失败')
        }
    } catch (error) {
        console.error('取消点赞评论失败:', error)
        ElMessage.error('取消点赞失败，请稍后重试')
    } finally {
        commentLoading.value.set(commentId, false)
    }
}

// 返回列表
const goBack = () => {
    router.push('/forum')
}

// 获取当前用户信息
const fetchCurrentUser = async () => {
    try {
        console.log('开始获取当前用户信息')
        const response = await getCurrentUserInfo()
        console.log('获取当前用户信息响应:', response)
        console.log('响应状态码:', response.data.code)
        console.log('响应数据:', response.data.data)
        
        if (response.data.code === 1 || response.data.code === 200) {
            currentUser.value = response.data.data
            console.log('当前用户信息:', currentUser.value)
            console.log('当前用户ID:', currentUser.value?.id)
            console.log('当前用户姓名:', currentUser.value?.name)
            console.log('当前用户用户名:', currentUser.value?.username)
        } else {
            console.log('获取当前用户信息失败，响应码:', response.data.code)
            // 如果获取失败，使用默认值
            currentUser.value = {
                id: 1,
                name: '当前用户'
            }
        }
    } catch (error) {
        console.error('获取当前用户信息失败:', error)
        console.error('错误类型:', error.type)
        console.error('错误消息:', error.message)
        // 如果获取失败，使用默认值
        currentUser.value = {
            id: 1,
            name: '当前用户'
        }
    }
}

// 初始化数据
onMounted(() => {
    fetchPostDetail()
    fetchComments()
    fetchCurrentUser()
})
</script>

<template>
    <div class="forum-detail-container">
        <!-- 页面头部 -->
        <div class="page-header">
            <div class="header-content">
                <h1 class="page-title">
                    <el-button 
                        type="default" 
                        @click="goBack" 
                        :icon="ArrowLeft"
                        class="back-button"
                    >
                        返回列表
                    </el-button>
                    论坛详情
                </h1>
                <p class="page-description">查看和讨论法律相关话题</p>
            </div>
        </div>

        <!-- 帖子详情 -->
        <el-card class="post-detail-card" v-loading="loading">
            <template v-if="postDetail">
                <!-- 帖子标题和信息 -->
                <div class="post-header">
                    <h2 class="post-title">{{ postDetail.title }}</h2>
                    <div class="post-meta">
                        <div class="meta-item">
                            <el-icon :icon="User" />
                            <span>{{ postDetail.authorName || '未知作者' }}</span>
                        </div>
                        <div class="meta-item">
                            <el-icon :icon="Calendar" />
                            <span>{{ formatDate(postDetail.createTime) }}</span>
                        </div>
                        <div class="meta-item">
                            <el-icon :icon="Tickets" />
                            <el-tag type="info" size="small">{{ categoryInfo?.name || postDetail.categoryName || '未分类' }}</el-tag>
                        </div>
                    </div>
                </div>

                <!-- 帖子内容 -->
                <div class="post-content">
                    <div class="content-inner">
                        {{ postDetail.content }}
                    </div>
                </div>

                <!-- 帖子统计和操作 -->
                <div class="post-stats">
                    <div class="stats-left">
                        <div class="stat-item">
                            <el-icon :icon="ChatDotSquare" />
                            <span>{{ postDetail.commentCount || 0 }} 评论</span>
                        </div>
                        <div class="stat-item">
                            <el-icon :icon="Star" />
                            <span>{{ postDetail.likeCount || 0 }} 点赞</span>
                        </div>
                    </div>
                    <div class="stats-right">
                        <el-button 
                            :type="isLiked ? 'default' : 'primary'" 
                            :icon="isLiked ? Star : Star" 
                            @click="handleLike"
                        >
                            {{ isLiked ? '取消点赞' : '点赞' }}
                        </el-button>
                    </div>
                </div>
            </template>
            <template v-else>
                <div class="empty-state">
                    <p>帖子不存在或已被删除</p>
                </div>
            </template>
        </el-card>

        <!-- 评论区 -->
        <el-card class="comments-card" v-if="postDetail">
            <template #header>
                <div class="card-header">
                    <h3>评论区</h3>
                    <span class="comment-count">({{ comments.length }} 条评论)</span>
                </div>
            </template>

            <!-- 评论输入 -->
            <div class="comment-input">
                <el-input
                    v-model="commentContent"
                    type="textarea"
                    :rows="3"
                    placeholder="写下你的评论..."
                    maxlength="500"
                    show-word-limit
                    resize="none"
                    class="comment-textarea"
                />
                <div class="input-actions">
                    <el-button 
                        type="primary" 
                        @click="handleSubmitComment"
                        :loading="submittingComment"
                        class="submit-button"
                    >
                        提交评论
                    </el-button>
                </div>
            </div>

            <!-- 评论列表 -->
            <div class="comments-list">
                <div 
                    v-for="comment in comments" 
                    :key="comment.id" 
                    class="comment-item"
                    :class="{ 'comment-item-hover': true }"
                >
                    <div class="comment-avatar">
                        <div class="avatar-circle">{{ comment.authorName.charAt(0) }}</div>
                    </div>
                    <div class="comment-body">
                        <div class="comment-header">
                            <span class="comment-author">{{ comment.authorName }}</span>
                            <span class="comment-time">{{ formatDate(comment.createTime) }}</span>
                        </div>
                        <div class="comment-content">
                            {{ comment.content }}
                        </div>
                        <div class="comment-actions">
                            <el-button 
                                type="text" 
                                size="small"
                                :icon="commentLikes.get(comment.id) ? ThumbsUpFilled : ThumbsUp"
                                :loading="commentLoading.get(comment.id)"
                                @click="commentLikes.get(comment.id) ? handleUnlikeComment(comment.id) : handleLikeComment(comment.id)"
                                class="like-button"
                                :class="{ 'liked': commentLikes.get(comment.id) }"
                            >
                                {{ commentLikes.get(comment.id) ? '已点赞' : '点赞' }} ({{ comment.likeCount || 0 }})
                            </el-button>
                            <el-button 
                                type="text" 
                                size="small"
                                @click="handleDeleteComment(comment.id)"
                                class="delete-button"
                            >
                                删除
                            </el-button>
                        </div>
                    </div>
                </div>
                <div v-if="loadingComments" class="loading-comments">
                    <el-skeleton :rows="3" animated />
                </div>
                <div v-else-if="comments.length === 0" class="empty-comments">
                    <div class="empty-icon">💬</div>
                    <p>暂无评论，快来发表你的看法吧！</p>
                </div>
            </div>
        </el-card>
    </div>
</template>

<style lang="scss" scoped>
.forum-detail-container {
    padding: 24px;
    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    min-height: 100vh;
    font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.page-header {
    margin-bottom: 24px;
    
    .header-content {
        text-align: center;
        
        .page-title {
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            color: #2d3748;
            margin-bottom: 10px;
            
            .back-button {
                margin-right: 20px;
            }
        }
        
        .page-description {
            color: #64748b;
            font-size: 16px;
            margin: 0;
        }
    }
}

.post-detail-card {
    margin-bottom: 24px;
    border-radius: 12px;
    background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    border: none;
}

.post-header {
    margin-bottom: 20px;
    
    .post-title {
        font-size: 24px;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 16px;
        line-height: 1.4;
    }
    
    .post-meta {
        display: flex;
        gap: 20px;
        flex-wrap: wrap;
        
        .meta-item {
            display: flex;
            align-items: center;
            gap: 6px;
            color: #64748b;
            font-size: 14px;
        }
    }
}

.post-content {
    margin-bottom: 30px;
    padding: 20px;
    background: #f8fafc;
    border-radius: 8px;
    
    .content-inner {
        line-height: 1.8;
        color: #334155;
        font-size: 16px;
        white-space: pre-wrap;
    }
}

.post-stats {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 20px;
    border-top: 1px solid #e2e8f0;
    
    .stats-left {
        display: flex;
        gap: 30px;
        
        .stat-item {
            display: flex;
            align-items: center;
            gap: 6px;
            color: #64748b;
            font-size: 14px;
        }
    }
}

.comments-card {
    border-radius: 12px;
    background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    border: none;
    
    .card-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        
        h3 {
            margin: 0;
            font-size: 18px;
            font-weight: 600;
            color: #1e293b;
        }
        
        .comment-count {
            color: #64748b;
            font-size: 14px;
        }
    }
}

.comment-input {
    margin-bottom: 30px;
    
    .comment-textarea {
        border-radius: 8px;
        border: 1px solid #e2e8f0;
        transition: all 0.3s ease;
        
        &:focus {
            border-color: #4f46e5;
            box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
        }
    }
    
    .input-actions {
        display: flex;
        justify-content: flex-end;
        margin-top: 12px;
        
        .submit-button {
            border-radius: 6px;
            transition: all 0.3s ease;
            
            &:hover {
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
            }
        }
    }
}

.comments-list {
    .comment-item {
        display: flex;
        padding: 16px 0;
        border-bottom: 1px solid #e2e8f0;
        transition: all 0.3s ease;
        
        &:last-child {
            border-bottom: none;
        }
        
        &:hover {
            background-color: #f8fafc;
            padding-left: 8px;
            border-radius: 8px;
        }
        
        .comment-avatar {
            margin-right: 12px;
            flex-shrink: 0;
            
            .avatar-circle {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: linear-gradient(135deg, #4f46e5, #7c3aed);
                color: white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 600;
                font-size: 16px;
            }
        }
        
        .comment-body {
            flex: 1;
        }
        
        .comment-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
            
            .comment-author {
                font-weight: 600;
                color: #1e293b;
                font-size: 14px;
            }
            
            .comment-time {
                color: #94a3b8;
                font-size: 12px;
            }
        }
        
        .comment-content {
            color: #334155;
            line-height: 1.6;
            margin-bottom: 12px;
            font-size: 14px;
            white-space: pre-wrap;
        }
        
        .comment-actions {
            display: flex;
            justify-content: flex-end;
            gap: 16px;
            
            .like-button {
                color: #64748b;
                transition: all 0.3s ease;
                
                &:hover {
                    color: #4f46e5;
                }
                
                &.liked {
                    color: #4f46e5;
                    font-weight: 500;
                }
            }
            
            .delete-button {
                color: #ef4444;
                
                &:hover {
                    color: #dc2626;
                    text-decoration: underline;
                }
            }
        }
    }
    
    .empty-comments {
        text-align: center;
        padding: 60px 0;
        color: #94a3b8;
        
        .empty-icon {
            font-size: 48px;
            margin-bottom: 16px;
        }
        
        p {
            font-size: 16px;
            margin: 0;
        }
    }
    
    .loading-comments {
        padding: 40px 0;
    }
}

.empty-state {
    text-align: center;
    padding: 60px 0;
    color: #94a3b8;
}

// 响应式设计
@media (max-width: 768px) {
    .forum-detail-container {
        padding: 12px;
    }
    
    .post-header {
        .post-title {
            font-size: 20px;
        }
        
        .post-meta {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
        }
    }
    
    .post-stats {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
        
        .stats-left {
            width: 100%;
            justify-content: space-between;
        }
    }
}
</style>