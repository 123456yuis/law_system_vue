import Calendar from '@/components/Calendar.vue'
import CaseCategory from '@/views/cases/CaseCategory.vue'
import CaseList from '@/views/cases/CaseList.vue'
import ClientList from '@/views/client/ClientList.vue'
import ClientAppointment from '@/views/client/ClientAppointment.vue'
import ClientReview from '@/views/client/ClientReview.vue'
import ForumList from '@/views/forum/ForumList.vue'
import ForumDetail from '@/views/forum/ForumDetail.vue'
import LawerList from '@/views/lawer/LawerList.vue'
import LawerRecruit from '@/views/lawer/LawerRecruit.vue'
import Statistic from '@/views/statistic/Statistic.vue'
import { useEmployeeStore } from '@/stores'
import Announcement from '@/views/announcement/Announcement.vue'
import LayOutContainer from '@/views/layout/LayOutContainer.vue'
import Login from '@/views/user/Login.vue'
import UserProfile from '@/views/user/UserProfile.vue'
import UserAvatar from '@/views/user/UserAvatar.vue'
import UserPassword from '@/views/user/UserPassword.vue'

import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      //默认页面
      path:'/',
      component:LayOutContainer,
      redirect: '/first',
      children:[
        {
          path:'first',
          component:Announcement
        },
        {
          path:'lawer/list',
          component:LawerList
        },
        {
          path:'case/list',
          component:CaseList
        },
        {
          path:'case/category',
          component:CaseCategory
        },
        {
          path:'lawer/recruit',
          component:LawerRecruit
        },
        {
          path:'forum',
          component:ForumList
        },
        {
          path:'forum/detail/:id',
          component:ForumDetail
        },
        {
          path:'client/list',
          component:ClientList
        },
        {
          path:'client/appointment',
          component:ClientAppointment
        },
        {
          path:'client/review',
          component:ClientReview
        },
        {
          path:'statistic',
          component:Statistic
        },

        {
          path:'user/profile',
          component:UserProfile
        },
        {
          path:'user/avatar',
          component:UserAvatar
        },
        {
          path:'user/password',
          component:UserPassword
        }
      ]
    },
    {
      path:'/login',
      component:Login
    },
  ],
})
//登陆访问拦截=>默认直接放行，根据返回值放行还是拦截
router.beforeEach((to)=>{
  //如果没有token且访问的是非登录页，拦截到登录，其他情况正常放行
  const employeeStore=useEmployeeStore()
  if(!employeeStore.token&&to.path!=='/login') return 'login'
})
export default router
