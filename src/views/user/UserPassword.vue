<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useEmployeeStore } from '@/stores/modules/employee'
import { 
  Lock, 
  Key, 
  View, 
  Hide,
  Check,
  Refresh,
  Warning
} from '@element-plus/icons-vue'

const employeeStore = useEmployeeStore()

// 表单数据
const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 密码显示状态
const passwordVisible = reactive({
  current: false,
  new: false,
  confirm: false
})

const loading = ref(false)
const formRef = ref()

// 密码强度
const passwordStrength = ref(0)
const strengthText = ref('')
const strengthColor = ref('')

// 表单验证规则
const validateCurrentPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入当前密码'))
  } else if (value.length < 6) {
    callback(new Error('密码长度不能少于6位'))
  } else {
    callback()
  }
}

const validateNewPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入新密码'))
  } else if (value.length < 8) {
    callback(new Error('新密码长度不能少于8位'))
  } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
    callback(new Error('密码必须包含大小写字母和数字'))
  } else if (value === passwordForm.value.currentPassword) {
    callback(new Error('新密码不能与当前密码相同'))
  } else {
    // 检查密码强度
    checkPasswordStrength(value)
    // 如果确认密码已输入，重新验证确认密码
    if (passwordForm.value.confirmPassword) {
      formRef.value.validateField('confirmPassword')
    }
    callback()
  }
}

const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请确认新密码'))
  } else if (value !== passwordForm.value.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const formRules = {
  currentPassword: [
    { validator: validateCurrentPassword, trigger: 'blur' }
  ],
  newPassword: [
    { validator: validateNewPassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 检查密码强度
const checkPasswordStrength = (password) => {
  let strength = 0
  let text = ''
  let color = ''

  if (password.length >= 8) strength += 1
  if (/[a-z]/.test(password)) strength += 1
  if (/[A-Z]/.test(password)) strength += 1
  if (/\d/.test(password)) strength += 1
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 1

  switch (strength) {
    case 0:
    case 1:
      text = '弱'
      color = '#f56c6c'
      break
    case 2:
    case 3:
      text = '中等'
      color = '#e6a23c'
      break
    case 4:
      text = '强'
      color = '#67c23a'
      break
    case 5:
      text = '很强'
      color = '#409eff'
      break
  }

  passwordStrength.value = (strength / 5) * 100
  strengthText.value = text
  strengthColor.value = color
}

// 切换密码显示状态
const togglePasswordVisible = (type) => {
  passwordVisible[type] = !passwordVisible[type]
}

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    loading.value = true
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    ElMessage.success('密码修改成功！请重新登录。')
    
    // 重置表单
    formRef.value.resetFields()
    passwordStrength.value = 0
    strengthText.value = ''
    
  } catch (error) {
    if (error !== false) {
      ElMessage.error('密码修改失败，请稍后重试')
      console.error('修改失败:', error)
    }
  } finally {
    loading.value = false
  }
}

// 重置表单
const resetForm = () => {
  formRef.value.resetFields()
  passwordStrength.value = 0
  strengthText.value = ''
  Object.keys(passwordVisible).forEach(key => {
    passwordVisible[key] = false
  })
  ElMessage.info('表单已重置')
}

// 生成随机密码
const generatePassword = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
  let password = ''
  
  // 确保包含各种字符类型
  password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]
  password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]
  password += '0123456789'[Math.floor(Math.random() * 10)]
  password += '!@#$%^&*'[Math.floor(Math.random() * 8)]
  
  // 填充剩余长度
  for (let i = 4; i < 12; i++) {
    password += chars[Math.floor(Math.random() * chars.length)]
  }
  
  // 打乱顺序
  password = password.split('').sort(() => Math.random() - 0.5).join('')
  
  passwordForm.value.newPassword = password
  checkPasswordStrength(password)
  
  // 重新验证新密码字段
  formRef.value.validateField('newPassword')
  
  ElMessage.success('已生成强密码，请记住并确认')
}

// 密码安全提示
const securityTips = [
  '密码长度至少8位字符',
  '包含大写字母、小写字母和数字',
  '建议包含特殊字符(!@#$%^&*等)',
  '不要使用个人信息作为密码',
  '定期更换密码，建议3个月一次',
  '不要在多个账户使用相同密码'
]
</script>

<template>
  <div class="password-container">
    <!-- 页面头部 -->
    <div class="password-header">
      <div class="header-content">
        <div class="header-info">
          <div class="header-icon">
            <el-icon size="60"><Lock /></el-icon>
          </div>
          <div class="header-text">
            <h2>重置密码</h2>
            <p>为了您的账户安全，请定期更换密码</p>
          </div>
        </div>
        <div class="security-level">
          <div class="level-item">
            <el-icon><Check /></el-icon>
            <span>安全验证</span>
          </div>
        </div>
      </div>
    </div>

    <el-row :gutter="20">
      <!-- 密码修改表单 -->
      <el-col :span="14">
        <el-card class="form-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Key /></el-icon>
              <span class="header-title">修改密码</span>
            </div>
          </template>

          <el-form
            ref="formRef"
            :model="passwordForm"
            :rules="formRules"
            label-width="120px"
            label-position="left"
            class="password-form"
          >
            <el-form-item label="当前密码" prop="currentPassword">
              <el-input
                v-model="passwordForm.currentPassword"
                :type="passwordVisible.current ? 'text' : 'password'"
                placeholder="请输入当前密码"
                :prefix-icon="Lock"
                show-password
                @click="togglePasswordVisible('current')"
              />
            </el-form-item>

            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="passwordForm.newPassword"
                :type="passwordVisible.new ? 'text' : 'password'"
                placeholder="请输入新密码（至少8位，包含大小写字母和数字）"
                :prefix-icon="Key"
                show-password
                @input="checkPasswordStrength"
              />
              
              <!-- 密码强度指示器 -->
              <div class="password-strength" v-if="passwordForm.newPassword">
                <div class="strength-bar">
                  <div 
                    class="strength-fill" 
                    :style="{ width: passwordStrength + '%', backgroundColor: strengthColor }"
                  ></div>
                </div>
                <span class="strength-text" :style="{ color: strengthColor }">
                  密码强度：{{ strengthText }}
                </span>
              </div>
            </el-form-item>

            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input
                v-model="passwordForm.confirmPassword"
                :type="passwordVisible.confirm ? 'text' : 'password'"
                placeholder="请再次输入新密码"
                :prefix-icon="Lock"
                show-password
              />
            </el-form-item>

            <el-form-item class="form-actions">
              <el-button 
                type="primary" 
                @click="handleSubmit"
                :loading="loading"
                size="large"
                :icon="Check"
              >
                {{ loading ? '修改中...' : '确认修改' }}
              </el-button>
              <el-button 
                @click="resetForm"
                size="large"
                :icon="Refresh"
              >
                重置表单
              </el-button>
              <el-button 
                type="success"
                @click="generatePassword"
                size="large"
                :icon="Key"
              >
                生成强密码
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 安全提示 -->
      <el-col :span="10">
        <el-card class="tips-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Warning /></el-icon>
              <span class="header-title">安全提示</span>
            </div>
          </template>

          <div class="security-tips">
            <div class="tip-item" v-for="(tip, index) in securityTips" :key="index">
              <el-icon class="tip-icon"><Check /></el-icon>
              <span class="tip-text">{{ tip }}</span>
            </div>
          </div>

          <el-divider />

          <div class="security-notice">
            <el-alert
              title="重要提醒"
              type="warning"
              :closable="false"
              show-icon
            >
              <p>修改密码后，您需要重新登录。请确保记住新密码，避免账户被锁定。</p>
            </el-alert>
          </div>
        </el-card>

        <!-- 密码历史 -->
        <el-card class="history-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Refresh /></el-icon>
              <span class="header-title">密码记录</span>
            </div>
          </template>

          <div class="password-history">
            <div class="history-item">
              <div class="history-info">
                <div class="history-date">2024-12-25 14:30</div>
                <div class="history-desc">上次密码修改</div>
              </div>
              <el-tag type="success">成功</el-tag>
            </div>
            <div class="history-item">
              <div class="history-info">
                <div class="history-date">2024-11-20 09:15</div>
                <div class="history-desc">密码重置</div>
              </div>
              <el-tag type="info">系统</el-tag>
            </div>
            <div class="history-item">
              <div class="history-info">
                <div class="history-date">2024-10-15 16:45</div>
                <div class="history-desc">首次设置密码</div>
              </div>
              <el-tag type="primary">初始</el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.password-container {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: calc(100vh - 120px);
}

.password-header {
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
  
  .header-info {
    display: flex;
    align-items: center;
    gap: 20px;
    
    .header-icon {
      width: 80px;
      height: 80px;
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .header-text {
      h2 {
        margin: 0 0 8px 0;
        font-size: 2rem;
        font-weight: 600;
      }
      
      p {
        margin: 0;
        opacity: 0.9;
        font-size: 1.1rem;
      }
    }
  }
  
  .security-level {
    .level-item {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(255,255,255,0.2);
      padding: 10px 20px;
      border-radius: 25px;
      font-size: 1rem;
    }
  }
}

.card-header {
  display: flex;
  align-items: center;
  font-size: 1.2rem;
  font-weight: 600;
  color: #303133;
  
  .header-icon {
    margin-right: 10px;
    font-size: 1.4rem;
    color: #409eff;
  }
}

.form-card {
  margin-bottom: 20px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
}

.password-form {
  .password-strength {
    margin-top: 8px;
    
    .strength-bar {
      width: 100%;
      height: 6px;
      background: #f0f0f0;
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 5px;
      
      .strength-fill {
        height: 100%;
        transition: all 0.3s ease;
        border-radius: 3px;
      }
    }
    
    .strength-text {
      font-size: 12px;
      font-weight: 500;
    }
  }
  
  .form-actions {
    margin-top: 30px;
    text-align: center;
    
    .el-button {
      margin: 0 8px;
    }
  }
}

.tips-card,
.history-card {
  margin-bottom: 20px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
}

.security-tips {
  .tip-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 15px;
    
    .tip-icon {
      color: #67c23a;
      margin-top: 2px;
      flex-shrink: 0;
    }
    
    .tip-text {
      color: #606266;
      line-height: 1.6;
    }
  }
}

.security-notice {
  margin-top: 20px;
  
  p {
    margin: 0;
    line-height: 1.6;
  }
}

.password-history {
  .history-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
    
    .history-info {
      .history-date {
        font-size: 14px;
        color: #303133;
        font-weight: 500;
      }
      
      .history-desc {
        font-size: 12px;
        color: #909399;
        margin-top: 2px;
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
  .password-header {
    .header-content {
      flex-direction: column;
      gap: 20px;
      text-align: center;
    }
  }
  
  .header-info {
    flex-direction: column;
    text-align: center;
  }
  
  .form-actions {
    .el-button {
      margin-bottom: 10px;
      width: 100%;
    }
  }
}
</style>
