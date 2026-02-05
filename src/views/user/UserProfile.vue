<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useEmployeeStore } from '@/stores/modules/employee'
import { 
  User, 
  Phone, 
  Message, 
  Location, 
  Calendar,
  Edit,
  Check,
  Refresh,
  Document,
  Star
} from '@element-plus/icons-vue'

const employeeStore = useEmployeeStore()

// 表单数据
const profileForm = ref({
  username: '',
  email: '',
  phone: '',
  department: '',
  position: '',
  address: '',
  birthday: '',
  gender: '',
  description: ''
})

// 编辑模式
const isEditing = ref(false)
const loading = ref(false)

// 表单验证规则
const formRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
}

const formRef = ref()

// 性别选项
const genderOptions = [
  { label: '男', value: '男' },
  { label: '女', value: '女' }
]

// 部门选项
const departmentOptions = [
  { label: '律师部', value: '律师部' },
  { label: '行政部', value: '行政部' },
  { label: '财务部', value: '财务部' },
  { label: '人事部', value: '人事部' },
  { label: '市场部', value: '市场部' }
]

// 职位选项
const positionOptions = [
  { label: '高级律师', value: '高级律师' },
  { label: '律师', value: '律师' },
  { label: '实习律师', value: '实习律师' },
  { label: '法务专员', value: '法务专员' },
  { label: '行政专员', value: '行政专员' },
  { label: '财务专员', value: '财务专员' }
]

// 初始化数据
onMounted(() => {
  loadUserProfile()
})

// 加载用户资料
const loadUserProfile = () => {
  // 模拟从store或API获取用户数据
  const userData = employeeStore.employee || {}
  profileForm.value = {
    username: userData.username || '张三',
    email: userData.email || 'zhangsan@example.com',
    phone: userData.phone || '13800138000',
    department: userData.department || '律师部',
    position: userData.position || '高级律师',
    address: userData.address || '北京市朝阳区建国路88号',
    birthday: userData.birthday || '1990-01-01',
    gender: userData.gender || '男',
    description: userData.description || '专业从事民商事诉讼，具有丰富的法律实务经验。'
  }
}

// 开启编辑模式
const startEdit = () => {
  isEditing.value = true
}

// 取消编辑
const cancelEdit = () => {
  isEditing.value = false
  loadUserProfile() // 重新加载数据
}

// 保存资料
const saveProfile = async () => {
  try {
    await formRef.value.validate()
    loading.value = true
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 更新store中的用户信息
    employeeStore.setEmployee({
      ...employeeStore.employee,
      ...profileForm.value
    })
    
    ElMessage.success('个人资料更新成功')
    isEditing.value = false
    
  } catch (error) {
    if (error !== false) {
      ElMessage.error('更新失败，请稍后重试')
      console.error('保存失败:', error)
    }
  } finally {
    loading.value = false
  }
}

// 重置表单
const resetForm = () => {
  loadUserProfile()
  ElMessage.info('已重置为原始数据')
}
</script>

<template>
  <div class="profile-container">
    <!-- 页面头部 -->
    <div class="profile-header">
      <div class="header-content">
        <div class="avatar-section">
          <el-avatar :size="120" src="/src/assets/login2.png" />
          <div class="user-info">
            <h2>{{ profileForm.username }}</h2>
            <p class="user-title">{{ profileForm.position }} · {{ profileForm.department }}</p>
          </div>
        </div>
        <div class="action-buttons">
          <el-button 
            v-if="!isEditing" 
            type="primary" 
            @click="startEdit"
            :icon="Edit"
            size="large"
          >
            编辑资料
          </el-button>
          <template v-else>
            <el-button 
              type="success" 
              @click="saveProfile"
              :loading="loading"
              :icon="Check"
              size="large"
            >
              保存
            </el-button>
            <el-button 
              @click="cancelEdit"
              size="large"
            >
              取消
            </el-button>
          </template>
        </div>
      </div>
    </div>

    <!-- 个人信息卡片 -->
    <el-card class="profile-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><User /></el-icon>
          <span class="header-title">个人信息</span>
          <div class="header-actions">
            <el-button 
              v-if="isEditing"
              type="info" 
              size="small"
              @click="resetForm"
              :icon="Refresh"
              text
            >
              重置
            </el-button>
          </div>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="profileForm"
        :rules="formRules"
        label-width="120px"
        label-position="left"
        class="profile-form"
        :disabled="!isEditing"
      >
        <el-row :gutter="30">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input 
                v-model="profileForm.username" 
                placeholder="请输入用户名"
                :prefix-icon="User"
                :class="{ 'readonly-input': !isEditing }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱地址" prop="email">
              <el-input 
                v-model="profileForm.email" 
                placeholder="请输入邮箱地址"
                :prefix-icon="Message"
                :class="{ 'readonly-input': !isEditing }"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="30">
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input 
                v-model="profileForm.phone" 
                placeholder="请输入联系电话"
                :prefix-icon="Phone"
                :class="{ 'readonly-input': !isEditing }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别">
              <el-select 
                v-model="profileForm.gender" 
                placeholder="请选择性别"
                style="width: 100%"
                :class="{ 'readonly-input': !isEditing }"
              >
                <el-option
                  v-for="option in genderOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="30">
          <el-col :span="12">
            <el-form-item label="所属部门">
              <el-select 
                v-model="profileForm.department" 
                placeholder="请选择部门"
                style="width: 100%"
                :class="{ 'readonly-input': !isEditing }"
              >
                <el-option
                  v-for="option in departmentOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职位">
              <el-select 
                v-model="profileForm.position" 
                placeholder="请选择职位"
                style="width: 100%"
                :class="{ 'readonly-input': !isEditing }"
              >
                <el-option
                  v-for="option in positionOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="30">
          <el-col :span="12">
            <el-form-item label="出生日期">
              <el-date-picker
                v-model="profileForm.birthday"
                type="date"
                placeholder="请选择出生日期"
                style="width: 100%"
                :prefix-icon="Calendar"
                :class="{ 'readonly-input': !isEditing }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系地址">
              <el-input 
                v-model="profileForm.address" 
                placeholder="请输入联系地址"
                :prefix-icon="Location"
                :class="{ 'readonly-input': !isEditing }"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="个人简介">
          <el-input
            v-model="profileForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入个人简介"
            show-word-limit
            maxlength="200"
            :class="{ 'readonly-input': !isEditing }"
          />
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计信息卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon cases">
              <el-icon size="30"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">156</div>
              <div class="stat-label">处理案件</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon clients">
              <el-icon size="30"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">89</div>
              <div class="stat-label">服务客户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon experience">
              <el-icon size="30"><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">5</div>
              <div class="stat-label">执业年限</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon rating">
              <el-icon size="30"><Star /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">4.9</div>
              <div class="stat-label">客户评分</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.profile-container {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: calc(100vh - 120px);
}

.profile-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  color: white;
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .avatar-section {
    display: flex;
    align-items: center;
    gap: 20px;
    
    .user-info {
      h2 {
        margin: 0 0 8px 0;
        font-size: 2rem;
        font-weight: 600;
      }
      
      .user-title {
        margin: 0;
        opacity: 0.9;
        font-size: 1.1rem;
      }
    }
  }
}

.profile-card {
  margin-bottom: 20px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 1.2rem;
  font-weight: 600;
  color: #303133;
  
  .header-icon {
    margin-right: 10px;
    font-size: 1.4rem;
    color: #409eff;
  }
  
  .header-actions {
    margin-left: auto;
  }
}

.profile-form {
  .readonly-input {
    :deep(.el-input__wrapper) {
      background-color: #f8f9fa;
      border-color: #e9ecef;
      
      .el-input__inner {
        color: #6c757d;
      }
    }
    
    :deep(.el-select .el-input__wrapper) {
      background-color: #f8f9fa;
      border-color: #e9ecef;
    }
    
    :deep(.el-textarea__inner) {
      background-color: #f8f9fa;
      border-color: #e9ecef;
      color: #6c757d;
    }
  }
}

.stats-row {
  margin-top: 20px;
}

.stat-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  transition: transform 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
  }
  
  .stat-content {
    display: flex;
    align-items: center;
    gap: 15px;
    
    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      
      &.cases {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
      
      &.clients {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }
      
      &.experience {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }
      
      &.rating {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }
    }
    
    .stat-info {
      .stat-number {
        font-size: 2rem;
        font-weight: 700;
        color: #303133;
        line-height: 1;
      }
      
      .stat-label {
        color: #909399;
        font-size: 0.9rem;
        margin-top: 4px;
      }
    }
  }
}

// Element Plus 组件样式覆盖
:deep(.el-card__header) {
  background: #f8f9fa;
  border-bottom: 1px solid #e4e7ed;
  border-radius: 16px 16px 0 0;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  color: #303133;
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 2px 12px rgba(0,0,0,0.15);
  }
}

:deep(.el-textarea__inner) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  
  &:hover {
    box-shadow: 0 2px 12px rgba(0,0,0,0.15);
  }
}

:deep(.el-select .el-input__wrapper) {
  border-radius: 8px;
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, #409eff 0%, #667eea 100%);
  border: none;
  border-radius: 8px;
  
  &:hover {
    background: linear-gradient(135deg, #337ecc 0%, #5a6fd8 100%);
  }
}

:deep(.el-button--success) {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
  border: none;
  border-radius: 8px;
  
  &:hover {
    background: linear-gradient(135deg, #529b2e 0%, #73b545 100%);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .profile-header {
    .header-content {
      flex-direction: column;
      gap: 20px;
      text-align: center;
    }
  }
  
  .avatar-section {
    flex-direction: column;
    text-align: center;
  }
  
  .stats-row {
    .el-col {
      margin-bottom: 15px;
    }
  }
}
</style>
