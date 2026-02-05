<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import { Edit, Delete, Plus, Search, User, Location, Document, Clock, Check, CircleCheck, CircleClose, Download } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getRecruitList, updateRecruit, deleteRecruit } from '@/api/lawyer'

const search = ref('')
const recruitmentData = ref([])
const filterTableData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('处理应聘')
const currentRecruitmentId = ref(null)
const loading = ref(false)
const tableLoading = ref(false)

// 统计数据
const stats = computed(() => {
  const total = recruitmentData.value.length
  const pending = recruitmentData.value.filter(item => item.is_agree === null).length
  const accepted = recruitmentData.value.filter(item => item.is_agree === 1).length
  const rejected = recruitmentData.value.filter(item => item.is_agree === 0).length
  
  return { total, pending, accepted, rejected }
})

// 应聘表单数据
const recruitmentForm = ref({
  lawer_name: '',
  origin_area: '',
  resume: '',
  is_agree: null,
  response: ''
})

// 表单验证规则
const formRules = {
  lawer_name: [
    { required: true, message: '请输入律师姓名', trigger: 'blur' }
  ],
  origin_area: [
    { required: true, message: '请输入来源地', trigger: 'blur' }
  ],
  is_agree: [
    { required: true, message: '请选择是否录用', trigger: 'change' }
  ]
}

const formRef = ref()

// 初始化数据
onMounted(() => {
  loadRecruitmentData()
})

// 加载应聘数据
const loadRecruitmentData = async () => {
  try {
    tableLoading.value = true
    const response = await getRecruitList()
    
    // 转换后端数据格式，处理is_agree字段（后端2表示待处理，前端用null）
    recruitmentData.value = response.data.data.map(item => ({
      id: item.id,
      lawer_name: item.lawerName,
      origin_area: item.originArea,
      resume: item.resume,
      is_agree: item.isAgree === 2 ? null : item.isAgree,
      response: item.response,
      create_time: item.createTime
    }))
    console.log("前端接受的数据",response.data.data)
    filterTableData.value = [...recruitmentData.value]
  } catch (error) {
    ElMessage.error('加载失败，请重试')
    console.error('加载应聘数据失败:', error)
  } finally {
    tableLoading.value = false
  }
}

// 搜索过滤
watch(search, (newVal) => {
  if (!newVal) {
    filterTableData.value = recruitmentData.value
  } else {
    filterTableData.value = recruitmentData.value.filter(item =>
      item.lawer_name.includes(newVal) ||
      item.origin_area.includes(newVal) ||
      (item.response && item.response.includes(newVal))
    )
  }
})

// 处理应聘
const handleProcess = (index, row) => {
  dialogTitle.value = '处理应聘'
  currentRecruitmentId.value = row.id
  
  recruitmentForm.value = {
    lawer_name: row.lawer_name || '',
    origin_area: row.origin_area || '',
    resume: row.resume || '',
    is_agree: row.is_agree,
    response: row.response || ''
  }
  
  dialogVisible.value = true
}

// 删除应聘记录
const handleDelete = async (index, row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除"${row.lawer_name}"的应聘记录吗？`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    loading.value = true
    await deleteRecruit(row.id)
    
    const deleteIndex = recruitmentData.value.findIndex(item => item.id === row.id)
    if (deleteIndex > -1) {
      recruitmentData.value.splice(deleteIndex, 1)
      filterTableData.value = [...recruitmentData.value]
    }
    
    ElMessage.success('删除成功')
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('删除失败:', error)
    }
  } finally {
    loading.value = false
  }
}

// 下载简历
const handleDownloadResume = (resumeUrl) => {
  if (resumeUrl) {
    window.open(resumeUrl, '_blank')
    ElMessage.success('开始下载简历')
  } else {
    ElMessage.warning('简历链接不存在')
  }
}

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    
    if (currentRecruitmentId.value) {
      loading.value = true
      
      // 转换前端数据格式，处理is_agree字段（前端null表示待处理，后端用2）
      const submitData = {
        id: currentRecruitmentId.value,
        lawerName: recruitmentForm.value.lawer_name,
        originArea: recruitmentForm.value.origin_area,
        resume: recruitmentForm.value.resume,
        isAgree: recruitmentForm.value.is_agree === null ? 2 : recruitmentForm.value.is_agree,
        response: recruitmentForm.value.response
      }
      
      await updateRecruit(submitData)
      
      // 更新本地数据
      const index = recruitmentData.value.findIndex(item => item.id === currentRecruitmentId.value)
      if (index > -1) {
        recruitmentData.value[index] = {
          ...recruitmentData.value[index],
          ...recruitmentForm.value,
          id: currentRecruitmentId.value
        }
      }
      
      ElMessage.success('处理成功')
    }
    
    dialogVisible.value = false
    filterTableData.value = [...recruitmentData.value]
    
  } catch (error) {
    if (error !== false) {
      ElMessage.error('提交失败')
      console.error('提交失败:', error)
    }
  } finally {
    loading.value = false
  }
}

// 取消操作
const handleCancel = () => {
  dialogVisible.value = false
}

// 获取状态标签类型
const getStatusTagType = (isAgree) => {
  if (isAgree === null) return 'warning'
  return isAgree === 1 ? 'success' : 'danger'
}

// 获取状态文本
const getStatusText = (isAgree) => {
  if (isAgree === null) return '待处理'
  return isAgree === 1 ? '已录用' : '已拒绝'
}

// 获取状态颜色
const getStatusColor = (isAgree) => {
  if (isAgree === null) return '#e6a23c'
  return isAgree === 1 ? '#67c23a' : '#f56c6c'
}

// 获取状态图标
const getStatusIcon = (isAgree) => {
  if (isAgree === null) return Clock
  return isAgree === 1 ? CircleCheck : CircleClose
}

// 格式化日期时间
const formatDate = (dateData) => {
  if (!dateData) return ''
  
  try {
    // 处理数组格式的时间数据 [年, 月, 日, 时, 分]
    if (Array.isArray(dateData) && dateData.length >= 5) {
      const [year, month, day, hours, minutes] = dateData
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
    }
    
    // 处理后端可能返回的LocalDateTime格式
    let date
    if (typeof dateData === 'string') {
      // 替换LocalDateTime格式中的'T'为空格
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
</script>

<template>
  <div class="recruitment-container">
    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background-color: #409eff20; color: #409eff;">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">总应聘人数</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background-color: #e6a23c20; color: #e6a23c;">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background-color: #67c23a20; color: #67c23a;">
            <el-icon><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.accepted }}</div>
            <div class="stat-label">已录用</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background-color: #f56c6c20; color: #f56c6c;">
            <el-icon><CircleClose /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.rejected }}</div>
            <div class="stat-label">已拒绝</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 主内容区域 -->
    <el-card class="main-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-title">
            <h3>应聘信息管理</h3>
            <span class="subtitle">管理律师应聘申请信息</span>
          </div>
          <div class="header-actions">
            <el-input
              v-model="search"
              size="large"
              placeholder="搜索律师姓名、来源地..."
              style="width: 320px;"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </div>
      </template>
      
      <el-table 
        :data="filterTableData" 
        style="width: 100%;" 
        class="recruitment-table" 
        stripe
        v-loading="tableLoading"
      >
        <el-table-column label="律师姓名" prop="lawer_name" width="120" align="center" />
        
        <el-table-column label="来源地" prop="origin_area" width="120" align="center">
          <template #default="scope">
            <div class="location-cell">
              <el-icon><Location /></el-icon>
              <span>{{ scope.row.origin_area }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="投递时间" width="160" align="center">
          <template #default="scope">
            {{ formatDate(scope.row.create_time) }}
          </template>
        </el-table-column>
        
        <el-table-column label="简历" width="120" align="center">
          <template #default="scope">
            <el-button 
              v-if="scope.row.resume"
              type="primary" 
              @click="handleDownloadResume(scope.row.resume)" 
              size="small" 
              :icon="Download"
              link
            >
              下载简历
            </el-button>
            <span v-else class="no-resume">无简历</span>
          </template>
        </el-table-column>
        
        <el-table-column label="处理状态" width="120" align="center">
          <template #default="scope">
            <el-tag 
              :type="getStatusTagType(scope.row.is_agree)" 
              size="large"
              :style="{ 
                backgroundColor: getStatusColor(scope.row.is_agree) + '20',
                borderColor: getStatusColor(scope.row.is_agree) + '40',
                color: getStatusColor(scope.row.is_agree)
              }"
            >
              <el-icon :size="16" style="margin-right: 4px;">
                <component :is="getStatusIcon(scope.row.is_agree)" />
              </el-icon>
              {{ getStatusText(scope.row.is_agree) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="回复内容" prop="response" min-width="200">
          <template #default="scope">
            <div class="response-cell">
              {{ scope.row.response || '暂无回复' }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="140" align="center" fixed="right">
          <template #default="scope">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                @click="handleProcess(scope.$index, scope.row)" 
                size="small" 
                :icon="Edit" 
                circle 
                title="处理应聘"
              />
              <el-button 
                type="danger" 
                @click="handleDelete(scope.$index, scope.row)" 
                size="small" 
                :icon="Delete" 
                circle 
                title="删除记录"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="table-footer" v-if="filterTableData.length > 0">
        <div class="footer-info">
          共 {{ filterTableData.length }} 条应聘记录
        </div>
      </div>
      
      <div class="empty-state" v-else>
        <el-empty description="暂无应聘信息" />
      </div>
    </el-card>
  </div>

  <!-- 处理应聘对话框 -->
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="recruitmentForm"
      :rules="formRules"
      label-width="100px"
      label-position="left"
    >
      <el-form-item label="律师姓名" prop="lawer_name">
        <el-input v-model="recruitmentForm.lawer_name" placeholder="请输入律师姓名" disabled />
      </el-form-item>
      
      <el-form-item label="来源地" prop="origin_area">
        <el-input v-model="recruitmentForm.origin_area" placeholder="请输入来源地" disabled />
      </el-form-item>
      
      <el-form-item label="简历链接" prop="resume">
        <el-input v-model="recruitmentForm.resume" placeholder="简历链接" disabled />
      </el-form-item>
      
      <el-form-item label="是否录用" prop="is_agree">
        <el-radio-group v-model="recruitmentForm.is_agree">
          <el-radio :value="1">同意录用</el-radio>
          <el-radio :value="0">拒绝录用</el-radio>
          <el-radio :value="null">待处理</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="回复内容" prop="response">
        <el-input
          v-model="recruitmentForm.response"
          type="textarea"
          :rows="4"
          placeholder="请输入回复内容"
          maxlength="5000"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.recruitment-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
  
  .stat-card {
    border-radius: 16px;
    border: none;
    background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid rgba(228, 231, 237, 0.5);
    
    &:hover {
      transform: translateY(-6px);
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
      border-color: rgba(64, 158, 255, 0.3);
    }
    
    .stat-content {
      display: flex;
      align-items: center;
      padding: 16px 0;
      
      .stat-icon {
        width: 64px;
        height: 64px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        margin-right: 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        
        .el-icon {
          font-size: 28px;
        }
      }
      
      .stat-info {
        flex: 1;
        
        .stat-value {
          font-size: 32px;
          font-weight: 800;
          line-height: 1.2;
          color: #1a1a1a;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .stat-label {
          font-size: 15px;
          color: #666;
          margin-top: 6px;
          font-weight: 500;
          letter-spacing: 0.3px;
        }
      }
    }
  }
}

.main-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  
  :deep(.el-card__header) {
    padding: 20px 24px;
    background-color: #fff;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .header-title {
      h3 {
        margin: 0;
        font-size: 20px;
        font-weight: 600;
        color: #303133;
      }
      
      .subtitle {
        font-size: 14px;
        color: #909399;
        margin-top: 4px;
        display: block;
      }
    }
    
    .header-actions {
      display: flex;
      gap: 16px;
      align-items: center;
    }
  }
}

.recruitment-table {
  margin-top: 8px;
  
  :deep(.el-table__header) {
    th {
      background-color: #fafafa;
      font-weight: 600;
      color: #303133;
      padding: 16px 0;
    }
  }
  
  :deep(.el-table__row) {
    height: 72px;
    transition: background-color 0.2s ease;
    
    &:hover {
      background-color: #f5f7fa;
    }
    
    .el-table__cell {
      padding: 12px 0;
    }
  }
  
  .location-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    
    .el-icon {
      color: #409eff;
    }
  }
  
  .no-resume {
    color: #909399;
    font-size: 14px;
  }
  
  .response-cell {
    max-width: 300px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    
    &:hover {
      white-space: normal;
      overflow: visible;
    }
  }
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding: 16px 0;
  border-top: 1px solid #f0f0f0;
  
  .footer-info {
    color: #909399;
    font-size: 14px;
  }
}

.empty-state {
  text-align: center;
  padding: 60px 0;
  
  :deep(.el-empty) {
    .el-empty__description {
      color: #909399;
      font-size: 16px;
    }
  }
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}
</style>