/**
 * 案件数据映射工具
 * 用于前后端数据字段转换
 */

// 后端字段到前端字段的映射（支持一对多映射）
const backendToFrontendMap = {
  'id': ['id'],
  'name': ['caseName'],
  'category': ['caseType'],
  'clientId': ['clientId'],
  'Description': ['description'],
  'description': ['description'], // 添加小写版本
  'caseDesc': ['description'],    // 添加 caseDesc 映射到 description
  'lawerId': ['lawyerId'], // 修正：后端字段是 lawerId（小写l）
  'LawerId': ['lawyerId'], // 保留大写版本兼容性
  'auditStatus': ['auditStatus', 'caseStatus'], // 同时映射到 auditStatus 和 caseStatus
  'createTime': ['createTime'],
  'auditResponse': ['auditResponse', 'auditReply'], // 同时映射到 auditResponse 和 auditReply
  'isFinal': ['isFinal', 'isClosed'], // 同时映射到 isFinal 和 isClosed
  'isEntrust': ['isEntrust', 'isDelegated'], // 同时映射到 isEntrust 和 isDelegated
};

// 前端字段到后端字段的映射
const frontendToBackendMap = {
  'id': 'id',
  'caseName': 'name',
  'caseType': 'category',
  'clientId': 'clientId',
  'description': 'Description',
  'caseDesc': 'Description', // 添加 caseDesc 映射到 Description
  'lawyerId': 'LawerId',
  'status': 'auditStatus',
  'caseStatus': 'auditStatus', // 添加 caseStatus 映射到 auditStatus
  'createTime': 'createTime',
  'auditResponse': 'auditResponse',
  'auditReply': 'auditResponse', // 添加 auditReply 映射到 auditResponse
  'isFinal': 'isFinal',
  'isClosed': 'isFinal', // 添加 isClosed 映射到 isFinal
  'isEntrust': 'isEntrust',
  'isDelegated': 'isEntrust' // 添加 isDelegated 映射到 isEntrust
};

// 状态映射
const statusMapping = {
  // 后端状态 -> 前端状态
  0: 'pending',      // 待审核
  1: 'inProgress',   // 审核中
  2: 'completed',    // 已完成
  3: 'cancelled',    // 已取消
  
  // 前端状态 -> 后端状态
  'pending': 0,
  'inProgress': 1,
  'completed': 2,
  'cancelled': 3
};

// 案件类型映射
const caseTypeMapping = {
  // 后端类型 -> 前端显示
  1: '刑事案件',
  2: '民事案件',
  3: '行政案件',
  
  // 前端显示 -> 后端类型
  '刑事案件': 1,
  '民事案件': 2,
  '行政案件': 3,
};

// 优先级映射（前端使用）
const priorityMapping = {
  'low': '低',
  'normal': '普通',
  'high': '高',
  'urgent': '紧急'
};

/**
 * 将后端数据转换为前端显示格式
 * @param {Object} backendData 后端返回的案件数据
 * @returns {Object} 前端格式的案件数据
 */
export function mapBackendToFrontend(backendData) {
  if (!backendData) return null;
  
  const frontendData = {};
  
  // 映射基本字段（支持一对多映射）
  Object.keys(backendToFrontendMap).forEach(backendKey => {
    const frontendKeys = backendToFrontendMap[backendKey];
    if (backendData[backendKey] !== undefined) {
      // 如果 frontendKeys 是数组，则映射到多个前端字段
      if (Array.isArray(frontendKeys)) {
        frontendKeys.forEach(frontendKey => {
          frontendData[frontendKey] = backendData[backendKey];
        });
      } else {
        // 如果是字符串，则映射到单个前端字段
        frontendData[frontendKeys] = backendData[backendKey];
      }
    }
  });
  
  // 特殊字段处理
  // 状态映射
  if (backendData.auditStatus !== undefined) {
    frontendData.status = statusMapping[backendData.auditStatus] || 'pending';
    // auditStatus字段已经通过基本映射保留
  }
  
  // 案件类型映射
  if (backendData.category !== undefined) {
    frontendData.caseType = caseTypeMapping[backendData.category] || '未知类型';
    frontendData.categoryValue = backendData.category; // 保留原始值
  }
  
  // 添加模拟字段（因为后端没有这些字段） 
  if (!frontendData.caseNumber) { 
    frontendData.caseNumber = `CASE${String(backendData.id || '').padStart(6, '0')}`; 
  } 
  
  if (!frontendData.clientName) { 
    frontendData.clientName = `客户${frontendData.clientId || '未知'}`; 
  } 
  
  if (!frontendData.lawyerName) { 
    frontendData.lawyerName = `律师${frontendData.lawyerId || '未知'}`; 
  }
  
  // 确保 lawyerId 原始值被保留
  if (backendData.LawerId !== undefined && frontendData.lawyerId === undefined) {
    frontendData.lawyerId = backendData.LawerId;
  }
  
  if (!frontendData.priority) {
    frontendData.priority = 'normal';
  }
  
  // 处理更新时间
  if (!frontendData.updateTime) {
    frontendData.updateTime = frontendData.createTime || new Date().toLocaleString();
  } else {
    // 格式化更新时间 - 支持多种格式
    try {
      let date;
      
      // 处理数组格式的时间 [年, 月, 日, 时, 分, 秒]
      if (Array.isArray(frontendData.updateTime)) {
        const [year, month, day, hour, minute, second] = frontendData.updateTime;
        date = new Date(year, month - 1, day, hour, minute, second);
      }
      // 处理字符串格式的时间
      else if (typeof frontendData.updateTime === 'string') {
        date = new Date(frontendData.updateTime);
      }
      // 处理数字时间戳
      else if (typeof frontendData.updateTime === 'number') {
        date = new Date(frontendData.updateTime);
      }
      
      if (date && !isNaN(date.getTime())) {
        // 格式化为：YYYY-MM-DD HH:mm:ss
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        frontendData.updateTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      }
    } catch (e) {
      // 保持原样
    }
  }
  
  // 格式化时间 - 支持多种格式
  if (frontendData.createTime) {
    try {
      let date;
      
      // 处理数组格式的时间 [年, 月, 日, 时, 分, 秒]
      if (Array.isArray(frontendData.createTime)) {
        const [year, month, day, hour, minute, second] = frontendData.createTime;
        date = new Date(year, month - 1, day, hour, minute, second);
      }
      // 处理字符串格式的时间
      else if (typeof frontendData.createTime === 'string') {
        date = new Date(frontendData.createTime);
      }
      // 处理数字时间戳
      else if (typeof frontendData.createTime === 'number') {
        date = new Date(frontendData.createTime);
      }
      
      if (date && !isNaN(date.getTime())) {
        // 格式化为：YYYY-MM-DD HH:mm:ss
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        frontendData.createTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      }
    } catch (e) {
      // 保持原样
    }
  }
  
  return frontendData;
}

/**
 * 将前端数据转换为后端API格式
 * @param {Object} frontendData 前端格式的案件数据
 * @returns {Object} 后端API格式的案件数据
 */
export function mapFrontendToBackend(frontendData) {
  if (!frontendData) return null;
  
  const backendData = {};
  
  // 映射基本字段
  Object.keys(frontendToBackendMap).forEach(frontendKey => {
    const backendKey = frontendToBackendMap[frontendKey];
    if (frontendData[frontendKey] !== undefined) {
      backendData[backendKey] = frontendData[frontendKey];
    }
  });
  
  // 特殊字段处理
  // 状态映射
  if (frontendData.status !== undefined) {
    backendData.auditStatus = statusMapping[frontendData.status] !== undefined 
      ? statusMapping[frontendData.status] 
      : 0;
  }
  
  // 案件类型映射
  if (frontendData.caseType !== undefined) {
    // 如果 caseType 是字符串，尝试映射到数字
    if (typeof frontendData.caseType === 'string') {
      backendData.category = caseTypeMapping[frontendData.caseType] !== undefined
        ? caseTypeMapping[frontendData.caseType]
        : 1;
    } else {
      // 如果是数字，直接使用
      backendData.category = frontendData.caseType;
    }
  }
  
  // 如果前端有categoryValue，优先使用
  if (frontendData.categoryValue !== undefined) {
    backendData.category = frontendData.categoryValue;
  }
  
  return backendData;
}

/**
 * 转换案件列表数据
 * @param {Array} backendList 后端返回的案件列表
 * @returns {Array} 前端格式的案件列表
 */
export function mapCaseList(backendList) {
  if (!Array.isArray(backendList)) return [];
  return backendList.map(mapBackendToFrontend);
}

/**
 * 获取状态显示文本
 * @param {string|number} status 状态值
 * @returns {string} 状态显示文本
 */
export function getStatusText(status) {
  if (typeof status === 'number') {
    const frontendStatus = statusMapping[status];
    return getStatusText(frontendStatus);
  }
  
  const statusTextMap = {
    'pending': '待处理',
    'inProgress': '处理中',
    'completed': '已完成',
    'cancelled': '已取消'
  };
  
  return statusTextMap[status] || '未知';
}

/**
 * 获取状态类型（用于Element Plus标签）
 * @param {string|number} status 状态值
 * @returns {string} 标签类型
 */
export function getStatusType(status) {
  if (typeof status === 'number') {
    const frontendStatus = statusMapping[status];
    return getStatusType(frontendStatus);
  }
  
  const statusTypeMap = {
    'pending': 'warning',
    'inProgress': 'primary',
    'completed': 'success',
    'cancelled': 'danger'
  };
  
  return statusTypeMap[status] || 'info';
}

/**
 * 获取案件类型选项
 * @returns {Array} 案件类型选项数组
 */
export function getCaseTypeOptions() {
  return [
    { label: '刑事案件', value: 1 },
    { label: '民事案件', value: 2 },
    { label: '行政案件', value: 3 }
  ];
}

/**
 * 获取状态选项
 * @returns {Array} 状态选项数组
 */
export function getStatusOptions() {
  return [
    { label: '未审核', value: 0 },
    { label: '已审核并通过', value: 1 },
    { label: '已审核但由于某种原因未通过', value: 2 }
  ];
}

/**
 * 获取优先级选项
 * @returns {Array} 优先级选项数组
 */
export function getPriorityOptions() {
  return [
    { label: '低', value: 'low' },
    { label: '普通', value: 'normal' },
    { label: '高', value: 'high' },
    { label: '紧急', value: 'urgent' }
  ];
}

/**
 * 获取优先级文本
 * @param {string} priority 优先级值
 * @returns {string} 优先级显示文本
 */
export function getPriorityText(priority) {
  return priorityMapping[priority] || '未知';
}

/**
 * 获取优先级类型（用于Element Plus标签）
 * @param {string} priority 优先级值
 * @returns {string} 标签类型
 */
export function getPriorityType(priority) {
  const priorityTypeMap = {
    'low': 'info',
    'normal': 'primary',
    'high': 'warning',
    'urgent': 'danger'
  };
  
  return priorityTypeMap[priority] || 'info';
}

/**
 * 格式化日期时间显示
 * @param {any} dateTimeData 日期时间数据
 * @returns {string} 格式化后的日期时间字符串
 */
export function formatDateTime(dateTimeData) {
  if (!dateTimeData) return '';
  
  // 如果已经是格式化好的字符串，直接返回
  if (typeof dateTimeData === 'string') {
    // 检查是否已经是 YYYY-MM-DD HH:mm:ss 格式
    const dateTimeRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
    if (dateTimeRegex.test(dateTimeData)) {
      return dateTimeData;
    }
    
    // 检查是否已经是 YYYY-MM-DD 格式
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (dateRegex.test(dateTimeData)) {
      return dateTimeData + ' 00:00:00';
    }
    
    // 检查是否已经是 ISO 格式（包含 T）
    const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
    if (isoRegex.test(dateTimeData)) {
      // 将 ISO 格式转换为 YYYY-MM-DD HH:mm:ss
      const date = new Date(dateTimeData);
      if (!isNaN(date.getTime())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      }
    }
  }
  
  try {
    let date;
    
    // 处理数组格式的时间 [年, 月, 日, 时, 分, 秒]
    if (Array.isArray(dateTimeData)) {
      const [year, month, day, hour = 0, minute = 0, second = 0] = dateTimeData;
      date = new Date(year, month - 1, day, hour, minute, second);
    }
    // 处理字符串格式的时间
    else if (typeof dateTimeData === 'string') {
      // 尝试解析字符串
      date = new Date(dateTimeData);
      
      // 如果解析失败，尝试其他格式
      if (isNaN(date.getTime())) {
        // 尝试解析中文日期格式
        const chineseMatch = dateTimeData.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
        if (chineseMatch) {
          const [, year, month, day] = chineseMatch;
          date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        }
      }
    }
    // 处理数字时间戳
    else if (typeof dateTimeData === 'number') {
      date = new Date(dateTimeData);
    } else {
      return String(dateTimeData); // 如果是其他格式，转换为字符串
    }
    
    if (isNaN(date.getTime())) {
      return String(dateTimeData); // 如果不是有效日期，返回原字符串
    }
    
    // 格式化为：YYYY-MM-DD HH:mm:ss
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch (error) {
    return String(dateTimeData); // 如果格式化失败，返回原字符串
  }
}

/**
 * 获取审核状态文本
 * @param {number} auditStatus 审核状态值
 * @returns {string} 审核状态显示文本
 */
export function getAuditStatusText(auditStatus) {
  if (auditStatus === undefined || auditStatus === null) return '未知';
  
  const auditStatusMap = {
    0: '未审核',
    1: '已审核并通过',
    2: '已审核但由于某种原因未通过'
  };
  
  return auditStatusMap[auditStatus] || '未知';
}

/**
 * 获取审核状态标签类型
 * @param {number} auditStatus 审核状态值
 * @returns {string} 标签类型
 */
export function getAuditStatusType(auditStatus) {
  if (auditStatus === undefined || auditStatus === null) return 'info';
  
  const auditStatusTypeMap = {
    0: 'primary',    // 未审核 - 蓝色
    1: 'success',    // 已审核并通过 - 绿色
    2: 'warning'     // 已审核但由于某种原因未通过 - 橙色
  };
  
  return auditStatusTypeMap[auditStatus] || 'info';
}

/**
 * 获取审核状态选项
 * @returns {Array} 审核状态选项数组
 */
export function getAuditStatusOptions() {
  return [
    { label: '未审核', value: 0 },
    { label: '已审核并通过', value: 1 },
    { label: '已审核但由于某种原因未通过', value: 2 }
  ];
}

export default {
  mapBackendToFrontend,
  mapFrontendToBackend,
  mapCaseList,
  getStatusText,
  getStatusType,
  getCaseTypeOptions,
  getStatusOptions,
  getPriorityOptions,
  getPriorityText,
  getPriorityType,
  formatDateTime,
  getAuditStatusText,
  getAuditStatusType,
  getAuditStatusOptions
};
