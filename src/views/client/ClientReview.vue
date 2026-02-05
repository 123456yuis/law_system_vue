<template>
  <div class="review-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <el-icon class="title-icon"><Star /></el-icon>
          客户评价管理
        </h1>
        <p class="page-description">管理客户评价反馈，提升服务质量和客户满意度</p>
      </div>
    </div>

    <!-- 搜索和筛选区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="客户姓名">
          <el-input 
            v-model="searchForm.clientName" 
            placeholder="请输入客户姓名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="评价等级">
          <el-select 
            v-model="searchForm.rating" 
            placeholder="请选择评价等级"
            clearable
            style="width: 150px"
          >
            <el-option label="5星" value="5" />
            <el-option label="4星" value="4" />
            <el-option label="3星" value="3" />
            <el-option label="2星" value="2" />
            <el-option label="1星" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="律师姓名">
          <el-input 
            v-model="searchForm.lawyerName" 
            placeholder="请输入律师姓名"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="评价时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <el-card class="stat-card total">
        <div class="stat-content">
          <div class="stat-icon">
            <el-icon><Document /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.total }}</div>
            <div class="stat-label">总评价数</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card average">
        <div class="stat-content">
          <div class="stat-icon">
            <el-icon><Star /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.averageRating }}</div>
            <div class="stat-label">平均评分</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card positive">
        <div class="stat-content">
          <div class="stat-icon">
            <el-icon><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.positiveRate }}%</div>
            <div class="stat-label">好评率</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card recent">
        <div class="stat-content">
          <div class="stat-icon">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.recentCount }}</div>
            <div class="stat-label">本月新增</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 评价列表 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">评价列表</span>
          <div class="header-actions">
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出数据
            </el-button>
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增评价
            </el-button>
          </div>
        </div>
      </template>

      <el-table 
        :data="reviewList" 
        v-loading="loading"
        stripe
        style="width: 100%"
        :header-cell-style="{ background: '#f8f9fa', color: '#606266' }"
      >
        <el-table-column prop="id" label="评价编号" width="120" />
        <el-table-column prop="clientName" label="客户姓名" width="120" />
        <el-table-column prop="lawyerName" label="律师姓名" width="120" />
        <el-table-column prop="caseType" label="案件类型" width="120" />
        <el-table-column prop="rating" label="评价等级" width="120">
          <template #default="{ row }">
            <el-rate 
              v-model="row.rating" 
              disabled 
              show-score 
              text-color="#ff9900"
              score-template="{value}分"
            />
          </template>
        </el-table-column>
        <el-table-column prop="reviewContent" label="评价内容" min-width="200">
          <template #default="{ row }">
            <div class="review-content">
              {{ row.reviewContent }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="serviceScore" label="服务评分" width="100">
          <template #default="{ row }">
            <el-tag :type="getScoreType(row.serviceScore)">
              {{ row.serviceScore }}分
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="评价时间" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleView(row)"
              link
            >
              查看详情
            </el-button>
            <el-button 
              type="success" 
              size="small" 
              @click="handleReply(row)"
              link
            >
              回复
            </el-button>
            <el-button 
              type="warning" 
              size="small" 
              @click="handleEdit(row)"
              link
            >
              编辑
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDelete(row)"
              link
            >
              删除
            </el-button>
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

    <!-- 评价详情对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle"
      width="700px"
      :before-close="handleDialogClose"
    >
      <el-form 
        :model="reviewForm" 
        :rules="formRules"
        ref="formRef"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名" prop="clientName">
              <el-input v-model="reviewForm.clientName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="律师姓名" prop="lawyerName">
              <el-select v-model="reviewForm.lawyerName" style="width: 100%">
                <el-option label="张律师" value="张律师" />
                <el-option label="李律师" value="李律师" />
                <el-option label="王律师" value="王律师" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="案件类型" prop="caseType">
              <el-select v-model="reviewForm.caseType" style="width: 100%">
                <el-option label="民事纠纷" value="民事纠纷" />
                <el-option label="刑事辩护" value="刑事辩护" />
                <el-option label="商事合同" value="商事合同" />
                <el-option label="婚姻家庭" value="婚姻家庭" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="整体评分" prop="rating">
              <el-rate 
                v-model="reviewForm.rating" 
                show-text 
                :texts="['极差', '失望', '一般', '满意', '惊喜']"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="服务态度" prop="serviceScore">
              <el-input-number 
                v-model="reviewForm.serviceScore" 
                :min="1" 
                :max="10" 
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="专业水平" prop="professionalScore">
              <el-input-number 
                v-model="reviewForm.professionalScore" 
                :min="1" 
                :max="10" 
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="效率评分" prop="efficiencyScore">
              <el-input-number 
                v-model="reviewForm.efficiencyScore" 
                :min="1" 
                :max="10" 
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="评价内容" prop="reviewContent">
          <el-input 
            v-model="reviewForm.reviewContent"
            type="textarea"
            :rows="4"
            placeholder="请详细描述您对我们服务的评价和建议"
          />
        </el-form-item>
        <el-form-item label="改进建议">
          <el-input 
            v-model="reviewForm.suggestions"
            type="textarea"
            :rows="3"
            placeholder="请提出您的改进建议"
          />
        </el-form-item>
        <el-form-item label="是否推荐">
          <el-radio-group v-model="reviewForm.recommend">
            <el-radio :label="true">推荐</el-radio>
            <el-radio :label="false">不推荐</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 回复对话框 -->
    <el-dialog 
      v-model="replyDialogVisible" 
      title="回复客户评价"
      width="600px"
    >
      <div class="reply-content">
        <div class="original-review">
          <h4>原评价内容：</h4>
          <p>{{ currentReview.reviewContent }}</p>
          <div class="review-info">
            <span>评价人：{{ currentReview.clientName }}</span>
            <span>评价时间：{{ currentReview.createTime }}</span>
          </div>
        </div>
        <el-form :model="replyForm" label-width="80px">
          <el-form-item label="回复内容" required>
            <el-input 
              v-model="replyForm.content"
              type="textarea"
              :rows="4"
              placeholder="请输入回复内容"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <el-button @click="replyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitReply">发送回复</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Star, 
  Search, 
  Refresh, 
  Plus, 
  Download,
  Document,
  CircleCheck, 
  Clock 
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const replyDialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref()

// 搜索表单
const searchForm = reactive({
  clientName: '',
  rating: '',
  lawyerName: '',
  dateRange: []
})

// 统计数据
const stats = reactive({
  total: 328,
  averageRating: 4.6,
  positiveRate: 92,
  recentCount: 45
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 328
})

// 评价表单
const reviewForm = reactive({
  id: '',
  clientName: '',
  lawyerName: '',
  caseType: '',
  rating: 5,
  serviceScore: 8,
  professionalScore: 8,
  efficiencyScore: 8,
  reviewContent: '',
  suggestions: '',
  recommend: true
})

// 回复表单
const replyForm = reactive({
  content: ''
})

// 当前评价
const currentReview = ref({})

// 表单验证规则
const formRules = {
  clientName: [
    { required: true, message: '请输入客户姓名', trigger: 'blur' }
  ],
  lawyerName: [
    { required: true, message: '请选择律师姓名', trigger: 'change' }
  ],
  caseType: [
    { required: true, message: '请选择案件类型', trigger: 'change' }
  ],
  rating: [
    { required: true, message: '请选择整体评分', trigger: 'change' }
  ],
  reviewContent: [
    { required: true, message: '请输入评价内容', trigger: 'blur' }
  ]
}

// 评价列表数据
const reviewList = ref([
  {
    id: 'RV001',
    clientName: '张三',
    lawyerName: '李律师',
    caseType: '民事纠纷',
    rating: 5,
    serviceScore: 9,
    professionalScore: 9,
    efficiencyScore: 8,
    reviewContent: '李律师非常专业，处理案件效率很高，服务态度也很好，非常满意！',
    suggestions: '希望能够提供更多的案件进展通知',
    recommend: true,
    createTime: '2024-12-25 14:30:00'
  },
  {
    id: 'RV002',
    clientName: '李四',
    lawyerName: '王律师',
    caseType: '商事合同',
    rating: 4,
    serviceScore: 8,
    professionalScore: 9,
    efficiencyScore: 7,
    reviewContent: '王律师专业水平很高，对合同条款分析很透彻，帮助我们避免了很多风险。',
    suggestions: '希望能够加快处理速度',
    recommend: true,
    createTime: '2024-12-24 10:15:00'
  },
  {
    id: 'RV003',
    clientName: '王五',
    lawyerName: '张律师',
    caseType: '婚姻家庭',
    rating: 5,
    serviceScore: 10,
    professionalScore: 9,
    efficiencyScore: 9,
    reviewContent: '张律师在处理我的离婚案件时非常耐心细致，给了我很多专业建议，最终达成了满意的结果。',
    suggestions: '服务很好，没有特别的建议',
    recommend: true,
    createTime: '2024-12-23 16:45:00'
  }
])

// 获取评分类型
const getScoreType = (score) => {
  if (score >= 9) return 'success'
  if (score >= 7) return 'warning'
  return 'danger'
}

// 搜索
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 1000)
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    clientName: '',
    rating: '',
    lawyerName: '',
    dateRange: []
  })
  handleSearch()
}

// 导出数据
const handleExport = () => {
  ElMessage.success('数据导出成功')
}

// 新增评价
const handleAdd = () => {
  dialogTitle.value = '新增评价'
  Object.assign(reviewForm, {
    id: '',
    clientName: '',
    lawyerName: '',
    caseType: '',
    rating: 5,
    serviceScore: 8,
    professionalScore: 8,
    efficiencyScore: 8,
    reviewContent: '',
    suggestions: '',
    recommend: true
  })
  dialogVisible.value = true
}

// 查看评价
const handleView = (row) => {
  dialogTitle.value = '查看评价'
  Object.assign(reviewForm, { ...row })
  dialogVisible.value = true
}

// 编辑评价
const handleEdit = (row) => {
  dialogTitle.value = '编辑评价'
  Object.assign(reviewForm, { ...row })
  dialogVisible.value = true
}

// 回复评价
const handleReply = (row) => {
  currentReview.value = { ...row }
  replyForm.content = ''
  replyDialogVisible.value = true
}

// 删除评价
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这条评价吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    ElMessage.success('评价删除成功')
  } catch {
    // 用户取消操作
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    if (reviewForm.id) {
      ElMessage.success('评价更新成功')
    } else {
      ElMessage.success('评价创建成功')
    }
    
    dialogVisible.value = false
  } catch {
    ElMessage.error('请检查表单信息')
  }
}

// 提交回复
const handleSubmitReply = () => {
  if (!replyForm.content.trim()) {
    ElMessage.error('请输入回复内容')
    return
  }
  
  ElMessage.success('回复发送成功')
  replyDialogVisible.value = false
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
  handleSearch()
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
  handleSearch()
}

// 组件挂载
onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.review-container {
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
      color: #f39c12;
    }
  }

  .page-description {
    font-size: 16px;
    color: #7f8c8d;
    margin: 0;
  }
}

.search-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);

  :deep(.el-card__body) {
    padding: 20px;
  }

  .search-form {
    .el-form-item {
      margin-bottom: 0;
    }
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;

  .stat-card {
    border-radius: 12px;
    border: none;
    overflow: hidden;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
    }

    &.total {
      background: linear-gradient(135deg, #74b9ff 0%, #0984e3 100%);
    }

    &.average {
      background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
    }

    &.positive {
      background: linear-gradient(135deg, #55efc4 0%, #00b894 100%);
    }

    &.recent {
      background: linear-gradient(135deg, #fd79a8 0%, #e84393 100%);
    }

    :deep(.el-card__body) {
      padding: 20px;
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .stat-icon {
      width: 50px;
      height: 50px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 24px;
    }

    .stat-info {
      flex: 1;
      color: white;
    }

    .stat-number {
      font-size: 28px;
      font-weight: 700;
      line-height: 1;
      margin-bottom: 4px;
    }

    .stat-label {
      font-size: 14px;
      opacity: 0.9;
    }
  }
}

.table-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);

  :deep(.el-card__header) {
    border-bottom: 1px solid #f0f0f0;
    padding: 20px;
  }

  :deep(.el-card__body) {
    padding: 0;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .card-title {
      font-size: 18px;
      font-weight: 600;
      color: #2c3e50;
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }
  }

  .review-content {
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :deep(.el-table) {
    .el-table__header {
      th {
        background: #f8f9fa !important;
        color: #606266;
        font-weight: 600;
      }
    }

    .el-table__row {
      &:hover {
        background-color: #f8f9fa;
      }
    }
  }
}

.pagination-container {
  padding: 20px;
  display: flex;
  justify-content: center;
}

.reply-content {
  .original-review {
    background: #f8f9fa;
    padding: 15px;
    border-radius: 8px;
    margin-bottom: 20px;

    h4 {
      margin: 0 0 10px 0;
      color: #2c3e50;
    }

    p {
      margin: 0 0 10px 0;
      color: #606266;
      line-height: 1.6;
    }

    .review-info {
      display: flex;
      gap: 20px;
      font-size: 12px;
      color: #909399;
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
  .review-container {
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

  .card-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start !important;

    .header-actions {
      width: 100%;
      justify-content: flex-end;
    }
  }
}
</style>
