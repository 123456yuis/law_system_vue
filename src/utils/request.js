import axios from 'axios'
import {useEmployeeStore} from '@/stores/modules/employee'
import {useLawyerStore} from '@/stores/modules/lawyer'
const baseURL = '/api'
import { ElMessage } from 'element-plus'
import router from '@/router'
const instance = axios.create({
  // TODO 1. 基础地址，超时时间
  baseURL,
  timeout:10000
})

//请求拦截器
instance.interceptors.request.use(
  (config) => {
    const employeeStore=useEmployeeStore()
    const lawyerStore=useLawyerStore()
    
    if((config.url?.startsWith('/lawyer') || config.url?.startsWith('/lawer') || config.url?.startsWith('/client') || config.url?.startsWith('/forum')) && lawyerStore.token){
        config.headers.token=lawyerStore.token
    }else if(employeeStore.token){
        config.headers.token=employeeStore.token
    }
    return config
  },
  (err) => Promise.reject(err)
)

//响应拦截器
instance.interceptors.response.use(
  (res) => {
    // TODO 3. 处理业务失败
    // TODO 4. 摘取核心响应数据
    
    // 支持两种成功状态码：1 或 200
    if ((res.data.code == 1 || res.data.code === 200) && res.status == 200) {
        return res
    }
    // 检查是否需要显示错误信息
    if (res.config.headers?.showError !== false) {
      //处理业务失败
      ElMessage.error(res.data.msg||'服务异常')
    }
    return Promise.reject(res.data)
  },
  (err) => {
    // TODO 5. 处理401错误
    if(err.response?.status===401){
        router.push('/login')
        return Promise.reject(err)
    }
    // 检查是否需要显示错误信息
    if (err.config?.headers?.showError !== false) {
      console.log(err);
      ElMessage.error(/*err.data.msg||*/'服务异常')
    }
    return Promise.reject(err)
  }
)

export default instance
export {baseURL}