<script setup>
import { computed, ref, onMounted, onBeforeUpdate, onUpdated, watch } from 'vue'
import { Edit, Delete } from '@element-plus/icons-vue'
import { getAllLawyer, updateLawyer,deleteLawyer } from '@/api/lawyer'
import { ElMessage, ElMessageBox } from 'element-plus'

const search = ref('')
const resData = ref([])
const filterTableData = ref()
const dialogVisible = ref(false)
const dialogTitle = ref('编辑律师')
const currentLawyerId = ref(null)

const pageData = ref({
    page: "1",
    size: "50", // 修改为每页最多显示50个
})

// 律师表单数据
const lawyerForm = ref({
    name: '',
    phone: '',
    email: '',
    address: '',
    specialization: '',
    experience: '',
    education: '',
    description: '',
    status: 1
})

// 表单验证规则
const formRules = {
    name: [
        { required: true, message: '请输入律师姓名', trigger: 'blur' },
        { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: 'blur' }
    ],
    phone: [
        { required: true, message: '请输入手机号码', trigger: 'blur' },
        { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
    ],
    email: [
        { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
    ]
}

const formRef = ref()

watch(pageData, async() => {
    //接收数据
    const res = await getAllLawyer(pageData.value);
    //接收为Promise对象
    resData.value = res.data.data
    //格式化时间
    const tableData = res.data.data

    tableData.records.forEach(element => {
        //暂时存储时间对象
        const tmpTime = element.createTime
        //格式化
        let localTime = `${tmpTime[0]}-${tmpTime[1]}-${tmpTime[2]}`
        element.createTime = localTime
    });

    filterTableData.value = tableData.records
}, {
    immediate: true,
    deep: true
})

const handleEdit = (index, row) => {
    dialogTitle.value = '编辑律师'
    currentLawyerId.value = row.id
    
    // 填充表单数据
    lawyerForm.value = {
        name: row.name || '',
        phone: row.phone || '',
        email: row.email || '',
        address: row.address || '',
        specialization: row.specialization || '',
        experience: row.experience || '',
        education: row.education || '',
        description: row.description || '',
        status: row.status || 1
    }
    
    dialogVisible.value = true
}
/**
 * 删除律师函数
 * @param index 
 * @param row 
 */
const handleDelete = async (index, row) => {
    try {
        // 显示确认对话框
        await ElMessageBox.confirm(
            `确定要删除律师 "${row.name}" 吗？`,
            '警告',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }
        )
        
        // 调用删除API
        await deleteLawyer(row.id)
        
        // 显示成功消息
        ElMessage.success('删除成功')
        
        // 重新获取列表数据
        const res = await getAllLawyer(pageData.value)
        resData.value = res.data.data
        const tableData = res.data.data
        tableData.records.forEach(element => {
            const tmpTime = element.createTime
            let localTime = `${tmpTime[0]}-${tmpTime[1]}-${tmpTime[2]}`
            element.createTime = localTime
        })
        filterTableData.value = tableData.records
        
    } catch (error) {
        // 用户取消删除或发生错误
        if (error !== 'cancel') {
            ElMessage.error('删除失败')
            console.error('删除失败:', error)
        }
    }
}

// 提交表单
const handleSubmit = async () => {
    try {
        await formRef.value.validate()
        
        // 编辑律师
        await updateLawyer(currentLawyerId.value, lawyerForm.value)
        ElMessage.success('更新成功')
        
        dialogVisible.value = false
        
        // 重新获取列表
        const res = await getAllLawyer(pageData.value);
        resData.value = res.data.data
        const tableData = res.data.data
        tableData.records.forEach(element => {
            const tmpTime = element.createTime
            let localTime = `${tmpTime[0]}-${tmpTime[1]}-${tmpTime[2]}`
            element.createTime = localTime
        });
        filterTableData.value = tableData.records
        
    } catch (error) {
        if (error !== false) { // 表单验证失败时会返回false
            ElMessage.error('更新失败')
            console.error('提交失败:', error)
        }
    }
}

// 取消操作
const handleCancel = () => {
    dialogVisible.value = false
}

</script>

<template>
    <el-card class="card">
        <el-table :data="filterTableData" style="width: 100%;" class="custom-table" stripe>
            <el-table-column label="头像" prop="avatar" align="center">
                <el-image style="width: 60px; height: 60px" src="/src/assets/login2.png" />
            </el-table-column>
            <el-table-column label="入驻时间" prop="createTime" />
            <el-table-column label="律师姓名" prop="name" />
            <el-table-column label="电话" prop="phone" />
            <el-table-column label="地区" width="180">
                <template #default="scope">
                    <el-popover effect="light" trigger="hover" placement="top" width="auto">
                        <template #default>
                            <div>name: {{ scope.row.name }}</div>
                            <div>address: {{ scope.row.address }}</div>
                        </template>
                        <template #reference prop="address">
                            <el-tag>{{ scope.row.address }}</el-tag>
                        </template>
                    </el-popover>
                </template>
            </el-table-column>
            <el-table-column align="right">
                <template #header>
                    <el-input v-model="search" size="small" placeholder="请输入关键字" />
                </template>
                <template #default="scope">
                    <el-button type="success" @click="handleEdit(scope.$index, scope.row)" circle>
                        <el-icon>
                            <Edit />
                        </el-icon>
                    </el-button>
                    <el-button type="danger" @click="handleDelete(scope.$index, scope.row)" circle>
                        <el-icon>
                            <Delete />
                        </el-icon>
                    </el-button>
                </template>
            </el-table-column>
        </el-table>
        <br>
        <el-pagination 
            v-model:current-page="pageData.page" 
            v-model:page-size="pageData.size"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="50"
            size="small" 
            background 
            layout="sizes, prev, pager, next, jumper, total"
            :total="resData.total" 
            class="mt-4" 
        />
    </el-card>

    <!-- 编辑律师对话框 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="600px"
        :close-on-click-modal="false"
    >
        <el-form
            ref="formRef"
            :model="lawyerForm"
            :rules="formRules"
            label-width="100px"
            label-position="left"
        >
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="律师姓名" prop="name">
                        <el-input v-model="lawyerForm.name" placeholder="请输入律师姓名" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="联系电话" prop="phone">
                        <el-input v-model="lawyerForm.phone" placeholder="请输入联系电话" />
                    </el-form-item>
                </el-col>
            </el-row>
            
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="邮箱" prop="email">
                        <el-input v-model="lawyerForm.email" placeholder="请输入邮箱地址" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="专业领域" prop="specialization">
                        <el-input v-model="lawyerForm.specialization" placeholder="请输入专业领域" />
                    </el-form-item>
                </el-col>
            </el-row>

            <el-form-item label="执业地址" prop="address">
                <el-input v-model="lawyerForm.address" placeholder="请输入执业地址" />
            </el-form-item>

            <el-form-item label="工作经验" prop="experience">
                <el-input v-model="lawyerForm.experience" placeholder="请输入工作经验" />
            </el-form-item>

            <el-form-item label="教育背景" prop="education">
                <el-input v-model="lawyerForm.education" placeholder="请输入教育背景" />
            </el-form-item>

            <el-form-item label="个人简介" prop="description">
                <el-input
                    v-model="lawyerForm.description"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入个人简介"
                />
            </el-form-item>
        </el-form>

        <template #footer>
            <span class="dialog-footer">
                <el-button @click="handleCancel">取消</el-button>
                <el-button type="primary" @click="handleSubmit">
                    更新
                </el-button>
            </span>
        </template>
    </el-dialog>

</template>

<style lang="scss" scoped>
.mt-4 {
    padding-left: 70%; /* 调整左边距以适应新的分页布局 */
}

/* 修正后的表格行高样式 */
:deep(.el-table__row) {
    height: 40px !important;  /* 添加!important 强制覆盖 */
    
    /* 调整单元格内边距 */
    .el-table__cell {
        padding: 4px 0;
    }
}

/* 添加表格布局设置 */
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