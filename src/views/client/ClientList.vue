<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import { Edit, Delete, Plus, Search } from '@element-plus/icons-vue'
import { getAllClients, updateClient, deleteClient, addClient } from '@/api/client'
import { ElMessage, ElMessageBox } from 'element-plus'

const search = ref('')
const resData = ref([])
const filterTableData = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加客户')
const isEdit = ref(false)
const currentClientId = ref(null)

const pageData = ref({
    page: 1,
    size: 10,
})

// 客户表单数据（根据数据库表结构调整）
const clientForm = ref({
    name: '',
    username: '', // 新增用户名字段
    password: '', // 新增密码字段
    sex: 1, // 新增性别字段，1代表男
    phone: '',
    biography: '', // 使用biography替代description
    createTime: '' // 新增创建时间字段
})

// 表单验证规则（根据数据库表结构调整）
const formRules = {
    name: [
        { required: true, message: '请输入客户姓名', trigger: 'blur' },
        { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: 'blur' }
    ],
    username: [
        { required: true, message: '请输入客户账号', trigger: 'blur' },
        { min: 3, max: 20, message: '账号长度在 3 到 20 个字符', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, message: '密码长度至少 6 个字符', trigger: 'blur' }
    ],
    phone: [
        { required: true, message: '请输入手机号码', trigger: 'blur' },
        { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
    ]
}
const formRef = ref()

// 获取客户列表
const fetchClients = async () => {
    try {
        loading.value = true
        console.log('开始获取客户列表，分页参数:', pageData.value)
        
        const res = await getAllClients(pageData.value)
        console.log('API响应数据:', res)
        
        // 根据后端API响应结构处理数据
        if (res.data && (res.data.code === 1 || res.data.code === 200)) {
            const responseData = res.data.data
            resData.value = responseData // 保存完整的响应数据，包含分页信息
            
            // 标准分页结构（后端返回PageResult）
            if (responseData.records && Array.isArray(responseData.records)) {
                console.log(`获取到 ${responseData.records.length} 条客户记录，总记录数: ${responseData.total || 0}`)
                filterTableData.value = responseData.records.map(item => {
                    // 调试：查看原始性别数据
                    console.log('原始性别数据:', item.sex, '类型:', typeof item.sex)
                    const sexValue = parseInt(item.sex)
                    console.log('转换后性别数据:', sexValue)
                    return {
                        id: item.id,
                        name: item.name,
                        username: item.username || '', // 账号字段
                        phone: item.phone,
                        sex: isNaN(sexValue) ? 1 : sexValue, // 性别字段，确保转换为数字类型
                        biography: item.biography || '', // 个人简介
                        createTime: item.create_time || item.createTime
                    }
                })
                
                // 更新分页信息
                if (responseData.total !== undefined) {
                    resData.value.total = responseData.total
                }
            } else {
                // 其他数据结构
                console.warn('未知的数据结构:', responseData)
                filterTableData.value = []
                resData.value = { total: 0 }
            }
            
            // 格式化时间
            filterTableData.value.forEach(item => {
                if (item.createTime) {
                    if (Array.isArray(item.createTime)) {
                        const tmpTime = item.createTime
                        item.createTime = `${tmpTime[0]}-${String(tmpTime[1]).padStart(2, '0')}-${String(tmpTime[2]).padStart(2, '0')}`
                    } else if (typeof item.createTime === 'string') {
                        // 如果是字符串格式的时间，直接使用
                        item.createTime = item.createTime.split('T')[0] // 去掉时间部分
                    }
                }
            })
        } else {
            console.warn('API响应状态码异常:', res.data?.code)
            filterTableData.value = []
            resData.value = { total: 0 }
        }
    } catch (error) {
        console.error('获取客户列表失败，详细错误:', error)
        console.error('错误响应:', error.response)
        ElMessage.error(`获取客户列表失败: ${error.message || '未知错误'}`)
        filterTableData.value = []
        resData.value = { total: 0 }
    } finally {
        loading.value = false
    }
}

// 监听分页数据变化，获取客户列表
watch(pageData, async () => {
    await fetchClients()
}, {
    immediate: true,
    deep: true
})

// 搜索过滤
const filteredData = computed(() => {
    if (!search.value) {
        return filterTableData.value
    }
    return filterTableData.value.filter(item => 
        item.name?.toLowerCase().includes(search.value.toLowerCase()) ||
        item.phone?.includes(search.value) ||
        item.username?.toLowerCase().includes(search.value.toLowerCase()) // 添加用户名字段搜索
    )
})

// 打开添加客户对话框
const handleAdd = () => {
    dialogTitle.value = '添加客户'
    isEdit.value = false
    currentClientId.value = null
    resetForm()
    dialogVisible.value = true
}

// 编辑客户
const handleEdit = (index, row) => {
    dialogTitle.value = '编辑客户'
    isEdit.value = true
    currentClientId.value = row.id
    
    // 填充表单数据（根据数据库表结构调整）
    clientForm.value = {
        name: row.name || '',
        username: row.username || '',
        password: row.password || '',
        sex: parseInt(row.sex) || 1,
        phone: row.phone || '',
        biography: row.biography || row.description || '',
        createTime: row.createTime || ''
    }
    
    dialogVisible.value = true
}

// 删除客户
const handleDelete = async (index, row) => {
    try {
        await ElMessageBox.confirm(
            `确定要删除客户 "${row.name}" 吗？`,
            '删除确认',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
            }
        )
        
        await deleteClient(row.id)
        ElMessage.success('删除成功')
        await fetchClients() // 重新获取列表
    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error('删除失败')
            console.error('删除客户失败:', error)
        }
    }
}

// 提交表单
const handleSubmit = async () => {
    try {
        await formRef.value.validate()
        
        if (isEdit.value) {
            // 编辑客户
            // 确保clientForm包含id字段
            const updateData = {
                ...clientForm.value,
                id: currentClientId.value
            }
            await updateClient(updateData)
            ElMessage.success('更新成功')
        } else {
            // 添加客户
            await addClient(clientForm.value)
            ElMessage.success('添加成功')
        }
        
        dialogVisible.value = false
        await fetchClients() // 重新获取列表
    } catch (error) {
        if (error !== false) { // 表单验证失败时会返回false
            ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
            console.error('提交失败:', error)
        }
    }
}

// 重置表单
const resetForm = () => {
    clientForm.value = {
        name: '',
        username: '',
        password: '',
        sex: 1,
        phone: '',
        biography: '',
        createTime: ''
    }
    if (formRef.value) {
        formRef.value.resetFields()
    }
}

// 取消操作
const handleCancel = () => {
    dialogVisible.value = false
    resetForm()
}

// 分页大小改变
const handleSizeChange = (val) => {
    pageData.value.size = val
    pageData.value.page = 1
}

// 当前页改变
const handleCurrentChange = (val) => {
    pageData.value.page = val
}

// 获取状态标签类型
const getStatusType = (status) => {
    switch (status) {
        case 1: return 'success'
        case 0: return 'danger'
        default: return 'info'
    }
}

// 获取状态文本
const getStatusText = (status) => {
    switch (status) {
        case 1: return '活跃'
        case 0: return '停用'
        default: return '未知'
    }
}
</script>

<template>
    <div class="client-container">
        <el-card class="card">
            <!-- 操作栏 -->
            <div class="toolbar">
                <el-button type="primary" @click="handleAdd" :icon="Plus">
                    添加客户
                </el-button>
                <div class="search-box">
                    <el-input
                        v-model="search"
                        placeholder="搜索客户姓名、电话或公司"
                        :prefix-icon="Search"
                        clearable
                        style="width: 300px"
                    />
                </div>
            </div>

            <!-- 客户列表表格 -->
            <el-table 
                :data="filteredData" 
                style="width: 100%" 
                class="custom-table" 
                stripe
                v-loading="loading"
                empty-text="暂无客户数据"
            >
                <el-table-column label="客户姓名" prop="name" min-width="120" />
                <el-table-column label="账号" prop="username" min-width="120" />
                <el-table-column label="联系电话" prop="phone" min-width="130" />
                <el-table-column label="性别" prop="sex" width="80" align="center">
                    <template #default="scope">
                        <span>{{ parseInt(scope.row.sex) === 1 ? '男' : '女' }}</span>
                    </template>
                </el-table-column>

                <el-table-column label="个人简介" prop="biography" min-width="200" show-overflow-tooltip />
                <el-table-column label="创建时间" prop="createTime" width="120" />
                <el-table-column label="操作" width="120" align="center" fixed="right">
                    <template #default="scope">
                        <el-button 
                            type="primary" 
                            size="small"
                            @click="handleEdit(scope.$index, scope.row)"
                            :icon="Edit"
                            circle
                        />
                        <el-button 
                            type="danger" 
                            size="small"
                            @click="handleDelete(scope.$index, scope.row)"
                            :icon="Delete"
                            circle
                        />
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-container">
                <el-pagination
                    v-model:current-page="pageData.page"
                    v-model:page-size="pageData.size"
                    :page-sizes="[5, 10, 20, 50]"
                    :total="resData.total || 0"
                    layout="total, sizes, prev, pager, next, jumper"
                    @size-change="handleSizeChange"
                    @current-change="handleCurrentChange"
                />
            </div>
        </el-card>

        <!-- 添加/编辑客户对话框 -->
        <el-dialog
            v-model="dialogVisible"
            :title="dialogTitle"
            width="600px"
            :close-on-click-modal="false"
        >
            <el-form
                ref="formRef"
                :model="clientForm"
                :rules="formRules"
                label-width="80px"
                label-position="left"
            >
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="客户姓名" prop="name">
                            <el-input v-model="clientForm.name" placeholder="请输入客户姓名" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="账号" prop="username">
                            <el-input v-model="clientForm.username" placeholder="请输入客户账号" />
                        </el-form-item>
                    </el-col>
                </el-row>
                
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="密码" prop="password">
                            <el-input v-model="clientForm.password" type="password" placeholder="请输入密码" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="性别" prop="sex">
                            <el-select v-model="clientForm.sex" placeholder="请选择性别">
                                <el-option label="男" :value="1" />
                                <el-option label="女" :value="0" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
            
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="联系电话" prop="phone">
                            <el-input v-model="clientForm.phone" placeholder="请输入联系电话" />
                        </el-form-item>
                    </el-col>
                </el-row>
            
                
            
                <el-form-item label="个人简介" prop="biography">
                    <el-input 
                        v-model="clientForm.biography" 
                        type="textarea" 
                        :rows="3" 
                        placeholder="请输入个人简介" 
                        maxlength="5000"
                        show-word-limit
                    />
                </el-form-item>
            </el-form>
            
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="handleCancel">取消</el-button>
                    <el-button type="primary" @click="handleSubmit">
                        {{ isEdit ? '更新' : '添加' }}
                    </el-button>
                </span>
            </template>
        </el-dialog>
    </div>
</template>

<style lang="scss" scoped>
.client-container {
    padding: 20px;
}

.card {
    .toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        
        .search-box {
            display: flex;
            align-items: center;
        }
    }
}

.pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 20px;
}

/* 表格样式优化 */
:deep(.el-table__row) {
    height: 50px;
    
    .el-table__cell {
        padding: 8px 0;
    }
}

:deep(.el-table) {
    table-layout: fixed;
}

/* 对话框样式 */
:deep(.el-dialog__body) {
    padding: 20px;
}

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}
</style>