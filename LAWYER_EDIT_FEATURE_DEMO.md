# 律师编辑功能实现文档

## 功能概述

为律师管理模块添加了完整的CRUD（创建、读取、更新、删除）功能，包括：

- ✅ 律师信息编辑
- ✅ 律师信息添加
- ✅ 律师信息删除
- ✅ 律师信息搜索
- ✅ 分页显示
- ✅ 表单验证
- ✅ 状态管理

## 新增功能特性

### 1. 编辑功能
- 点击编辑按钮打开编辑对话框
- 自动填充当前律师信息
- 支持修改所有字段
- 实时表单验证

### 2. 添加功能
- 添加律师按钮
- 完整的表单验证
- 必填字段检查

### 3. 删除功能
- 删除确认对话框
- 安全删除机制

### 4. 搜索功能
- 支持按姓名、电话、专业领域搜索
- 实时搜索过滤

### 5. 改进的界面
- 现代化的UI设计
- 响应式布局
- 更好的用户体验

## 文件修改说明

### 1. API接口文件 (`src/api/lawyer.js`)

**新增接口：**
```javascript
// 根据ID获取律师详情
export const getLawyerById = (id) => {
    return request.get(`/employee/lawyer/${id}`)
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
```

### 2. 律师列表组件 (`src/views/lawer/LawerList.vue`)

**主要改进：**

#### 新增状态管理
```javascript
const dialogVisible = ref(false)
const dialogTitle = ref('添加律师')
const isEdit = ref(false)
const currentLawyerId = ref(null)
const loading = ref(false)
```

#### 表单数据结构
```javascript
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
```

#### 表单验证规则
```javascript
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
    ],
    specialization: [
        { required: true, message: '请输入专业领域', trigger: 'blur' }
    ]
}
```

#### 核心功能函数

**编辑功能：**
```javascript
const handleEdit = (index, row) => {
    dialogTitle.value = '编辑律师'
    isEdit.value = true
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
```

**删除功能：**
```javascript
const handleDelete = async (index, row) => {
    try {
        await ElMessageBox.confirm(
            `确定要删除律师 "${row.name}" 吗？`,
            '删除确认',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
            }
        )
        
        await deleteLawyer(row.id)
        ElMessage.success('删除成功')
        await fetchLawyers() // 重新获取列表
    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error('删除失败')
            console.error('删除律师失败:', error)
        }
    }
}
```

**提交功能：**
```javascript
const handleSubmit = async () => {
    try {
        await formRef.value.validate()
        
        if (isEdit.value) {
            // 编辑律师
            await updateLawyer(currentLawyerId.value, lawyerForm.value)
            ElMessage.success('更新成功')
        } else {
            // 添加律师
            await addLawyer(lawyerForm.value)
            ElMessage.success('添加成功')
        }
        
        dialogVisible.value = false
        await fetchLawyers() // 重新获取列表
    } catch (error) {
        if (error !== false) {
            ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
            console.error('提交失败:', error)
        }
    }
}
```

## 界面改进

### 1. 操作栏
- 添加律师按钮
- 搜索框（支持实时搜索）

### 2. 表格优化
- 新增专业领域列
- 新增工作经验列
- 新增状态列（在职/离职）
- 改进的操作按钮

### 3. 编辑对话框
- 响应式布局
- 完整的表单字段
- 实时验证
- 美观的UI设计

### 4. 分页组件
- 支持页面大小选择
- 跳转功能
- 总数显示

## 样式改进

### 1. 现代化设计
```scss
.lawyer-container {
    padding: 20px;
}

.toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}
```

### 2. 响应式设计
```scss
@media (max-width: 768px) {
    .lawyer-container {
        padding: 10px;
    }
    
    .toolbar {
        flex-direction: column;
        gap: 10px;
    }
}
```

### 3. 表格优化
```scss
:deep(.el-table__row) {
    height: 50px;
    
    .el-table__cell {
        padding: 8px 0;
    }
}
```

## 使用说明

### 1. 编辑律师信息
1. 在律师列表中找到要编辑的律师
2. 点击蓝色的编辑按钮（铅笔图标）
3. 在弹出的对话框中修改信息
4. 点击"更新"按钮保存

### 2. 添加新律师
1. 点击页面左上角的"添加律师"按钮
2. 填写律师信息表单
3. 点击"添加"按钮保存

### 3. 删除律师
1. 点击红色的删除按钮（垃圾桶图标）
2. 在确认对话框中点击"确定"

### 4. 搜索律师
1. 在右上角的搜索框中输入关键词
2. 支持按姓名、电话、专业领域搜索
3. 实时显示搜索结果

## 技术特点

1. **Vue 3 Composition API** - 使用最新的Vue 3语法
2. **Element Plus** - 现代化的UI组件库
3. **响应式设计** - 适配不同屏幕尺寸
4. **表单验证** - 完整的前端验证机制
5. **错误处理** - 完善的错误处理和用户提示
6. **代码复用** - 参考客户端模块的最佳实践

## 后续扩展建议

1. **文件上传** - 添加律师头像上传功能
2. **批量操作** - 支持批量删除、导出等
3. **高级搜索** - 添加更多搜索条件
4. **数据导入** - 支持Excel导入律师数据
5. **权限控制** - 根据用户角色控制操作权限

## 总结

律师编辑功能已经完全实现，提供了完整的CRUD操作，界面美观，用户体验良好。代码结构清晰，易于维护和扩展。
