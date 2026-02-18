<template>
  <el-dialog
  v-model="dialogVisible"
  title="法律知识问答"
  width="600px"
  :close-on-click-modal="false"
>
    <div class="dialog-header">
      <div class="avatar-container">
        <el-avatar size="60" :src="avatarUrl" />
      </div>
      <div class="header-info">
        <h3>智能法律助手</h3>
        <p>有什么法律问题可以随时咨询我</p>
      </div>
    </div>
    <div class="legal-chat">
      <div class="chat-container">
        <div class="chat-messages" ref="chatMessages">
          <div 
            v-for="(message, index) in messages" 
            :key="index" 
            :class="['message', message.role]"
          >
            <div class="message-content">
              <div class="message-avatar">
                <el-icon v-if="message.role === 'user'">
                  <User />
                </el-icon>
                <el-icon v-else>
                  <MagicStick />
                </el-icon>
              </div>
              <div class="message-text">{{ message.content }}</div>
            </div>
          </div>
          <div v-if="loading" class="message assistant">
            <div class="message-content">
              <div class="message-avatar">
                <el-icon>
                  <MagicStick />
                </el-icon>
              </div>
              <div class="message-text loading">
                <el-icon class="is-loading">
                  <Loading />
                </el-icon>
                正在思考中...
              </div>
            </div>
          </div>
        </div>
        <div class="chat-input">
          <el-input
            v-model="inputMessage"
            type="textarea"
            :rows="3"
            placeholder="请输入您的法律问题..."
            @keyup.ctrl.enter="sendMessage"
          />
          <div class="input-actions">
            <el-button @click="sendMessage" type="primary" :loading="loading">
              发送
            </el-button>
            <el-button @click="clearHistory" :disabled="messages.length === 0">
              清空历史
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, nextTick, defineProps, defineEmits, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { User, MagicStick, Loading } from '@element-plus/icons-vue'
import { aiChat } from '@/api/ai'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const dialogVisible = ref(props.modelValue)
const avatarUrl = ref('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20legal%20assistant%20avatar%2C%20friendly%20face%2C%20blue%20background%2C%20cartoon%20style&image_size=square')

// 监听props变化
watch(() => props.modelValue, (newValue) => {
  dialogVisible.value = newValue
})

// 监听dialogVisible变化，通知父组件
watch(dialogVisible, (newValue) => {
  emit('update:modelValue', newValue)
})

const messages = ref([])
const inputMessage = ref('')
const loading = ref(false)
const chatMessages = ref(null)
const memoryId = ref(Date.now().toString())

const sendMessage = async () => {
  if (!inputMessage.value.trim()) {
    ElMessage.warning('请输入问题')
    return
  }

  const userMessage = inputMessage.value
  messages.value.push({
    role: 'user',
    content: userMessage
  })

  inputMessage.value = ''
  loading.value = true

  try {
    // 先添加一个空的助手消息，用于流式填充
    const assistantIndex = messages.value.length
    messages.value.push({
      role: 'assistant',
      content: ''
    })
    scrollToBottom()

    // 调用后端API获取AI流式回复
    const response = await aiChat(userMessage, memoryId.value)
    
    // 处理流式响应
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let accumulatedContent = ''
    
    while (true) {
      const { done, value } = await reader.read()
      
      if (done) {
        break
      }
      
      // 解码数据块
      const chunk = decoder.decode(value, { stream: true })
      accumulatedContent += chunk
      
      // 更新消息内容
      messages.value[assistantIndex].content = accumulatedContent
      scrollToBottom()
    }
    
    // 如果最终内容为空，显示默认消息
    if (!accumulatedContent) {
      messages.value[assistantIndex].content = '抱歉，我无法理解您的问题，请尝试重新表述。'
    }
  } catch (error) {
    console.error('AI对话失败:', error)
    ElMessage.error('AI对话失败，请稍后重试')
    
    // 如果出错，移除最后一个助手消息
    if (messages.value.length > 0 && messages.value[messages.value.length - 1].role === 'assistant') {
      messages.value.pop()
    }
  } finally {
    loading.value = false
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (chatMessages.value) {
      chatMessages.value.scrollTop = chatMessages.value.scrollHeight
    }
  })
}

const clearHistory = () => {
  messages.value = []
  memoryId.value = Date.now().toString()
  ElMessage.success('历史记录已清空')
}
</script>

<style lang="scss" scoped>
/* 使用:deep确保样式能够正确覆盖Element Plus的默认样式 */
:deep(.el-dialog__wrapper) {
  display: flex !important;
  justify-content: flex-end !important;
  align-items: flex-end !important;
  padding: 20px !important;
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  background: rgba(0, 0, 0, 0.1) !important;
  z-index: 9999 !important;
}

:deep(.el-dialog) {
  position: relative !important;
  margin: 0 !important;
  transform: none !important;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15) !important;
  border-radius: 16px !important;
  overflow: hidden !important;
  z-index: 10000 !important;
}

:deep(.el-dialog__header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  border-radius: 16px 16px 0 0;
}

:deep(.el-dialog__title) {
  color: white;
  font-size: 18px;
  font-weight: 600;
}

:deep(.el-dialog__close) {
  color: white;
}

/* 确保在小屏幕上也能正确显示 */
@media (max-width: 768px) {
  :deep(.el-dialog) {
    width: 90% !important;
    max-width: 500px !important;
  }
}

.dialog-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  .avatar-container {
    flex-shrink: 0;
  }

  .header-info {
    flex: 1;

    h3 {
      margin: 0 0 8px 0;
      font-size: 18px;
      font-weight: 600;
      color: #2c3e50;
    }

    p {
      margin: 0;
      font-size: 14px;
      color: #7f8c8d;
    }
  }
}

.legal-chat {
  .chat-container {
    display: flex;
    flex-direction: column;
    height: 500px;
  }

  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    background: #f8f9fa;
    border-radius: 12px;
    margin-bottom: 20px;

    .message {
      margin-bottom: 20px;

      &.user {
        .message-content {
          flex-direction: row-reverse;

          .message-text {
            background: #667eea;
            color: white;
            border-radius: 18px 18px 6px 18px;
            box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
          }

          .message-avatar {
            background: #667eea;
            color: white;
          }
        }
      }

      &.assistant {
        .message-content {
          .message-text {
            background: white;
            color: #2c3e50;
            border-radius: 18px 18px 18px 6px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          }

          .message-avatar {
            background: #764ba2;
            color: white;
          }
        }
      }

      .message-content {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        max-width: 80%;

        .message-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          flex-shrink: 0;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .message-text {
          padding: 16px 20px;
          line-height: 1.6;
          word-wrap: break-word;
          font-size: 14px;

          &.loading {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #7f8c8d;
          }
        }
      }
    }
  }

  .chat-input {
    background: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);

    .input-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 12px;

      .el-button {
        border-radius: 20px;
        padding: 8px 20px;
      }
    }

    .el-textarea {
      border-radius: 12px;
      overflow: hidden;

      textarea {
        border-radius: 12px;
        resize: none;
      }
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.avatar-container {
  animation: pulse 2s ease-in-out infinite;
}
</style>
