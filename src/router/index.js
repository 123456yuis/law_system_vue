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
import { useLawyerStore } from '@/stores/modules/lawyer'
import Announcement from '@/views/announcement/Announcement.vue'
import LayOutContainer from '@/views/layout/LayOutContainer.vue'
import LayOutContainerLawyer from '@/views/layout/LayOutContainerLawyer.vue'
import Login from '@/views/user/Login.vue'
import UserProfile from '@/views/user/UserProfile.vue'
import UserAvatar from '@/views/user/UserAvatar.vue'
import UserPassword from '@/views/user/UserPassword.vue'
import LawyerCaseList from '@/views/lawer/LawyerCaseList.vue'
import LawyerClientList from '@/views/lawer/LawyerClientList.vue'
import LawyerAppointmentList from '@/views/lawer/LawyerAppointmentList.vue'
import LawyerForumList from '@/views/lawer/LawyerForumList.vue'
import LawyerProfile from '@/views/lawer/LawyerProfile.vue'
import LawyerAvatar from '@/views/lawer/LawyerAvatar.vue'
import LawyerPassword from '@/views/lawer/LawyerPassword.vue'

import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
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
      path:'/lawyer',
      component:LayOutContainerLawyer,
      redirect: '/lawyer/case/my',
      children:[
        {
          path:'case/my',
          component:LawyerCaseList
        },
        {
          path:'client/list',
          component:LawyerClientList
        },
        {
          path:'appointment/list',
          component:LawyerAppointmentList
        },
        {
          path:'forum',
          component:LawyerForumList
        },
        {
          path:'forum/detail/:id',
          component:ForumDetail
        },
        {
          path:'user/profile',
          component:LawyerProfile
        },
        {
          path:'user/avatar',
          component:LawyerAvatar
        },
        {
          path:'user/password',
          component:LawyerPassword
        }
      ]
    },
    {
      path:'/login',
      component:Login
    },
  ],
})
router.beforeEach((to)=>{
  const employeeStore=useEmployeeStore()
  const lawyerStore=useLawyerStore()
  if(to.path.startsWith('/lawyer')){
    if(!lawyerStore.token&&to.path!=='/login') return '/login'
  }else{
    if(!employeeStore.token&&to.path!=='/login') return '/login'
  }
})
export default router
