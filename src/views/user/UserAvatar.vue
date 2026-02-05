<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useEmployeeStore } from '@/stores/modules/employee'
import { 
  Upload, 
  Picture, 
  Delete,
  Refresh,
  Check,
  Camera,
  User,
  Plus
} from '@element-plus/icons-vue'

const employeeStore = useEmployeeStore()

// 当前头像
const currentAvatar = ref('/src/assets/login2.png')
const previewAvatar = ref('')
const uploadRef = ref()
const loading = ref(false)

// 预设头像列表
const presetAvatars = [
  '/src/assets/login2.png',
  '/src/assets/login_law.jpeg',
  'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
  'https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png',
  'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
  'https://cube.elemecdn.com/6/94/4d3ea53c084bad6931a56d5158a48png.png',
  'https://cube.elemecdn.com/a/3f/3302e58f9a181d2509f3dc0fa68b0jpeg.jpeg',
  'https://cube.elemecdn.com/7/a0/48a3732afa82608e44aa7e3d9bfd5jpeg.jpeg'
]

// 上传配置
const uploadConfig = reactive({
  action: '#',
  listType: 'picture-card',
  autoUpload: false,
  accept: 'image/*',
  limit: 1,
  fileList: []
})

// 裁剪配置
const cropperConfig = reactive({
  visible: false,
  src: '',
  option: {
    img: '',
    outputSize: 1,
    outputType: 'jpeg',
    canScale: true,
    autoCrop: true,
    autoCropWidth: 200,
    autoCropHeight: 200,
    fixedBox: true,
    fixed: true,
    fixedNumber: [1, 1],
    full: false,
    canMoveBox: true,
    original: false,
    centerBox: false,
    infoTrue: true,
    high: true
  }
})

// 选择预设头像
const selectPresetAvatar = (avatar) => {
  previewAvatar.value = avatar
  ElMessage.success('头像预览已更新')
}

// 文件上传前的钩子
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('上传头像图片大小不能超过 2MB!')
    return false
  }

  // 读取文件并显示预览
  const reader = new FileReader()
  reader.onload = (e) => {
    previewAvatar.value = e.target.result
    cropperConfig.src = e.target.result
    cropperConfig.option.img = e.target.result
  }
  reader.readAsDataURL(file)
  
  return false // 阻止自动上传
}

// 文件列表变化
const handleChange = (file, fileList) => {
  uploadConfig.fileList = fileList
}

// 移除文件
const handleRemove = () => {
  previewAvatar.value = ''
  uploadConfig.fileList = []
  ElMessage.info('已移除上传的图片')
}

// 打开裁剪器
const openCropper = () => {
  if (!previewAvatar.value) {
    ElMessage.warning('请先选择或上传一张图片')
    return
  }
  cropperConfig.visible = true
}

// 保存头像
const saveAvatar = async () => {
  if (!previewAvatar.value) {
    ElMessage.warning('请先选择头像')
    return
  }

  try {
    await ElMessageBox.confirm('确定要更换头像吗？', '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    })

    loading.value = true
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // 更新当前头像
    currentAvatar.value = previewAvatar.value
    
    // 更新store中的用户信息
    employeeStore.setEmployee({
      ...employeeStore.employee,
      avatar: previewAvatar.value
    })
    
    ElMessage.success('头像更换成功！')
    
    // 清空预览
    previewAvatar.value = ''
    uploadConfig.fileList = []
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('头像更换失败，请稍后重试')
      console.error('保存失败:', error)
    }
  } finally {
    loading.value = false
  }
}

// 重置头像
const resetAvatar = async () => {
  try {
    await ElMessageBox.confirm('确定要重置为默认头像吗？', '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    currentAvatar.value = '/src/assets/login2.png'
    previewAvatar.value = ''
    uploadConfig.fileList = []
    
    ElMessage.success('已重置为默认头像')
    
  } catch (error) {
    // 用户取消操作
  }
}

// 清空预览
const clearPreview = () => {
  previewAvatar.value = ''
  uploadConfig.fileList = []
  ElMessage.info('已清空预览')
}
</script>

<template>
  <div class="avatar-container">
    <!-- 页面头部 -->
    <div class="avatar-header">
      <div class="header-content">
        <div class="current-avatar-section">
          <el-avatar :size="120" :src="currentAvatar" />
          <div class="avatar-info">
            <h2>当前头像</h2>
            <p class="avatar-desc">个性化您的头像，让别人更容易记住您</p>
          </div>
        </div>
        <div class="preview-section" v-if="previewAvatar">
          <el-avatar :size="120" :src="previewAvatar" />
          <div class="preview-info">
            <h3>预览效果</h3>
            <p>这将是您的新头像</p>
          </div>
        </div>
      </div>
    </div>

    <el-row :gutter="20">
      <!-- 上传头像 -->
      <el-col :span="12">
        <el-card class="upload-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Upload /></el-icon>
              <span class="header-title">上传头像</span>
            </div>
          </template>

          <div class="upload-section">
            <el-upload
              ref="uploadRef"
              v-model:file-list="uploadConfig.fileList"
              :action="uploadConfig.action"
              :list-type="uploadConfig.listType"
              :auto-upload="uploadConfig.autoUpload"
              :accept="uploadConfig.accept"
              :limit="uploadConfig.limit"
              :before-upload="beforeUpload"
              :on-change="handleChange"
              :on-remove="handleRemove"
              class="avatar-uploader"
            >
              <el-icon class="avatar-uploader-icon"><Plus /></el-icon>
              <div class="upload-text">点击上传图片</div>
            </el-upload>

            <div class="upload-tips">
              <el-alert
                title="上传提示"
                type="info"
                :closable="false"
                show-icon
              >
                <ul class="tips-list">
                  <li>支持 JPG、PNG、GIF 格式</li>
                  <li>图片大小不超过 2MB</li>
                  <li>建议尺寸：200x200 像素</li>
                  <li>上传后可进行裁剪调整</li>
                </ul>
              </el-alert>
            </div>

            <div class="upload-actions">
              <el-button 
                type="primary" 
                @click="openCropper"
                :icon="Camera"
                :disabled="!previewAvatar"
              >
                裁剪图片
              </el-button>
              <el-button 
                @click="clearPreview"
                :icon="Delete"
                :disabled="!previewAvatar"
              >
                清空预览
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 预设头像 -->
      <el-col :span="12">
        <el-card class="preset-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><Picture /></el-icon>
              <span class="header-title">预设头像</span>
            </div>
          </template>

          <div class="preset-section">
            <div class="preset-grid">
              <div 
                v-for="(avatar, index) in presetAvatars" 
                :key="index"
                class="preset-item"
                :class="{ 'selected': previewAvatar === avatar }"
                @click="selectPresetAvatar(avatar)"
              >
                <el-avatar :size="80" :src="avatar" />
                <div class="preset-overlay">
                  <el-icon><Check /></el-icon>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 操作按钮 -->
    <div class="action-section">
      <el-card shadow="hover">
        <div class="action-buttons">
          <el-button 
            type="success" 
            size="large"
            @click="saveAvatar"
            :loading="loading"
            :icon="Check"
            :disabled="!previewAvatar"
          >
            保存头像
          </el-button>
          <el-button 
            type="warning" 
            size="large"
            @click="resetAvatar"
            :icon="Refresh"
          >
            重置默认
          </el-button>
          <el-button 
            size="large"
            @click="clearPreview"
            :icon="Delete"
            :disabled="!previewAvatar"
          >
            取消更改
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- 使用指南 -->
    <el-card class="guide-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon"><User /></el-icon>
          <span class="header-title">使用指南</span>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :span="8">
          <div class="guide-item">
            <div class="guide-icon upload-icon">
              <el-icon size="30"><Upload /></el-icon>
            </div>
            <h4>上传图片</h4>
            <p>点击上传区域选择本地图片文件，支持常见的图片格式</p>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="guide-item">
            <div class="guide-icon preset-icon">
              <el-icon size="30"><Picture /></el-icon>
            </div>
            <h4>选择预设</h4>
            <p>从系统提供的预设头像中选择一个您喜欢的头像</p>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="guide-item">
            <div class="guide-icon save-icon">
              <el-icon size="30"><Check /></el-icon>
            </div>
            <h4>保存应用</h4>
            <p>预览满意后点击保存按钮，新头像将立即生效</p>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.avatar-container {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: calc(100vh - 120px);
}

.avatar-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  color: white;
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 40px;
  }
  
  .current-avatar-section,
  .preview-section {
    display: flex;
    align-items: center;
    gap: 20px;
    
    .avatar-info,
    .preview-info {
      h2, h3 {
        margin: 0 0 8px 0;
        font-size: 1.8rem;
        font-weight: 600;
      }
      
      .avatar-desc,
      p {
        margin: 0;
        opacity: 0.9;
        font-size: 1rem;
      }
    }
  }
  
  .preview-section {
    border-left: 2px solid rgba(255,255,255,0.3);
    padding-left: 40px;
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

.upload-card,
.preset-card {
  margin-bottom: 20px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
}

.upload-section {
  .avatar-uploader {
    :deep(.el-upload) {
      border: 2px dashed #d9d9d9;
      border-radius: 12px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: all 0.3s ease;
      width: 200px;
      height: 200px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      
      &:hover {
        border-color: #409eff;
        background-color: #f5f7fa;
      }
    }
    
    .avatar-uploader-icon {
      font-size: 28px;
      color: #8c939d;
      margin-bottom: 10px;
    }
    
    .upload-text {
      color: #8c939d;
      font-size: 14px;
    }
  }
  
  .upload-tips {
    margin: 20px 0;
    
    .tips-list {
      margin: 0;
      padding-left: 20px;
      
      li {
        margin-bottom: 5px;
        color: #606266;
      }
    }
  }
  
  .upload-actions {
    display: flex;
    gap: 10px;
    margin-top: 20px;
  }
}

.preset-section {
  .preset-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 15px;
    
    .preset-item {
      position: relative;
      cursor: pointer;
      border-radius: 12px;
      overflow: hidden;
      transition: all 0.3s ease;
      border: 3px solid transparent;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0,0,0,0.15);
      }
      
      &.selected {
        border-color: #409eff;
        
        .preset-overlay {
          opacity: 1;
        }
      }
      
      .preset-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(64, 158, 255, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s ease;
        
        .el-icon {
          color: white;
          font-size: 24px;
        }
      }
    }
  }
}

.action-section {
  margin: 20px 0;
  
  .action-buttons {
    display: flex;
    justify-content: center;
    gap: 15px;
    padding: 20px;
  }
}

.guide-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
  
  .guide-item {
    text-align: center;
    padding: 20px;
    
    .guide-icon {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 15px;
      color: white;
      
      &.upload-icon {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
      
      &.preset-icon {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }
      
      &.save-icon {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }
    }
    
    h4 {
      color: #303133;
      margin-bottom: 10px;
      font-size: 1.1rem;
    }
    
    p {
      color: #606266;
      line-height: 1.6;
      margin: 0;
    }
  }
}

// Element Plus 组件样式覆盖
:deep(.el-card__header) {
  background: #f8f9fa;
  border-bottom: 1px solid #e4e7ed;
  border-radius: 16px 16px 0 0;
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

:deep(.el-button--warning) {
  background: linear-gradient(135deg, #e6a23c 0%, #f7ba2a 100%);
  border: none;
  border-radius: 8px;
  
  &:hover {
    background: linear-gradient(135deg, #cf9236 0%, #e09e24 100%);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .avatar-header {
    .header-content {
      flex-direction: column;
      gap: 20px;
      text-align: center;
    }
    
    .preview-section {
      border-left: none;
      border-top: 2px solid rgba(255,255,255,0.3);
      padding-left: 0;
      padding-top: 20px;
    }
  }
  
  .preset-grid {
    grid-template-columns: repeat(3, 1fr) !important;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 480px) {
  .preset-grid {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}
</style>
