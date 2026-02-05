<template>
  <div class="appointment-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <el-icon class="title-icon"><Clock /></el-icon>
          预约记录管理
        </h1>
        <p class="page-description">管理客户预约信息，跟踪预约状态和时间安排</p>
      </div>
    </div>


    <!-- 预约列表 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">预约列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增预约
          </el-button>
        </div>
      </template>

      <el-table 
        :data="appointmentList" 
        v-loading="loading"
        stripe
        style="width: 100%"
        :header-cell-style="{ background: '#f8f9fa', color: '#606266' }"
        :row-class-name="'appointment-row'"
      >
        <el-table-column prop="id" label="预约编号" min-width="100" />
        <el-table-column label="客户姓名" min-width="120">
          <template #default="{ row }">
            <span>{{ row.clientName || row.clientId || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="律师姓名" min-width="120">
          <template #default="{ row }">
            <span>{{ row.lawyerName || row.lawerId || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="案件名称" min-width="140">
          <template #default="{ row }">
            <span>{{ row.caseName || row.caseId || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="预约时间" min-width="160">
          <template #default="{ row }">
            {{ formatDate(row.createTime || row.appointmentDate || row.appointmentTime || '-') }}
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="240">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="small" 
                @click="handleView(row)"
                link
                class="action-button"
              >
                查看
              </el-button>
              <el-button 
                type="warning" 
                size="small" 
                @click="handleEdit(row)"
                link
                class="action-button"
              >
                编辑
              </el-button>
              <el-button 
                type="danger" 
                size="small" 
                @click="handleCancel(row)"
                link
                class="action-button"
                :disabled="row.status === 'cancelled'"
              >
                取消
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 预约详情对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle"
      width="600px"
      :before-close="handleDialogClose"
    >
      <el-form 
        :model="appointmentForm" 
        :rules="formRules"
        ref="formRef"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名">
              <el-input v-model="appointmentForm.clientName" readonly placeholder="客户姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="律师姓名">
              <el-input v-model="appointmentForm.lawyerName" readonly placeholder="律师姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="案件名称">
              <el-input v-model="appointmentForm.caseName" readonly placeholder="案件名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预约时间">
              <el-input v-model="formattedCreateTime" readonly placeholder="预约时间" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Clock, 
  Plus, 
  Check, 
  CircleCheck, 
  CircleClose 
} from '@element-plus/icons-vue'
import { 
  createAppointment, 
  getAppointmentsByClientId, 
  getAppointmentById, 
  deleteAppointment,
  pageAllAppointments,
  getClientInfo,
  getLawyerInfo,
  getCaseInfo
} from '@/api/client'

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref()

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 207
})

// 预约表单
const appointmentForm = reactive({
  id: '',
  clientId: null,
  lawerId: null,
  caseId: null,
  createTime: null
})

// 表单验证规则
const formRules = {
  clientId: [
    { required: true, message: '请输入客户ID', trigger: 'blur' },
    { type: 'number', message: '客户ID必须是数字', trigger: 'blur' }
  ],
  lawerId: [
    { required: true, message: '请输入律师ID', trigger: 'blur' },
    { type: 'number', message: '律师ID必须是数字', trigger: 'blur' }
  ],
  caseId: [
    { type: 'number', message: '案件ID必须是数字', trigger: 'blur' }
  ],
  createTime: [
    { required: true, message: '请选择预约时间', trigger: 'change' }
  ]
}

// 格式化预约时间显示
const formattedCreateTime = computed(() => {
  console.log('formattedCreateTime 计算，appointmentForm.createTime:', appointmentForm.createTime)
  if (!appointmentForm.createTime) {
    console.log('createTime 为空，返回空字符串')
    return ''
  }
  const result = formatDate(appointmentForm.createTime)
  console.log('格式化结果:', result)
  return result
})

// 预约列表数据
const appointmentList = ref([
  {
    id: 'AP001',
    clientName: '张三',
    clientPhone: '13800138001',
    lawyerName: '李律师',
    caseName: '房屋买卖合同纠纷',
    appointmentDate: '2024-12-30',
    appointmentTime: '09:00',
    consultationType: '民事纠纷',
    status: 'pending',
    createTime: '2024-12-28 10:30:00'
  },
  {
    id: 'AP002',
    clientName: '李四',
    clientPhone: '13800138002',
    lawyerName: '王律师',
    caseName: '公司股权纠纷',
    appointmentDate: '2024-12-29',
    appointmentTime: '14:00',
    consultationType: '商事合同',
    status: 'confirmed',
    createTime: '2024-12-27 15:20:00'
  },
  {
    id: 'AP003',
    clientName: '王五',
    clientPhone: '13800138003',
    lawyerName: '张律师',
    caseName: '离婚财产分割',
    appointmentDate: '2024-12-25',
    appointmentTime: '10:30',
    consultationType: '婚姻家庭',
    status: 'completed',
    createTime: '2024-12-20 09:15:00'
  }
])

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    pending: 'warning',
    confirmed: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    pending: '待确认',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || '未知'
}

// 格式化时间
const formatDate = (dateString) => {
  // 打印输入的日期字符串，用于调试
  console.log('日期字符串:', dateString)
  
  if (!dateString) return '-'
  
  // 尝试处理不同格式的日期
  try {
    let date
    
    // 优先处理 Date 对象
    if (dateString instanceof Date) {
      // 处理Date对象格式的日期
      date = dateString
    } else if (typeof dateString === 'string') {
      // 处理字符串格式的日期
      date = new Date(dateString)
    } else if (Array.isArray(dateString)) {
      // 处理数组格式的日期
      if (dateString.length >= 3) {
        date = new Date(
          dateString[0],     // year
          dateString[1] - 1, // month (0-11)
          dateString[2],     // day
          dateString[3] || 0, // hour
          dateString[4] || 0, // minute
          dateString[5] || 0  // second
        )
      } else {
        return '-'
      }
    } else if (typeof dateString === 'object' && dateString !== null) {
      // 处理对象格式的日期（如 {"year": 2025, "month": 1, "day": 4, "hour": 28, "minute": 9, "second": 5}）
      if (dateString.year && dateString.month && dateString.day) {
        date = new Date(dateString.year, dateString.month - 1, dateString.day, 
                      dateString.hour || 0, dateString.minute || 0, dateString.second || 0)
      } else {
        return '-'
      }
    } else {
      return '-'
    }
    
    // 检查日期对象是否有效
    if (isNaN(date.getTime())) {
      console.log('无效日期:', dateString)
      return '-'
    }
    
    // 格式化日期
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')
    
    const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    console.log('格式化后的日期:', formattedDate)
    
    return formattedDate
  } catch (error) {
    console.error('日期格式化错误:', error)
    return '-'
  }
}

// 获取预约列表
const fetchAppointments = async () => {
  loading.value = true
  try {
    // 构建查询参数
    const queryDto = {
      page: pagination.currentPage,
      size: pagination.pageSize,
      clientId: null,
      lawerId: null,
      startTime: null,
      endTime: null
    }
    
    console.log('查询参数:', queryDto)
    
    const response = await pageAllAppointments(queryDto)
    console.log('响应数据:', response)
    
    if (response.data.code === 1 || response.data.code === 200) {
      const appointments = response.data.data.records || []
      
      // 为每个预约添加对应的名称
      const validAppointments = []
      for (const appointment of appointments) {
        // 打印预约记录的完整数据结构，用于调试
        console.log('预约记录:', appointment)
        
        // 获取客户姓名
        if (appointment.clientId) {
          appointment.clientName = await getNameById('client', appointment.clientId)
        }
        
        // 获取律师姓名
        if (appointment.lawerId) {
          const lawyerName = await getNameById('lawyer', appointment.lawerId)
          // 如果律师不存在，跳过该预约
          if (lawyerName === appointment.lawerId) {
            continue
          }
          appointment.lawyerName = lawyerName
        } else {
          // 如果没有律师ID，跳过该预约
          continue
        }
        
        // 获取案件名称
        if (appointment.caseId) {
          appointment.caseName = await getNameById('case', appointment.caseId)
        }
        
        validAppointments.push(appointment)
      }
      
      appointmentList.value = validAppointments
      pagination.total = response.data.data.total || 0
    } else {
      console.error('获取预约列表失败，响应码:', response.data.code)
      ElMessage.error('获取预约列表失败')
    }
  } catch (error) {
    console.error('获取预约列表失败:', error)
    console.error('错误详情:', error.response || error.message)
    ElMessage.error('获取预约列表失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 根据ID获取名称
const getNameById = async (type, id) => {
  try {
    if (!id) return ''
    
    let response
    switch (type) {
      case 'client':
        response = await getClientInfo(id)
        return response.data.data?.name || id
      case 'lawyer':
        response = await getLawyerInfo(id)
        return response.data.data?.name || id
      case 'case':
        response = await getCaseInfo(id)
        return response.data.data?.name || id
      default:
        return id
    }
  } catch (error) {
    // 不打印错误日志，避免用户看到报错信息
    // 捕获所有错误，确保即使API调用失败也不会显示错误信息
    return id
  }
}

// 新增预约
const handleAdd = () => {
  dialogTitle.value = '新增预约'
  Object.assign(appointmentForm, {
    id: '',
    clientId: null,
    lawerId: null,
    caseId: null,
    createTime: null
  })
  dialogVisible.value = true
}

// 查看预约
const handleView = async (row) => {
  dialogTitle.value = '查看预约'
  try {
    const response = await getAppointmentById(row.id)
    console.log('预约详情响应:', response)
    
    if (response.data.code === 1 || response.data.code === 200) {
      const appointmentData = response.data.data
      
      if (!appointmentData) {
        ElMessage.error('预约数据不存在')
        return
      }
      
      console.log('预约数据:', appointmentData)
      console.log('createTime 类型:', typeof appointmentData.createTime)
      console.log('createTime 值:', appointmentData.createTime)
      
      // 获取客户姓名
      if (appointmentData.clientId) {
        appointmentData.clientName = await getNameById('client', appointmentData.clientId)
      }
      
      // 获取律师姓名
      if (appointmentData.lawerId) {
        appointmentData.lawyerName = await getNameById('lawyer', appointmentData.lawerId)
      }
      
      // 获取案件名称
      if (appointmentData.caseId) {
        appointmentData.caseName = await getNameById('case', appointmentData.caseId)
      }
      
      // 处理日期格式，确保转换为 Date 对象
      if (appointmentData.createTime) {
        const createTime = appointmentData.createTime
        console.log('处理前的 createTime:', createTime, '类型:', typeof createTime)
        console.log('createTime 详细信息:', JSON.stringify(createTime))
        
        if (typeof createTime === 'string') {
          // 字符串格式：直接转换为 Date 对象
          appointmentData.createTime = new Date(createTime)
          console.log('字符串转换结果:', appointmentData.createTime)
        } else if (createTime instanceof Date) {
          // 已经是 Date 对象，无需转换
          console.log('已经是 Date 对象')
        } else if (Array.isArray(createTime)) {
          // 数组格式：[year, month, day, hour, minute, second, nanosecond]
          console.log('数组格式日期:', createTime)
          if (createTime.length >= 3) {
            appointmentData.createTime = new Date(
              createTime[0],     // year
              createTime[1] - 1, // month (0-11)
              createTime[2],     // day
              createTime[3] || 0, // hour
              createTime[4] || 0, // minute
              createTime[5] || 0  // second
            )
            console.log('数组转换结果:', appointmentData.createTime)
          } else {
            console.log('数组长度不足，设置为 null')
            appointmentData.createTime = null
          }
        } else if (typeof createTime === 'object' && createTime !== null) {
          // 对象格式：{year, month, day, hour, minute, second}
          console.log('对象格式日期:', createTime)
          console.log('对象键:', Object.keys(createTime))
          if (createTime.year && createTime.month && createTime.day) {
            appointmentData.createTime = new Date(
              createTime.year,
              createTime.month - 1,
              createTime.day,
              createTime.hour || 0,
              createTime.minute || 0,
              createTime.second || 0
            )
            console.log('对象转换结果:', appointmentData.createTime)
          } else {
            console.log('对象缺少必要字段，设置为 null')
            appointmentData.createTime = null
          }
        } else {
          console.log('未知日期格式，设置为 null')
          appointmentData.createTime = null
        }
        
        console.log('处理后的 createTime:', appointmentData.createTime, '类型:', typeof appointmentData.createTime)
      } else {
        console.log('createTime 为空或未定义')
      }
      
      Object.assign(appointmentForm, appointmentData)
      dialogVisible.value = true
    } else {
      ElMessage.error('获取预约详情失败')
    }
  } catch (error) {
    console.error('获取预约详情失败:', error)
    ElMessage.error('获取预约详情失败，请稍后重试')
  }
}

// 编辑预约
const handleEdit = (row) => {
  dialogTitle.value = '编辑预约'
  Object.assign(appointmentForm, { ...row })
  dialogVisible.value = true
}

// 确认预约
const handleConfirm = async (row) => {
  try {
    await ElMessageBox.confirm('确定要确认这个预约吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    row.status = 'confirmed'
    ElMessage.success('预约确认成功')
  } catch {
    // 用户取消操作
  }
}

// 取消预约
const handleCancel = async (row) => {
  try {
    console.log('取消预约的行数据:', row)
    console.log('预约ID:', row.id)
    
    if (!row.id) {
      ElMessage.error('预约ID不存在')
      return
    }
    
    await ElMessageBox.confirm('确定要取消这个预约吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await deleteAppointment(row.id)
    console.log('取消预约响应:', response)
    
    if (response.data.code === 1 || response.data.code === 200) {
      ElMessage.success('预约取消成功')
    } else {
      ElMessage.error(response.data.msg || '取消预约失败')
    }
    
    // 无论取消成功与否，都重新获取预约列表以保持数据一致性
    fetchAppointments()
  } catch (error) {
    console.error('取消预约失败:', error)
    ElMessage.error('取消预约失败，请稍后重试')
    
    // 即使发生错误，也尝试重新获取预约列表
    fetchAppointments()
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    // 构建预约数据
    const appointmentData = {
      clientId: appointmentForm.clientId,
      lawerId: appointmentForm.lawerId,
      caseId: appointmentForm.caseId,
      createTime: appointmentForm.createTime ? new Date(appointmentForm.createTime).toISOString() : null
    }
    
    const response = await createAppointment(appointmentData)
    if (response.data.code === 1 || response.data.code === 200) {
      ElMessage.success('预约创建成功')
      dialogVisible.value = false
      fetchAppointments()
    } else {
      ElMessage.error('预约创建失败')
    }
  } catch (error) {
    console.error('提交预约失败:', error)
    ElMessage.error('请检查表单信息')
  }
}

// 关闭对话框
const handleDialogClose = (done) => {
  dialogVisible.value = false
  if (formRef.value) {
    formRef.value.resetFields()
  }
  if (done) {
    done()
  }
}

// 分页处理
const handleSizeChange = (size) => {
  pagination.pageSize = size
  fetchAppointments()
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
  fetchAppointments()
}

// 组件挂载
onMounted(() => {
  fetchAppointments()
})
</script>

<style lang="scss" scoped>
.appointment-container {
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.page-header {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);

  .header-content {
    text-align: center;
  }

  .page-title {
    font-size: 28px;
    font-weight: 600;
    color: #2c3e50;
    margin: 0 0 10px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;

    .title-icon {
      font-size: 32px;
      color: #667eea;
    }
  }

  .page-description {
    font-size: 16px;
    color: #7f8c8d;
    margin: 0;
  }
}

.table-card {
    border-radius: 12px;
    border: none;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    overflow: hidden;
    margin-bottom: 20px;

    :deep(.el-card__header) {
      border-bottom: 1px solid #f0f0f0;
      padding: 20px;
      background-color: #ffffff;
    }

    :deep(.el-card__body) {
      padding: 0;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 20px;

      .card-title {
        font-size: 18px;
        font-weight: 600;
        color: #2c3e50;
      }
    }

    :deep(.el-table) {
      border-radius: 0 0 12px 12px;
      overflow: hidden;
      width: 100%;

      .el-table__header {
        th {
          background: #f8f9fa !important;
          color: #606266;
          font-weight: 600;
          border-bottom: 1px solid #e4e7ed;
          text-align: center;
        }
      }

      .el-table__row {
        &:hover {
          background-color: #f8f9fa;
        }

        &.appointment-row {
          transition: all 0.2s ease;
        }
      }

      .el-table__cell {
        padding: 16px 20px;
        border-bottom: 1px solid #f0f0f0;
        text-align: center;

        &.is-last-column {
          display: flex;
          justify-content: center;
          gap: 12px;
        }
      }

      .status-tag {
        font-size: 12px;
        padding: 4px 12px;
        border-radius: 12px;
        display: inline-block;
      }

      .action-buttons {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 12px;
      }

      .action-button {
        padding: 4px 16px;
        transition: all 0.2s ease;
        border-radius: 4px;
        font-size: 13px;

        &:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
      }
    }
  }

.pagination-container {
  padding: 20px;
  display: flex;
  justify-content: center;
  background-color: #ffffff;
  border-top: 1px solid #f0f0f0;
  border-radius: 0 0 12px 12px;

  :deep(.el-pagination) {
    .el-pagination__sizes {
      margin-right: 16px;
    }

    .el-pagination__jump {
      margin-left: 16px;
    }

    .el-pagination__button {
      border-radius: 6px;
      transition: all 0.2s ease;

      &:hover:not(.is-disabled) {
        color: #667eea;
        border-color: #667eea;
      }

      &.is-active {
        background-color: #667eea;
        border-color: #667eea;
      }
    }
  }
}

:deep(.el-dialog) {
  border-radius: 12px;

  .el-dialog__header {
    padding: 20px 20px 10px;
    border-bottom: 1px solid #f0f0f0;

    .el-dialog__title {
      font-size: 18px;
      font-weight: 600;
      color: #2c3e50;
    }
  }

  .el-dialog__body {
    padding: 20px;
  }

  .el-dialog__footer {
    padding: 10px 20px 20px;
    border-top: 1px solid #f0f0f0;
  }
}

@media (max-width: 768px) {
  .appointment-container {
    padding: 10px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .page-header {
    padding: 20px;

    .page-title {
      font-size: 24px;
    }
  }
}
</style>
