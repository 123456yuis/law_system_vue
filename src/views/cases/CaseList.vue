<script setup>
// Vue 3 Composition API 核心函数导入
import { ref, reactive, onMounted, computed, watch } from 'vue'
// Element Plus 消息提示和弹框组件
import { ElMessage, ElMessageBox } from 'element-plus'

// Element Plus 图标组件导入 - 用于界面中的各种图标
import {
  Search, Refresh, Plus, Edit, Delete, View,
  Document, Timer, Check, CircleCheck, CircleClose,
  User, UserFilled, Download, Filter
} from '@element-plus/icons-vue'

// 案件管理相关的 API 函数导入
import {
  getCaseList,
  getLawyerCaseList,
  deleteCase,
  getCaseStatistics,
  exportCases,
  batchDeleteCases,
  addCase,
  updateCase,
  getLawyerList,
  getLawyerListForLawyer,
  getClientList,
  getLawyerClientList,
  getClientById,
  getLawyerById,
  getCaseTypeList
} from '@/api/case'

// 案件数据映射和格式化工具函数导入
import {
  mapCaseList,
  getStatusText,
  getStatusType,
  getCaseTypeOptions,
  getStatusOptions,
  formatDateTime,
  getAuditStatusText,
  getAuditStatusType
} from '@/utils/caseDataMapper'

// ========== 常量定义 ==========
const DEFAULT_PAGE_SIZE = 10
const PAGE_SIZES = [10, 20, 50, 100]
const CASE_FORM_INITIAL = {
  id: '',
  caseName: '',
  caseType: '',
  clientId: '',
  lawyerId: '',
  caseStatus: '',
  caseDesc: '',
  createTime: '',
  isClosed: '0',  // 默认未结案
  auditReply: '',
  isDelegated: '0'  // 默认未委托
}

const SEARCH_FORM_INITIAL = {
  caseName: '',
  caseType: '',
  clientName: '',
  lawyerName: '',
  status: '',
  isFinal: '',
  auditStatus: '',
  isEntrust: '',
  dateRange: []
}

const STATS_INITIAL = {
  total: 0,
  closed: 0,
  approved: 0,
  rejected: 0,
  pending: 0,
  commissioned: 0,
  uncommissioned: 0
}

const FORM_RULES = {
  caseName: [{ required: true, message: '请输入案件名称', trigger: 'blur' }],
  caseType: [{ required: true, message: '请选择案件类型', trigger: 'change' }],
  clientId: [{ required: true, message: '请选择客户', trigger: 'change' }]
}

// ========== 响应式状态 ==========
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref()
const viewDialogVisible = ref(false)
const currentCase = ref({})
const exportLoading = ref(false)
const selectedRows = ref([])
const showAdvancedSearch = ref(false)
const caseList = ref([])
const lawyerList = ref([]) // 律师列表
const clientList = ref([]) // 客户列表
const caseTypeList = ref([]) // 案件类型列表

// 搜索表单
const searchForm = reactive({ ...SEARCH_FORM_INITIAL })

// 统计数据
const stats = reactive({ ...STATS_INITIAL })

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  total: 0
})

// 案件表单
const caseForm = reactive({ ...CASE_FORM_INITIAL })

// 表单验证规则
const formRules = FORM_RULES

// ========== 计算属性 ==========
const statCards = computed(() => [
  { key: 'total', label: '总案件数', icon: Document, color: '#409eff', bgColor: '#e8f4ff' },
  { key: 'pending', label: '待审核案件数', icon: Timer, color: '#e6a23c', bgColor: '#fff7e6' },
  { key: 'approved', label: '已审核通过案件数', icon: CircleCheck, color: '#67c23a', bgColor: '#f0f9ff' },
  { key: 'rejected', label: '已审核拒绝案件数', icon: CircleClose, color: '#f56c6c', bgColor: '#fef0f0' },
  { key: 'commissioned', label: '已委托案件数', icon: User, color: '#409eff', bgColor: '#e8f4ff' },
  { key: 'uncommissioned', label: '未委托案件数', icon: UserFilled, color: '#909399', bgColor: '#f5f7fa' },
  { key: 'closed', label: '已完成案件数', icon: Check, color: '#67c23a', bgColor: '#f0f9ff' }
])

// ========== 工具函数 ==========
/**
 * 检查接口响应是否表示成功。
 * 兼容不同后端约定：有些接口返回 code=200，有些返回 code=1。
 * @param {Object} response - Axios 响应对象
 * @returns {boolean}
 */
const isSuccessResponse = (response) => {
  return response?.data?.code === 200 || response?.data?.code === 1
}

/**
 * 为列表查询构建请求参数（带分页）。
 * 只包含非空查询字段，时间区间单独展开为 startTime/endTime。
 * @returns {Object}
 */
const buildCaseListParams = () => {
  const params = {
    page: pagination.currentPage,
    pageSize: pagination.pageSize,
    caseName: searchForm.caseName || undefined,
    caseType: searchForm.caseType || undefined,
    clientName: searchForm.clientName || undefined,
    lawyerName: searchForm.lawyerName || undefined,
    status: searchForm.status || undefined,
    isFinal: searchForm.isFinal || undefined,
    auditStatus: searchForm.auditStatus || undefined,
    isEntrust: searchForm.isEntrust || undefined
  }

  if (searchForm.dateRange?.length === 2) {
    params.startTime = searchForm.dateRange[0]
    params.endTime = searchForm.dateRange[1]
  }

  return params
}

/**
 * 为导出调用构建请求参数（不带分页）。
 * 直接复用列表参数构建逻辑，然后移除分页字段。
 * @returns {Object}
 */
const buildExportParams = () => {
  const params = buildCaseListParams()
  delete params.page
  delete params.pageSize
  return params
}

/** 重置案件表单到初始状态（用于新增） */
const resetCaseForm = () => {
  Object.assign(caseForm, CASE_FORM_INITIAL)
  // 清除表单验证错误
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

/** 重置搜索表单到初始状态 */
const resetSearchForm = () => {
  Object.assign(searchForm, SEARCH_FORM_INITIAL)
}

/** 重置统计数据为初始值（在无法从服务端获取统计时使用） */
const resetStats = () => {
  Object.assign(stats, STATS_INITIAL)
}

/** 获取律师列表 */
const fetchLawyerList = async () => {
  try {
    const isLawyer = window.location.pathname.startsWith('/lawyer')
    const response = isLawyer ? await getLawyerListForLawyer() : await getLawyerList()
    if (isSuccessResponse(response)) {
      lawyerList.value = response.data.data || []
    } else {
      ElMessage.error('获取律师列表失败')
    }
  } catch (error) {
    console.error('获取律师列表失败:', error)
    ElMessage.error('获取律师列表失败，请稍后重试')
  }
}

/** 获取客户列表 */
const fetchClientList = async () => {
  try {
    const response = await getClientList()
    if (isSuccessResponse(response)) {
      clientList.value = response.data.data || []
    } else {
      ElMessage.error('获取客户列表失败')
    }
  } catch (error) {
    console.error('获取客户列表失败:', error)
    ElMessage.error('获取客户列表失败，请稍后重试')
  }
}

/** 根据客户ID获取客户姓名 */
const getClientNameById = async (clientId) => {
  if (!clientId) return '未知客户'
  
  // 先从本地缓存中查找
  const localClient = clientList.value.find(client => client.id === clientId)
  if (localClient) {
    return localClient.name
  }
  
  try {
    const response = await getClientById(clientId)
    if (isSuccessResponse(response)) {
      return response.data.data?.name || '未知客户'
    } else {
      return '未知客户'
    }
  } catch (error) {
    console.error('获取客户信息失败:', error)
    return '未知客户'
  }
}

/** 根据律师ID获取律师姓名 */
const getLawyerNameById = async (lawyerId) => {
  if (!lawyerId) return '未分配律师'
  
  // 先从本地缓存中查找
  const localLawyer = lawyerList.value.find(lawyer => lawyer.id === lawyerId)
  if (localLawyer) {
    return localLawyer.name
  }
  
  try {
    const response = await getLawyerById(lawyerId)
    if (isSuccessResponse(response)) {
      const lawyerData = response.data.data || response.data
      return lawyerData?.name || lawyerData?.lawyerName || '未分配律师'
    } else {
      return '未分配律师'
    }
  } catch (error) {
    console.error('获取律师信息失败:', error)
    return '未分配律师'
  }
}

/** 根据案件类型ID获取案件类型名称 */
const getCaseTypeNameById = (caseTypeId) => {
  if (!caseTypeId) return ''
  
  const caseTypeMap = {
    1: '刑事案件',
    2: '民事案件',
    3: '行政案件'
  }
  return caseTypeMap[caseTypeId] || caseTypeId
}

// ========== 核心业务函数 ==========
/**
 * 拉取案件列表并更新视图数据。
 * 会设置加载状态，处理接口返回并映射数据，同时更新分页总数与统计信息。
 */
const fetchCaseList = async () => {
  loading.value = true
  try {
    const params = buildCaseListParams()
    const isLawyer = window.location.pathname.startsWith('/lawyer')
    const response = isLawyer ? await getLawyerCaseList(params) : await getCaseList(params)

    if (isSuccessResponse(response)) {
      const records = response.data.data.records || []
      
      // 先映射基本数据
      let mappedList = mapCaseList(records)
      console.log(mappedList);
      
      // 然后异步填充真实的客户姓名和律师姓名
      const enrichedList = []

      for (const caseItem of mappedList) {
        // 并发获取客户和律师信息
        const [clientName, lawyerName] = await Promise.all([
          getClientNameById(caseItem.clientId),
          getLawyerNameById(caseItem.lawyerId)
        ])
        
        // 获取案件类型名称
        const caseTypeName = getCaseTypeNameById(caseItem.caseType)

        enrichedList.push({
          ...caseItem,
          clientName,
          lawyerName,
          caseTypeName,
          // 保留原始ID值，用于编辑等操作
          clientId: caseItem.clientId,
          lawyerId: caseItem.lawyerId,
          caseTypeId: caseItem.caseType // 保存原始案件类型ID
        })
      }
      
      caseList.value = enrichedList
      pagination.total = response.data.data.total || 0
      await updateStatistics()
    } else {
      ElMessage.error(response.data.message || '获取数据失败')
      caseList.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error('获取案件列表失败:', error)
    ElMessage.error('获取数据失败，请稍后重试')
    caseList.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

/**
 * 从后端获取统计数据并写入 `stats`。
 * 若获取失败，则退回到本地列表统计（近似值）。
 */
const updateStatistics = async () => {
  try {
    const response = await getCaseStatistics()
    if (isSuccessResponse(response)) {
      const data = response.data.data || {}
      Object.assign(stats, {
        total: data.caseCount || 0,
        pending: data.prAuditCount || 0,
        approved: data.afAuditCount || 0,
        rejected: data.reAuditCount || 0,
        commissioned: data.isEntrustCount || 0,
        uncommissioned: data.notEntrustCount || 0,
        closed: data.completedCount || 0
      })
    }
  } catch (error) {
    console.error('更新统计数据失败:', error)
    calculateLocalStatistics()
  }
}

/**
 * 基于当前 `caseList` 在客户端计算近似统计值（用于后端统计不可用时）。
 */
const calculateLocalStatistics = () => {
  Object.assign(stats, {
    total: caseList.value.length,
    pending: caseList.value.filter(item => item.auditStatus === 0).length,
    approved: caseList.value.filter(item => item.auditStatus === 1).length,
    rejected: caseList.value.filter(item => item.auditStatus === 2).length,
    commissioned: caseList.value.filter(item => item.isEntrust === '1').length,
    uncommissioned: caseList.value.filter(item => item.isEntrust === '0').length,
    closed: caseList.value.filter(item => item.isFinal === 1).length // 修正：已结案应为1
  })
}

// ========== 搜索相关 ==========
/**
 * 执行搜索：重置到第一页并拉取列表。
 */
const handleSearch = () => {
  pagination.currentPage = 1
  fetchCaseList()
}

/**
 * 重置搜索表单并执行搜索，回到默认筛选状态。
 */
const handleReset = () => {
  resetSearchForm()
  handleSearch()
}

// ========== 案件操作 ==========
/** 查看案件详情 */
const handleView = (row) => {
  currentCase.value = { ...row }
  viewDialogVisible.value = true
}

/** 打开新增弹窗并重置表单 */
const handleAdd = async () => {
  dialogTitle.value = '新增案件'
  resetCaseForm()
  // 确保列表已加载
  await Promise.all([fetchClientList(), fetchLawyerList()])
  dialogVisible.value = true
}

/** 提交案件表单（新增或编辑） */
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    // 表单验证
    const valid = await formRef.value.validate()
    if (!valid) return
    console.log('表单数据准备提交:', caseForm)
    // 准备提交数据
    const submitData = {
      id: caseForm.id,
      caseName: caseForm.caseName,
      caseType: caseForm.caseType,
      clientId: caseForm.clientId ,
      lawyerId: caseForm.lawyerId,
      caseStatus: caseForm.caseStatus || '0',
      isClosed: caseForm.isClosed,
      auditReply: caseForm.auditReply || '',
      isDelegated: caseForm.isDelegated,
      caseDesc: caseForm.caseDesc || ''
    }
    let response
    if (submitData.id) {
      // 编辑案件
      response = await updateCase(submitData)
    } else {
      // 新增案件
      console.log("新增案件",submitData)
      response = await addCase(submitData)
    }
    
    if (isSuccessResponse(response)) {
      ElMessage.success(submitData.id ? '编辑成功' : '新增成功')
      dialogVisible.value = false
      fetchCaseList()
    } else {
      ElMessage.error(response.data.message || (submitData.id ? '编辑失败' : '新增失败'))
    }
  } catch (error) {
    // 如果是表单验证错误，不显示错误消息
    if (error && error.name !== 'Error') {
      console.error('提交失败:', error)
      ElMessage.error('提交失败，请稍后重试')
    }
  }
}

/** 打开编辑弹窗并填充表单 */
const handleEdit = async (row) => {
  dialogTitle.value = '编辑案件'
  
  // 确保列表已加载
  await Promise.all([fetchClientList(), fetchLawyerList()])
  console.log('编辑案件',row)
  // 填充表单数据
  Object.assign(caseForm, {
    id: String(row.id || ''),
    caseName: String(row.caseName || ''),
    caseType: row.caseTypeId  || '',
    clientId: String(row.clientId || ''),
    lawyerId: String(row.lawyerId || ''),
    clientName: String(row.clientName || ''),
    lawyerName: String(row.lawyerName || ''),
    caseStatus: row.caseStatus || '0',
    caseDesc: String(row.description || row.caseDesc || ''),
    isClosed: String(row.isFinal !== undefined ? (row.isFinal === 1 ? '1' : '0') : (row.isClosed || '0')),
    auditReply: String(row.auditResponse || row.auditReply || ''),
    isDelegated: String(row.isEntrust || row.isDelegated || '0')
  })
  
  dialogVisible.value = true
}

/** 删除单条案件（带确认） */
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除案件 "${row.caseName}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const response = await deleteCase(row.id)
    if (isSuccessResponse(response)) {
      ElMessage.success('删除成功')
      fetchCaseList()
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

/** 批量删除（带确认） */
const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要删除的案件')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedRows.value.length} 个案件吗？`,
      '批量删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const ids = selectedRows.value.map(row => row.id)
    const response = await batchDeleteCases(ids)
    if (isSuccessResponse(response)) {
      ElMessage.success('批量删除成功')
      selectedRows.value = []
      fetchCaseList()
    } else {
      ElMessage.error(response.data.message || '批量删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败，请稍后重试')
    }
  }
}

/**
 * 导出当前搜索条件下的案件数据为 Excel 文件。
 * 使用 `buildExportParams` 构建参数，保持与列表查询一致的筛选规则（但不带分页）。
 */
const handleExport = async () => {
  exportLoading.value = true
  try {
    const params = buildExportParams()

    const response = await exportCases(params)
    const blob = new Blob([response.data], { type: 'application/vnd.ms-excel' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `案件列表_${new Date().toLocaleDateString()}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请稍后重试')
  } finally {
    exportLoading.value = false
  }
}

// ========== 分页相关 ==========
/** 每页条数变化处理器：重置到第一页并重新请求 */
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.currentPage = 1
  fetchCaseList()
}

/** 当前页变化处理器：请求指定页数据 */
const handleCurrentChange = (val) => {
  pagination.currentPage = val
  fetchCaseList()
}

// ========== 表格选择相关 ==========
/** 表格行选择变更：同步选中行到 `selectedRows` */
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// ========== 初始化 ==========
// 组件挂载时初始化数据：拉取列表与统计
onMounted(async () => {
  // 同时获取客户列表、律师列表和案件列表
  await Promise.all([fetchClientList(), fetchLawyerList(), fetchCaseList()])
})
</script>

<template>
  <div class="case-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <el-icon class="title-icon"><Document /></el-icon>
          案件信息管理
        </h1>
        <p class="page-description">管理所有案件信息，跟踪案件进展，提高办案效率</p>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <el-card 
        v-for="card in statCards" 
        :key="card.key" 
        class="stat-card" 
        shadow="hover"
      >
        <div class="stat-content">
          <div class="stat-icon" :style="{ backgroundColor: card.bgColor, color: card.color }">
            <el-icon>
              <component :is="card.icon" />
            </el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats[card.key] }}</div>
            <div class="stat-label">{{ card.label }}</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 搜索和操作区域 -->
    <el-card class="search-card" shadow="never">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增案件
          </el-button>
          <el-button 
            type="danger" 
            :disabled="selectedRows.length === 0"
            @click="handleBatchDelete"
          >
            <el-icon><Delete /></el-icon>
            批量删除
          </el-button>
          <el-button 
            type="success" 
            :loading="exportLoading"
            @click="handleExport"
          >
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
        </div>
        
        <div class="toolbar-right">
          <el-button 
            type="info" 
            @click="showAdvancedSearch = !showAdvancedSearch"
          >
            <el-icon><Filter /></el-icon>
            {{ showAdvancedSearch ? '收起高级搜索' : '展开高级搜索' }}
          </el-button>
          <el-button 
            type="default" 
            @click="handleReset"
          >
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </div>
      </div>

      <!-- 基础搜索表单 -->
      <el-form
        :model="searchForm"
        inline
        class="search-form"
        @submit.prevent="handleSearch"
      >
        <el-form-item label="案件名称">
          <el-input
            v-model="searchForm.caseName"
            placeholder="请输入案件名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="案件类型">
          <el-select
            v-model="searchForm.caseType"
            placeholder="请选择案件类型"
            filterable
            clearable
          >
            <el-option label="刑事案件" :value="1" />
            <el-option label="民事案件" :value="2" />
            <el-option label="行政案件" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户姓名">
          <el-select
            v-model="searchForm.clientName"
            placeholder="请选择客户"
            filterable
            clearable
          >
            <el-option
              v-for="client in clientList"
              :key="client.id"
              :label="client.name"
              :value="client.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="律师姓名">
          <el-select
            v-model="searchForm.lawyerName"
            placeholder="请选择律师"
            filterable
            clearable
          >
            <el-option
              v-for="lawyer in lawyerList"
              :key="lawyer.id"
              :label="lawyer.name"
              :value="lawyer.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="handleSearch"
          >
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 高级搜索表单 -->
      <el-form
        v-if="showAdvancedSearch"
        :model="searchForm"
        inline
        class="advanced-search-form"
      >
        <el-form-item label="案件状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择案件状态"
            clearable
          >
            <el-option
              v-for="item in getStatusOptions()"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="是否结案">
          <el-select
            v-model="searchForm.isFinal"
            placeholder="请选择是否结案"
            clearable
          >
            <el-option label="已结案" :value="1" />
            <el-option label="未结案" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select
            v-model="searchForm.auditStatus"
            placeholder="请选择审核状态"
            clearable
          >
            <el-option label="未审核" :value="0" />
            <el-option label="已审核并通过" :value="1" />
            <el-option label="已审核但未通过" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否委托">
          <el-select
            v-model="searchForm.isEntrust"
            placeholder="请选择是否委托"
            clearable
          >
            <el-option label="未委托" value="0" />
            <el-option label="已委托" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 案件列表 -->
    <el-card class="case-list-card" shadow="never">
      <el-table
        v-loading="loading"
        :data="caseList"
        border
        stripe
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="caseName" label="案件名称" min-width="180" />
        <el-table-column prop="caseTypeName" label="案件类型" min-width="100" />
        <el-table-column prop="clientName" label="客户姓名" min-width="120" />
        <el-table-column prop="lawyerName" label="律师姓名" min-width="120" />

        <el-table-column prop="isFinal" label="是否结案" min-width="100">
          <template #default="scope">
            <el-tag :type="scope.row.isFinal === 1 ? 'success' : 'info'">
              {{ scope.row.isFinal === 1 ? '已结案' : '未结案' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="auditStatus" label="审核状态" min-width="120">
          <template #default="scope">
            <el-tag 
              :type="getAuditStatusType(scope.row.auditStatus)"
              class="audit-status-tag"
              size="large"
              effect="light"
            >
              <el-icon v-if="scope.row.auditStatus === 0" class="status-icon">
                <Timer />
              </el-icon>
              <el-icon v-else-if="scope.row.auditStatus === 1" class="status-icon">
                <CircleCheck />
              </el-icon>
              <el-icon v-else-if="scope.row.auditStatus === 2" class="status-icon">
                <CircleClose />
              </el-icon>
              {{ getAuditStatusText(scope.row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isEntrust" label="是否委托" min-width="100">
          <template #default="scope">
            <el-tag :type="scope.row.isEntrust === '1' ? 'success' : 'info'">
              {{ scope.row.isEntrust === '1' ? '已委托' : '未委托' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="200" fixed="right">
          <template #default="scope">
            <el-button-group class="action-buttons">
              <el-button
                type="primary"
                size="small"
                @click="handleView(scope.row)"
                title="查看详情"
              >
                <el-icon><View /></el-icon>
                <span class="btn-text">查看</span>
              </el-button>
              <el-button
                type="warning"
                size="small"
                @click="handleEdit(scope.row)"
                title="编辑案件"
              >
                <el-icon><Edit /></el-icon>
                <span class="btn-text">编辑</span>
              </el-button>
              <el-button
                type="danger"
                size="small"
                @click="handleDelete(scope.row)"
                title="删除案件"
              >
                <el-icon><Delete /></el-icon>
                <span class="btn-text">删除</span>
              </el-button>
            </el-button-group>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页控件 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="PAGE_SIZES"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑案件弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      destroy-on-close
      @close="resetCaseForm"
    >
      <el-form
        ref="formRef"
        :model="caseForm"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="案件名称" prop="caseName">
          <el-input v-model="caseForm.caseName" placeholder="请输入案件名称" />
        </el-form-item>
        <el-form-item label="案件类型" prop="caseType">
          <el-select
            v-model="caseForm.caseType"
            placeholder="请选择案件类型"
            filterable
            clearable
          >
            <el-option label="刑事案件" :value="1" />
            <el-option label="民事案件" :value="2" />
            <el-option label="行政案件" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户姓名" prop="clientId">
          <el-select
            v-model="caseForm.clientId"
            placeholder="请选择客户"
            filterable
            clearable
          >
            <el-option
              v-for="client in clientList"
              :key="client.id"
              :label="client.name"
              :value="client.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="律师姓名">
          <el-select
            v-model="caseForm.lawyerId"
            placeholder="请选择律师"
            filterable
            clearable
          >
            <el-option
              v-for="lawyer in lawyerList"
              :key="lawyer.id"
              :label="lawyer.name"
              :value="lawyer.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="案件状态">
          <el-select v-model="caseForm.caseStatus" placeholder="请选择案件状态">
            <el-option
              v-for="item in getStatusOptions()"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="是否结案">
          <el-select v-model="caseForm.isClosed" placeholder="请选择是否结案">
            <el-option label="未结案" value="0" />
            <el-option label="已结案" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核回复">
          <el-input v-model="caseForm.auditReply" placeholder="请输入审核回复" />
        </el-form-item>
        <el-form-item label="是否委托">
          <el-select v-model="caseForm.isDelegated" placeholder="请选择是否委托">
            <el-option label="未委托" value="0" />
            <el-option label="已委托" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="案件描述">
          <el-input
            v-model="caseForm.caseDesc"
            type="textarea"
            :rows="4"
            placeholder="请输入案件描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 案件详情弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="案件详情"
      width="1000px"
      destroy-on-close
    >
      <el-descriptions
        :column="2"
        border
        class="case-detail"
      >
        <el-descriptions-item label="案件名称">
          {{ currentCase.caseName }}
        </el-descriptions-item>
        <el-descriptions-item label="案件类型">
          {{ currentCase.caseTypeName || currentCase.caseType }}
        </el-descriptions-item>
        <el-descriptions-item label="客户姓名">
          {{ currentCase.clientName }}
        </el-descriptions-item>
        <el-descriptions-item label="律师姓名">
          {{ currentCase.lawyerName }}
        </el-descriptions-item>

        <el-descriptions-item label="是否结案">
          <el-tag :type="currentCase.isFinal === 1 ? 'success' : 'info'">
            {{ currentCase.isFinal === 1 ? '已结案' : '未结案' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核回复">
          {{ (currentCase.auditStatus === 2 && (currentCase.auditResponse || currentCase.auditReply)) ? (currentCase.auditResponse || currentCase.auditReply) : '无' }}
        </el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag 
            :type="getAuditStatusType(currentCase.auditStatus)"
            class="audit-status-tag"
            size="large"
            effect="light"
          >
            <el-icon v-if="currentCase.auditStatus === 0" class="status-icon">
              <Timer />
            </el-icon>
            <el-icon v-else-if="currentCase.auditStatus === 1" class="status-icon">
              <CircleCheck />
            </el-icon>
            <el-icon v-else-if="currentCase.auditStatus === 2" class="status-icon">
              <CircleClose />
            </el-icon>
            {{ getAuditStatusText(currentCase.auditStatus) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="是否委托">
          <el-tag :type="currentCase.isEntrust === '1' ? 'success' : 'info'">
            {{ currentCase.isEntrust === '1' ? '已委托' : '未委托' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(currentCase.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDateTime(currentCase.updateTime) }}</el-descriptions-item>
        <el-descriptions-item label="案件描述" :span="2">
          {{ currentCase.description || currentCase.caseDesc || '无' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<style scoped>
.case-container {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  margin-bottom: 24px;
  
  .header-content {
    .page-title {
      display: flex;
      align-items: center;
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 600;
      color: #1f2937;
      
      .title-icon {
        margin-right: 8px;
        color: #409eff;
      }
    }
    
    .page-description {
      margin: 0;
      color: #6b7280;
      font-size: 14px;
    }
  }
}

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
  
  @media (max-width: 1400px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
  
  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;
      
      .stat-icon {
        font-size: 24px;
        margin-right: 16px;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .stat-info {
        .stat-number {
          font-size: 24px;
          font-weight: 600;
          margin-bottom: 4px;
        }
        
        .stat-label {
          font-size: 14px;
          color: #6b7280;
        }
      }
    }
  }
}

/* 搜索卡片 */
.search-card {
  margin-bottom: 24px;
  padding: 16px;
  
  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    
    @media (max-width: 768px) {
      flex-direction: column;
      gap: 16px;
      align-items: flex-start;
    }
    
    .search-form {
      margin: 0;
    }
  }
  
  .advanced-search-form {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #e5e7eb;
  }
}

/* 案件列表 */
.case-list-card {
  padding: 16px;
  
  .pagination-container {
    margin-top: 20px;
    text-align: right;
  }
}

/* 操作按钮组 */
.action-buttons {
  display: flex;
  gap: 4px;
  
  .el-button {
    min-width: 60px;
    padding: 8px 12px;
    
    .btn-text {
      margin-left: 4px;
    }
  }
  
  /* 响应式处理 */
  @media (max-width: 768px) {
    .btn-text {
      display: none;
    }
    
    .el-button {
      min-width: 40px;
      padding: 8px;
      
      .el-icon {
        margin: 0;
      }
    }
  }
}

/* 案件详情 */
.case-detail {
  :deep(.el-descriptions) {
    .el-descriptions-item__label {
      width: 120px;
      font-weight: 600;
      flex-shrink: 0;
    }

    .el-descriptions-item__content {
      word-break: break-word;
      word-wrap: break-word;
      overflow-wrap: break-word;
      white-space: pre-wrap;
    }
  }
}

/* 审核状态标签样式 */
.audit-status-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }
  
  .status-icon {
    font-size: 14px;
  }
}
</style>