<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Search, Edit, Delete, View, ChatDotSquare, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getForumPosts, createPost, updatePost, deletePost, likePost, getPostCategories, getPostById } from '@/api/forum'
import { useEmployeeStore } from '@/stores/modules/employee'

const employeeStore = useEmployeeStore()
const router = useRouter()

// 搜索表单
const searchForm = reactive({
    keyword: '',
    category: '',
    status: ''
})

// 分页数据
const pageData = reactive({
    page: 1,
    size: 10,
    total: 0
})

// 帖子列表
const postList = ref([])
const loading = ref(false)
const categories = ref([])

// 对话框控制
const dialogVisible = ref(false)
const dialogTitle = ref('发布新帖')
const isEdit = ref(false)
const currentPostId = ref(null)



// 帖子表单
const postForm = reactive({
    title: '',
    content: '',
    category: ''
})

// 表单验证规则
const formRules = {
    title: [
        { required: true, message: '请输入帖子标题', trigger: 'blur' },
        { min: 5, max: 100, message: '标题长度在 5 到 100 个字符', trigger: 'blur' }
    ],
    content: [
        { required: true, message: '请输入帖子内容', trigger: 'blur' },
        { min: 10, message: '内容至少需要10个字符', trigger: 'blur' }
    ],
    category: [
        { required: true, message: '请选择帖子分类', trigger: 'change' }
    ]
}

const formRef = ref()

// ========== 工具函数 ==========
/**
 * 格式化日期时间
 * @param {string | Date} time - 日期对象或字符串
 * @returns {string} - 格式化后的日期字符串
 */
const formatDate = (time) => {
    console.log('时间参数', time);

    // 处理假值情况
    if (!time || time === 'null' || time === 'undefined' || time === '') return '';

    // 如果时间是数组格式 [年, 月, 日, 时, 分]
    if (Array.isArray(time)) {
        const [year, month, day, hour, minute] = time;
        const date = new Date(year, month - 1, day, hour, minute); // 注意月份从0开始
        if (isNaN(date.getTime())) return '';
        const Y = date.getFullYear();
        const M = (date.getMonth() + 1).toString().padStart(2, '0');
        const D = date.getDate().toString().padStart(2, '0');
        const h = date.getHours().toString().padStart(2, '0');
        const m = date.getMinutes().toString().padStart(2, '0');
        const s = date.getSeconds().toString().padStart(2, '0');
        return `${Y}-${M}-${D} ${h}:${m}:${s}`;
    }

    const date = new Date(time);

    // 检查日期对象是否有效
    if (isNaN(date.getTime())) return '';

    const Y = date.getFullYear();
    const M = (date.getMonth() + 1).toString().padStart(2, '0');
    const D = date.getDate().toString().padStart(2, '0');
    const h = date.getHours().toString().padStart(2, '0');
    const m = date.getMinutes().toString().padStart(2, '0');
    const s = date.getSeconds().toString().padStart(2, '0');
    return `${Y}-${M}-${D} ${h}:${m}:${s}`;
}
// 获取帖子列表
const fetchPosts = async () => {
    try {
        loading.value = true
        const params = {
            page: pageData.page,
            size: pageData.size,
            ...searchForm
        }
        
        // 尝试获取真实数据，失败时使用假数据
        try {
            const res = await getForumPosts(params)
            if (res.data.data && res.data.data.records && res.data.data.records.length > 0) {
                // 处理后端返回的数据，确保id是字符串类型
                postList.value = res.data.data.records.map(item => ({
                    ...item,
                    id: String(item.id)
                }))
                // 处理总记录数，后端可能返回错误的total，使用records长度作为临时解决方案
                pageData.total = res.data.data.total || res.data.data.records.length
                console.log("返回数据",res)
                console.log('帖子列表',postList);
                
            } else {
                // 使用假数据
                const allMockData = generateMockData()
                const startIndex = (pageData.page - 1) * pageData.size
                const endIndex = startIndex + pageData.size
                postList.value = allMockData.slice(startIndex, endIndex)
                pageData.total = allMockData.length
            }
        } catch (apiError) {
            console.warn('API调用失败，使用假数据:', apiError)
            // 使用假数据
            const allMockData = generateMockData()
            const startIndex = (pageData.page - 1) * pageData.size
            const endIndex = startIndex + pageData.size
            postList.value = allMockData.slice(startIndex, endIndex)
            pageData.total = allMockData.length
        }
    } catch (error) {
        ElMessage.error('获取帖子列表失败')
        console.error('获取帖子列表失败:', error)
    } finally {
        loading.value = false
    }
}

// 获取分类列表
const fetchCategories = async () => {
    try {
        const res = await getPostCategories()
        categories.value = res.data.data || []
        console.log('分类列表', categories);
    } catch (error) {
        console.error('获取分类列表失败:', error)
    }
}

// 搜索帖子
const handleSearch = () => {
    pageData.page = 1
    fetchPosts()
}

// 重置搜索
const handleReset = () => {
    searchForm.keyword = ''
    searchForm.category = ''
    searchForm.status = ''
    pageData.page = 1
    fetchPosts()
}

// 打开发布对话框
const handleAdd = () => {
    dialogTitle.value = '发布新帖'
    isEdit.value = false
    currentPostId.value = null
    resetForm()
    dialogVisible.value = true
}

// 编辑帖子
const handleEdit = async (post) => {
    console.log('编辑请求', post.category);
    
    dialogTitle.value = '编辑帖子'
    isEdit.value = true
    currentPostId.value = post.id
    
    // 填充表单数据
    postForm.title = post.title || ''
    postForm.content = post.content || ''
    postForm.category = post.category || ''
    
    // 从postList中查找更详细的内容
    for (let m in postList.value) {
        if (postList.value[m].id == post.id) {
            postForm.content = postList.value[m].content
            break
        }
    }
    
    dialogVisible.value = true
}

// 删除帖子
const handleDelete = async (post) => {
    try {
        await ElMessageBox.confirm(
            `确定要删除帖子 "${post.title}" 吗？`,
            '删除确认',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
            }
        )
        
        await deletePost(post.id)
        ElMessage.success('删除成功')
        await fetchPosts()
    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error('删除失败')
            console.error('删除帖子失败:', error)
        }
    }
}

// 查看帖子详情
const handleView = (post) => {
    
    console.log(post)
    router.push(`/forum/detail/${post.id}`)
}

// 提交表单
const handleSubmit = async () => {
    try {
        await formRef.value.validate()
        
        if (isEdit.value) {
            // 编辑时使用editDto，只包含title、content、category字段
            //console.log("编辑提交数据",categories);
            
            const editDto = {
                title: postForm.title,
                content: postForm.content,
                category: postForm.category
            }
            //console.log('编辑数据请求', typeof(currentPostId.value), editDto);
            await updatePost(currentPostId.value, editDto)
            ElMessage.success('更新成功')
        } else {
            // 发布新帖时使用符合后端要求的postData
            const postData = {
                title: postForm.title,
                content: postForm.content,
                category: postForm.category
            }
            await createPost(postData)
            ElMessage.success('发布成功')
        }
        
        dialogVisible.value = false
        await fetchPosts()
    } catch (error) {
        if (error !== false) {
            ElMessage.error(isEdit.value ? '更新失败' : '发布失败')
            console.error('提交失败:', error)
        }
    }
}

// 重置表单
const resetForm = () => {
    postForm.title = ''
    postForm.content = ''
    postForm.category = ''
    if (formRef.value) {
        formRef.value.resetFields()
    }
}

// 取消操作
const handleCancel = () => {
    dialogVisible.value = false
    resetForm()
}

// 分页处理
const handleSizeChange = (size) => {
    pageData.size = size
    pageData.page = 1
    fetchPosts()
}

const handleCurrentChange = (page) => {
    pageData.page = page
    fetchPosts()
}

// 获取分类名称
const getCategoryName = (categoryId) => {
    const category = categories.value.find(cat => cat.id === categoryId)
    return category ? category.name : '未知分类'
}

// 获取状态标签类型
const getStatusType = (status) => {
    switch (status) {
        case 'published': return 'success'
        case 'draft': return 'info'
        case 'deleted': return 'danger'
        default: return 'info'
    }
}

// 获取状态文本
const getStatusText = (status) => {
    switch (status) {
        case 'published': return '已发布'
        case 'draft': return '草稿'
        case 'deleted': return '已删除'
        default: return '未知'
    }
}

// 初始化数据
onMounted(() => {
    fetchPosts()
    fetchCategories()
})

// 监听分页变化
watch(() => pageData.page, fetchPosts)
watch(() => pageData.size, fetchPosts)
</script>

<template>
    <div class="forum-container">
        <!-- 页面头部 -->
        <div class="page-header">
            <div class="header-content">
                <h1 class="page-title">
                    <el-icon class="title-icon"><ChatDotSquare /></el-icon>
                    法律论坛
                </h1>
                <p class="page-description">分享法律知识，交流办案经验，共同进步</p>
            </div>
        </div>

        <!-- 搜索和操作区域 -->
        <el-card class="search-card" shadow="never">
            <div class="toolbar">
                <el-button type="primary" @click="handleAdd" :icon="Plus">
                    发布新帖
                </el-button>
                
                <div class="search-form">
                    <el-input
                        v-model="searchForm.keyword"
                        placeholder="搜索帖子标题或内容"
                        :prefix-icon="Search"
                        clearable
                        style="width: 300px; margin-right: 10px;"
                        @keyup.enter="handleSearch"
                    />
                    
                    <el-select
                        v-model="searchForm.category"
                        placeholder="选择分类"
                        clearable
                        style="width: 150px; margin-right: 10px;"
                    >
                        <el-option
                            v-for="category in categories"
                            :key="category.id"
                            :label="category.name"
                            :value="category.id"
                        />
                    </el-select>
                    
                    <el-button type="primary" @click="handleSearch" :icon="Search">
                        搜索
                    </el-button>
                    <el-button @click="handleReset" :icon="Refresh">
                        重置
                    </el-button>
                </div>
            </div>
        </el-card>

        <!-- 帖子列表 -->
        <el-card class="posts-card">
            <el-table 
                :data="postList" 
                v-loading="loading"
                empty-text="暂无帖子数据"
                class="posts-table"
            >
                <el-table-column label="标题" min-width="300">
                    <template #default="{ row }">
                        <div class="post-title">
                            <span class="title-text">{{ row.title }}</span>
                            <el-tag v-if="row.isTop" type="danger" size="small" style="margin-left: 8px;">
                                置顶
                            </el-tag>
                        </div>
                    </template>
                </el-table-column>
                
                <el-table-column label="分类" width="120">
                    <template #default="{ row }">
                        <el-tag type="info" size="small">
                            {{ row.category }}
                        </el-tag>
                    </template>
                </el-table-column>
                
                <el-table-column label="作者" width="120" prop="author" />
                
                <el-table-column label="浏览量" width="100" prop="viewCount">
                    <template #default="{ row }">
                        {{ row.browseCount || 0 }}
                    </template>
                </el-table-column>
                
                <el-table-column label="点赞量" width="80" prop="likeCount">
                    <template #default="{ row }">
                        <span class="like-count">{{ row.likeCount || 0 }}</span>
                    </template>
                </el-table-column>
                
                <el-table-column label="发布时间" width="150" prop="publishTime">
                    <template #default="{ row }">
                        {{ formatDate(row.publishTime) || '暂无时间' }}
                    </template>
                </el-table-column>
                
                <el-table-column label="操作" width="180" fixed="right">
                    <template #default="{ row }">
                        <div class="action-buttons">
                            <el-button 
                                type="primary" 
                                size="small"
                                @click="handleView(row)"
                                :icon="View"
                            >
                                查看
                            </el-button>
                            
                            <el-button 
                                type="warning" 
                                size="small"
                                @click="handleEdit(row)"
                                :icon="Edit"
                            >
                                编辑
                            </el-button>
                            
                            <el-button 
                                type="danger" 
                                size="small"
                                @click="handleDelete(row)"
                                :icon="Delete"
                            >
                                删除
                            </el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-container">
                <el-pagination
                    v-model:current-page="pageData.page"
                    v-model:page-size="pageData.size"
                    :page-sizes="[5, 10, 20, 50]"
                    :total="pageData.total"
                    layout="total, sizes, prev, pager, next, jumper"
                    @size-change="handleSizeChange"
                    @current-change="handleCurrentChange"
                />
            </div>
        </el-card>

        <!-- 发布/编辑帖子对话框 -->
        <el-dialog
            v-model="dialogVisible"
            :title="dialogTitle"
            width="800px"
            :close-on-click-modal="false"
        >
            <el-form
                ref="formRef"
                :model="postForm"
                :rules="formRules"
                label-width="80px"
                label-position="top"
            >
                <el-form-item label="帖子标题" prop="title">
                    <el-input 
                        v-model="postForm.title" 
                        placeholder="请输入帖子标题"
                        maxlength="100"
                        show-word-limit
                    />
                </el-form-item>
                
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="分类" prop="category">
                            <el-select 
                                v-model="postForm.category" 
                                placeholder="请选择分类"
                                style="width: 100%"
                            >
                                <el-option
                                    v-for="category in categories"
                                    :key="category.id"
                                    :label="category.name"
                                    :value="category.name"
                                />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                
                <el-form-item label="帖子内容" prop="content">
                    <el-input
                        v-model="postForm.content"
                        type="textarea"
                        :rows="10"
                        placeholder="请输入帖子内容"
                        maxlength="5000"
                        show-word-limit
                    />
                </el-form-item>
            </el-form>

            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="handleCancel">取消</el-button>
                    <el-button type="primary" @click="handleSubmit">
                        {{ isEdit ? '更新' : '发布' }}
                    </el-button>
                </span>
            </template>
        </el-dialog>
    </div>
</template>

<style lang="scss" scoped>
.forum-container {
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
            font-size: 32px;
            font-weight: 700;
            color: #2d3748;
            margin-bottom: 12px;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            
            .title-icon {
                margin-right: 12px;
                font-size: 36px;
                color: #4f46e5;
                filter: drop-shadow(0 2px 4px rgba(79, 70, 229, 0.3));
            }
        }
        
        .page-description {
            color: #64748b;
            font-size: 18px;
            margin: 0;
            font-weight: 400;
            line-height: 1.6;
        }
    }
}

.search-card {
    margin-bottom: 24px;
    border-radius: 12px;
    background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    border: none;
    
    .toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .el-button {
            border-radius: 8px;
            font-weight: 500;
            transition: all 0.3s ease;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            
            &:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
            }
        }
        
        .search-form {
            display: flex;
            align-items: center;
            gap: 16px;
            
            .el-input {
                :deep(.el-input__wrapper) {
                    border-radius: 10px;
                    transition: all 0.3s ease;
                    
                    &:hover {
                        box-shadow: 0 0 0 1px #4f46e5 inset;
                    }
                }
            }
            
            .el-select {
                :deep(.el-input__wrapper) {
                    border-radius: 10px;
                    transition: all 0.3s ease;
                    
                    &:hover {
                        box-shadow: 0 0 0 1px #4f46e5 inset;
                    }
                }
            }
            
            .el-button {
                border-radius: 10px;
                padding: 10px 20px;
                font-weight: 500;
                
                &:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
                }
            }
        }
    }
}

.posts-card {
    border-radius: 12px;
    background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    border: none;
    
    .posts-table {
        :deep(.el-table) {
            border-radius: 8px;
            overflow: hidden;
            
            .el-table__header {
                background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
                
                th {
                    background: transparent;
                    color: white;
                    font-weight: 600;
                    border-bottom: none;
                }
            }
            
            .el-table__row {
                height: 65px;
                transition: all 0.3s ease;
                
                &:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                    background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
                }
                
                .post-title {
                    .title-text {
                        font-weight: 600;
                        color: #1e293b;
                        font-size: 15px;
                        line-height: 1.4;
                    }
                }
                
                .like-count {
                    color: #ef4444;
                    font-weight: 600;
                    font-size: 14px;
                }
            }
        }
    }
}

.pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 24px;
    padding: 24px 0;
    
    :deep(.el-pagination) {
        .btn-prev, .btn-next, .number {
            border-radius: 8px;
            border: 1px solid #e2e8f0;
            transition: all 0.3s ease;
            
            &:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                border-color: #4f46e5;
            }
        }
        
        .active {
            background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
            border-color: #4f46e5;
            color: white;
        }
    }
}

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
}

.action-buttons {
    display: flex;
    gap: 8px;
    flex-wrap: nowrap;
    justify-content: center;
    align-items: center;
    
    .el-button {
        margin: 0;
        min-width: 50px;
        padding: 6px 10px;
        border-radius: 6px;
        font-weight: 500;
        font-size: 12px;
        transition: all 0.2s ease;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
        
        &:hover {
            transform: translateY(-1px);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }
        
        .el-icon {
            margin-right: 4px;
            font-size: 12px;
        }
        
        &.el-button--primary {
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            border: none;
            
            &:hover {
                background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
            }
        }
        
        &.el-button--warning {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            border: none;
            
            &:hover {
                background: linear-gradient(135deg, #eab308 0%, #ca8a04 100%);
            }
        }
        
        &.el-button--danger {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            border: none;
            
            &:hover {
                background: linear-gradient(135deg, #f87171 0%, #ef4444 100%);
            }
        }
    }
}

// 响应式设计
@media (max-width: 768px) {
    .forum-container {
        padding: 10px;
    }
    
    .toolbar {
        flex-direction: column;
        gap: 15px;
        
        .search-form {
            width: 100%;
            justify-content: space-between;
            
            .el-input,
            .el-select {
                flex: 1;
                margin-right: 10px;
            }
        }
    }
    
    :deep(.el-table) {
        font-size: 12px;
        
        .el-table__cell {
            padding: 4px 0;
        }
    }
}
</style>
