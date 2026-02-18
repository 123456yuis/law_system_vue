<script setup>
import {
    Management,
    Promotion,
    UserFilled,
    User,
    Crop,
    Histogram,
    EditPen,
    SwitchButton,
    CaretBottom,
    ChatDotSquare
} from '@element-plus/icons-vue'
import "element-plus/theme-chalk/el-loading.css";
import "element-plus/theme-chalk/el-message.css";
import "element-plus/theme-chalk/el-notification.css";
import "element-plus/theme-chalk/el-message-box.css";
import "element-plus/theme-chalk/el-drawer.css";
import { ElMessageBox } from 'element-plus';
import router from '@/router';
import { onMounted, ref, watch } from 'vue'
import { useEmployeeStore } from '@/stores/modules/employee'
import LegalChatDialog from '@/components/LegalChatDialog.vue'
const employeeStore = useEmployeeStore()
const employStore = useEmployeeStore()
const showLegalChat = ref(false)

onMounted(() => {
    employeeStore.getEmployee()
})

//注销
const handleCommand = async (key) => {
    if (key === 'logout') {
        await ElMessageBox.confirm('你确认要进行退出吗?', '温馨提示', {
            type: 'warning',
            confirmButtonText: '确认',
            cancelButtonText: '取消'
        })
        //清除本地数据
        employStore.removeToken()
        employStore.setEmployee({})
        router.push('/login')
    } else if (key === 'profile') {
        router.push('/user/profile')
    } else if (key === 'avatar') {
        router.push('/user/avatar')
    } else if (key === 'password') {
        router.push('/user/password')
    } else {
        router.push('/')
    }
}
</script>
<template>
    <el-container class="layout-container">
        <el-aside width="200px">
            <div class="el-aside__logo"></div>
            <el-menu active-text-color="#ffd04b" background-color="#3d3838" :default-active="$route.path"
                text-color="#fff" router>
                <el-menu-item index="/first">
                    <el-icon>
                        <svg t="1732724150422" class="icon" viewBox="0 0 1026 1024" version="1.1"
                            xmlns="http://www.w3.org/2000/svg" p-id="14549" width="128" height="128">
                            <path
                                d="M115.479782 1024A115.536809 115.536809 0 0 1 0 908.520218V335.284284a115.479782 115.479782 0 0 1 115.536809-115.479782H280.5731L489.805356 10.686299a34.216232 34.216232 0 0 1 7.014328-5.702705 35.470827 35.470827 0 0 1 32.790555-1.710811l1.596758 0.741351 2.566217 1.482704 0.627297 0.399189a38.436234 38.436234 0 0 1 3.991894 3.079461l1.425676 1.311622 209.17523 209.118203h161.899803A115.479782 115.479782 0 0 1 1026.48695 335.284284v573.12188a115.479782 115.479782 0 0 1-115.479782 115.479782z m-41.059478-681.758416v555.899711a50.297861 50.297861 0 0 0 50.354887 50.29786H902.738245a50.297861 50.297861 0 0 0 50.297861-50.29786V342.241584a50.297861 50.297861 0 0 0-50.297861-50.29786H821.18956l50.012725 50.012725a35.470827 35.470827 0 0 1-50.126779 50.126779l-100.139505-100.139504H308.687437L208.547932 392.083228a35.470827 35.470827 0 0 1-50.126779-50.126779l50.012725-50.012725H124.832219a50.297861 50.297861 0 0 0-50.411915 50.29786z m306.349327-122.380055h268.027148L514.783205 85.904982zM263.636065 797.716655a29.254878 29.254878 0 1 1 0-57.027053h499.499955a29.254878 29.254878 0 1 1 0 57.027053z m0-228.108211a29.254878 29.254878 0 1 1 0-57.027053h499.499955a29.254878 29.254878 0 1 1 0 57.027053z"
                                fill="#ffffff" p-id="14550"></path>
                        </svg>
                    </el-icon>
                    <span>公告信息</span>
                </el-menu-item>
                <el-menu-item index="/lawer/list">
                    <el-icon>
                        <svg t="1732717079338" class="icon" viewBox="0 0 1024 1024" version="1.1"
                            xmlns="http://www.w3.org/2000/svg" p-id="6302" width="128" height="128">
                            <path
                                d="M1018.869347 932.659038c-1.125999-12.235984-1.484998-24.522968-2.252997-36.759953-0.358-5.682993-0.511999-11.416985-1.176999-17.049978-1.228998-10.239987-2.918996-20.734973-4.146995-31.17996s-2.201997-22.270971-3.276995-33.380957c-1.433998-15.35998-2.764996-31.23196-4.299995-46.846939a171.976778 171.976778 0 0 0-2.867996-22.988971 83.299893 83.299893 0 0 0-23.75597-38.85995 159.330795 159.330795 0 0 0-46.07994-31.742959c-22.219971-10.239987-45.156942-19.506975-68.093912-28.517963-30.155961-11.877985-60.567922-23.08997-90.877883-34.712955-14.489981-5.529993-28.824963-11.519985-43.416944-16.843978a15.35998 15.35998 0 0 0-20.479974 9.675987c-1.329998 5.785993-2.661997 11.621985-4.249994 17.407978q-18.020977 66.558914-36.247954 133.679827-10.802986 39.832949-21.707972 79.665898c-7.93599 29.080963-15.66698 58.161925-23.653969 87.038887-6.297992 22.88497-12.799984 45.770941-19.199975 68.656912-2.457997 8.806989-5.119993 17.663977-7.73099 28.056964-2.303997-3.378996-4.659994-5.426993-5.119994-7.78199-1.228998-6.040992-1.689998-12.287984-2.354997-18.430976-0.819999-7.52699-1.433998-15.052981-2.201997-22.629971q-2.098997-20.479974-4.249994-40.549948c-1.125999-10.239987-1.995997-20.889973-3.377996-31.28296s-3.634995-22.014972-5.119994-33.022957c-1.996997-14.642981-3.839995-29.285962-5.426993-43.979943-1.945997-17.663977-3.379996-35.326954-5.426993-52.939932-1.587998-13.464983-3.379996-26.929965-5.734992-40.241948a93.489879 93.489879 0 0 1 1.535998-41.931946c3.737995-13.362983 7.78299-26.571966 11.570985-39.934949 1.638998-5.836992 0-7.47499-6.143992-7.47499h-96.969875c-9.164988 0-10.239987 5.119993-8.652989 10.904986 1.791998 7.47499 4.197995 14.796981 6.399992 22.169971 3.378996 11.313985 7.88399 22.475971 7.115991 34.558956s-2.149997 22.629971-3.224996 33.943956c-0.716999 7.219991-1.382998 14.438981-2.149997 21.605972q-1.996997 18.943976-4.249995 37.938951c-1.074999 9.369988-2.303997 18.738976-3.532995 28.107964s-2.712997 19.045975-3.889995 28.569963-2.201997 19.812974-3.481996 29.694962c-1.587998 12.286984-3.429996 24.472968-5.119993 36.709953-1.535998 10.904986-3.122996 21.758972-4.607994 32.663957q-3.071996 23.19297-6.092993 46.437941c-0.716999 5.477993-1.330998 10.955986-1.944997 16.434978l-1.843998 0.358a34.814955 34.814955 0 0 1-4.760994-8.13999c-11.263985-41.266947-22.271971-82.532894-33.432956-123.85084q-18.482976-68.606912-37.067953-137.161823-11.007986-40.293948-22.015971-80.689896c-5.989992-21.759972-11.929985-43.518944-18.174977-65.226916a14.744981 14.744981 0 0 0-19.455975-9.727987c-2.815996 0.920999-5.579993 1.944997-8.344989 3.019996l-66.097915 26.059966-62.25792 24.678968c-18.482976 7.269991-37.272952 14.027982-55.448928 21.963972a174.588775 174.588775 0 0 0-63.895918 47.409939 62.615919 62.615919 0 0 0-16.792978 38.91195c0 7.064991-1.433998 14.027982-2.149997 21.093972-1.741998 17.099978-3.533995 34.199956-5.119994 51.198934-1.177998 11.519985-2.048997 23.03997-3.379995 34.456956-1.586998 13.669982-3.788995 27.237965-5.119994 40.958947-1.176998 11.672985-1.432998 23.44897-2.303997 35.173955a77.4639 77.4639 0 0 1-2.047997 14.334981 71.370908 71.370908 0 0 0-1.125999 37.682952c6.245992 22.219971 18.943976 33.995956 40.599948 33.995956q469.853394 0.307 939.756789 0a32.357958 32.357958 0 0 0 6.195992-0.921999 46.59094 46.59094 0 0 0 26.469965-16.946978 33.995956 33.995956 0 0 0 8.856989-24.164969c-1.126999-16.486979-3.634995-32.869958-5.068993-49.304936z m-739.056048-612.79921a292.601623 292.601623 0 0 0 23.80697 71.678907c6.604991 13.413983 14.693981 26.161966 22.015971 39.21795a235.514696 235.514696 0 0 0 62.20592 71.678907 203.669737 203.669737 0 0 0 82.789893 40.292948 278.98264 278.98264 0 0 0 40.957948 5.529993 158.716795 158.716795 0 0 0 48.331937-6.911991 212.475726 212.475726 0 0 0 92.157881-51.199934 335.455568 335.455568 0 0 0 31.02696-33.379957 293.113622 293.113622 0 0 0 47.973939-85.759889 275.296645 275.296645 0 0 0 16.433978-69.88591c1.484998-15.61598 3.429996-31.17996 5.119994-48.075938-1.689998-11.006986-3.173996-23.14197-5.477993-35.070955-2.815996-14.642981-5.631993-29.285962-9.624988-43.569944a230.395703 230.395703 0 0 0-28.722963-60.926921 246.932682 246.932682 0 0 0-56.369927-64.100918A204.795736 204.795736 0 0 0 572.004923 9.440228 523.458325 523.458325 0 0 0 519.219991 0.480239c-14.283982-1.739998-28.414963 1.638998-42.545945 3.891995a170.79978 170.79978 0 0 0-55.499929 16.434979 340.063562 340.063562 0 0 0-44.952942 27.441965 262.445662 262.445662 0 0 0-36.964952 34.969955 269.715652 269.715652 0 0 0-25.599967 36.299953 192.712752 192.712752 0 0 0-25.599967 57.802925c-3.224996 13.669982-5.784993 27.442965-8.549989 40.959948a298.899615 298.899615 0 0 0-6.091992 33.278957 150.575806 150.575806 0 0 0 1.791997 27.032965 390.852496 390.852496 0 0 0 4.607994 41.265947z"
                                p-id="6303" fill="#ffffff"></path>
                        </svg>
                    </el-icon>
                    <span>律师团队</span>
                </el-menu-item>
                <el-menu-item index="/case/list">
                    <el-icon>
                        <svg t="1732975611133" class="icon" viewBox="0 0 1024 1024" version="1.1"
                            xmlns="http://www.w3.org/2000/svg" p-id="2414" width="128" height="128">
                            <path
                                d="M938.666667 1024H512a85.333333 85.333333 0 0 1-85.333333-85.333333v-85.333334a85.333333 85.333333 0 0 1 85.333333-85.333333h149.333333c-48.426667-68.693333-106.666667-162.133333-106.666666-216.362667a170.666667 170.666667 0 0 1 341.333333 0c0 54.058667-58.112 147.669333-106.666667 216.362667H938.666667a85.333333 85.333333 0 0 1 85.333333 85.333333v85.333334a85.333333 85.333333 0 0 1-85.333333 85.333333z m-128-469.333333a85.333333 85.333333 0 0 0-170.666667 0c0 47.146667 85.333333 170.666667 85.333333 170.666666s85.333333-123.52 85.333334-170.666666z m128 327.125333a31.786667 31.786667 0 0 0-34.133334-28.458667h-358.4a31.786667 31.786667 0 0 0-34.133333 28.458667v28.416a31.786667 31.786667 0 0 0 34.133333 28.458667h358.4a31.786667 31.786667 0 0 0 34.133334-28.458667v-28.416zM858.666667 85.333333H85.333333v810.666667h258.645334v85.333333H85.333333a85.333333 85.333333 0 0 1-85.333333-85.333333V85.333333a85.333333 85.333333 0 0 1 85.333333-85.333333h773.333334a85.333333 85.333333 0 0 1 85.333333 85.333333v256h-85.333333V85.333333zM214.656 256a42.666667 42.666667 0 0 1 42.666667-42.666667h386.688a42.666667 42.666667 0 0 1 0 85.333334H257.322667a42.666667 42.666667 0 0 1-42.666667-42.666667z m258.688 256H257.322667a42.666667 42.666667 0 0 1 0-85.333333h216.021333a42.666667 42.666667 0 0 1 0 85.333333z m-258.688 170.666667a42.666667 42.666667 0 0 1 42.666667-42.666667h129.322666a42.666667 42.666667 0 0 1 0 85.333333H257.322667a42.666667 42.666667 0 0 1-42.666667-42.666666z"
                                fill="#ffffff" p-id="2415"></path>
                        </svg>
                    </el-icon>
                    <span>案件信息</span>
                </el-menu-item>
                <!-- <el-menu-item index="/case/category">
                    <el-icon>
                        <svg t="1732975966352" class="icon" viewBox="0 0 1024 1024" version="1.1"
                            xmlns="http://www.w3.org/2000/svg" p-id="8847" width="128" height="128">
                            <path
                                d="M315.076923 551.384615H157.538462a157.979569 157.979569 0 0 0-157.538462 157.538462v157.538461a157.979569 157.979569 0 0 0 157.538462 157.538462h157.538461a157.979569 157.979569 0 0 0 157.538462-157.538462v-157.538461a157.979569 157.979569 0 0 0-157.538462-157.538462z m78.769231 315.076923A78.958277 78.958277 0 0 1 315.076923 945.230769H157.538462a79.021292 79.021292 0 0 1-78.769231-78.769231v-157.538461A79.021292 79.021292 0 0 1 157.538462 630.153846h157.538461a78.958277 78.958277 0 0 1 78.769231 78.769231zM866.461538 0h-157.538461a157.979569 157.979569 0 0 0-157.538462 157.538462v157.538461a157.979569 157.979569 0 0 0 157.538462 157.538462h157.538461a157.979569 157.979569 0 0 0 157.538462-157.538462V157.538462a157.979569 157.979569 0 0 0-157.538462-157.538462zM945.230769 315.076923a78.958277 78.958277 0 0 1-78.769231 78.769231h-157.538461A78.958277 78.958277 0 0 1 630.153846 315.076923V157.538462a79.021292 79.021292 0 0 1 78.769231-78.769231h157.538461A79.021292 79.021292 0 0 1 945.230769 157.538462z m-78.769231 236.307692h-157.538461a157.979569 157.979569 0 0 0-157.538462 157.538462v157.538461a157.979569 157.979569 0 0 0 157.538462 157.538462h157.538461a157.979569 157.979569 0 0 0 157.538462-157.538462v-157.538461a157.979569 157.979569 0 0 0-157.538462-157.538462z m78.769231 315.076923a78.958277 78.958277 0 0 1-78.769231 78.769231h-157.538461a78.958277 78.958277 0 0 1-78.769231-78.769231v-157.538461a78.958277 78.958277 0 0 1 78.769231-78.769231h157.538461a78.958277 78.958277 0 0 1 78.769231 78.769231zM315.076923 0H157.538462A157.979569 157.979569 0 0 0 0 157.538462v157.538461a157.979569 157.979569 0 0 0 157.538462 157.538462h157.538461a157.979569 157.979569 0 0 0 157.538462-157.538462V157.538462A157.979569 157.979569 0 0 0 315.076923 0z m78.769231 315.076923A78.958277 78.958277 0 0 1 315.076923 393.846154H157.538462A79.021292 79.021292 0 0 1 78.769231 315.076923V157.538462A79.021292 79.021292 0 0 1 157.538462 78.769231h157.538461A79.021292 79.021292 0 0 1 393.846154 157.538462z"
                                p-id="8848" fill="#ffffff"></path>
                        </svg>
                    </el-icon>
                    <span>案件分类</span>
                </el-menu-item> -->
                <el-menu-item index="/forum">
                    <el-icon>
                        <el-icon>
                            <ChatDotSquare />
                        </el-icon>
                    </el-icon>
                    <span>论坛</span>
                </el-menu-item>
                <el-menu-item index="/lawer/recruit">
                    <el-icon>
                        <svg t="1732975884434" class="icon" viewBox="0 0 1025 1024" version="1.1"
                            xmlns="http://www.w3.org/2000/svg" p-id="6553" width="128" height="128">
                            <path
                                d="M962.262 327.285l-47.155 0L678.738 79.42c1.545-4.582 2.562-9.415 2.562-14.527 0-25.572-20.73-46.302-46.302-46.302-25.564 0-46.308 20.73-46.308 46.302 0 5.112 1.018 9.958 2.562 14.527L153.51 327.285l-47.156 0c-34.093 0-61.738 27.645-61.738 61.737L0 944.671c0 34.093 27.645 61.737 61.738 61.737l864.349 0c34.093 0 61.738-27.645 61.738-61.737l36.175-555.648C1024 354.93 996.355 327.285 962.262 327.285zM609.991 103.778c7.225 4.644 15.775 7.423 25.008 7.423 9.227 0 17.777-2.779 25.002-7.423L862.86 327.285 205.771 327.285 609.991 103.778zM941.523 944.671c0 8.52-6.929 15.436-15.436 15.436L61.738 960.107c-8.502 0-15.436-6.915-15.436-15.436l44.616-555.648c0-8.52 6.934-15.436 15.436-15.436l855.908 0c8.507 0 15.436 6.915 15.436 15.436L941.523 944.671zM915.96 404.458 152.662 404.458c-17.042 0-30.872 13.83-30.872 30.872L77.174 898.369c0 17.036 13.83 30.866 30.872 30.866l771.739 0c17.036 0 30.866-13.83 30.866-30.866l36.175-463.039C946.826 418.288 932.996 404.458 915.96 404.458zM373.464 797.137l-40.186 0 20.152-114.278L216.548 682.859l-20.152 114.278-38.93 0 45.385-257.439 38.93 0-19.269 109.255 136.882 0 19.269-109.255 40.186 0L373.464 797.137zM466.699 795.881l-38.93 0 32.553-184.602 38.93 0L466.699 795.881zM505.452 576.116l-38.93 0 6.868-38.93 38.93 0L505.452 576.116zM620.86 641.418c-27.942 1.688-45.64 21.349-53.097 59.023l-16.836 95.441-37.674 0 32.553-184.602 37.674 0-6.201 35.162c13.775-25.94 32.474-39.342 56.06-40.185 10.87 0 21.584 3.355 32.141 10.046l-19.798 33.907C640.011 644.361 631.731 641.418 620.86 641.418zM850.546 706.719c-0.746 4.199-1.334 7.535-1.766 10.046L700.596 716.765c-4.67 36.006 11.185 55.255 47.583 57.767 27.765-0.824 46.994-12.558 57.688-35.162l39.067 6.279c-19.897 36.83-53.685 55.255-101.406 55.255-61.515-2.512-88.22-33.907-80.096-94.185 13.873-64.458 50.762-97.952 110.648-100.464C835.889 607.099 861.377 640.594 850.546 706.719zM771.725 633.883c-35.476 1.688-57.629 20.525-66.479 56.511l110.51 0C820.427 654.407 805.749 635.57 771.725 633.883z"
                                fill="#ffffff" p-id="6554"></path>
                        </svg>
                    </el-icon>
                    <span>招聘律师</span>
                </el-menu-item>
                <el-sub-menu index="/client/list">
                    <template #title>
                        <el-icon>
                            <User />
                        </el-icon>
                        <span>客户信息</span>
                    </template>
                    <el-menu-item index="/client/list">
                        <el-icon>
                            <svg t="1733024447232" class="icon" viewBox="0 0 1024 1024" version="1.1"
                                xmlns="http://www.w3.org/2000/svg" p-id="5610" width="128" height="128">
                                <path
                                    d="M412.69248 522.19904A204.73856 204.73856 0 0 1 307.2 343.04c0-113.11104 91.68896-204.8 204.8-204.8s204.8 91.68896 204.8 204.8a204.73856 204.73856 0 0 1-105.49248 179.15904 325.8368 325.8368 0 0 1 62.30016 27.2384 20.48 20.48 0 0 1-20.23424 35.6352A285.2864 285.2864 0 0 0 512 547.84c-158.35136 0-286.72 128.36864-286.72 286.72a20.48 20.48 0 0 1-40.96 0c0-146.35008 95.9488-270.29504 228.37248-312.36096zM542.72 634.88a20.48 20.48 0 0 1 40.96 0v204.8a20.48 20.48 0 0 1-40.96 0V634.88z m112.64 61.44a20.48 20.48 0 0 1 40.96 0v143.36a20.48 20.48 0 0 1-40.96 0v-143.36z m122.88-102.4a20.48 20.48 0 0 1 40.96 0v245.76a20.48 20.48 0 0 1-40.96 0V593.92z m-266.24-87.04a163.84 163.84 0 1 0 0-327.68 163.84 163.84 0 0 0 0 327.68z"
                                    fill="#ffffff" p-id="5611"></path>
                            </svg>
                        </el-icon>
                        <span>客户列表</span>
                    </el-menu-item>
                    <el-menu-item index="/client/appointment">
                        <el-icon>
                            <svg t="1733024519597" class="icon" viewBox="0 0 1024 1024" version="1.1"
                                xmlns="http://www.w3.org/2000/svg" p-id="6741" width="128" height="128">
                                <path
                                    d="M341.333333 170.666667h341.333334V128H341.333333v42.666667z m-42.666666-42.709334C298.666667 104.405333 317.824 85.333333 341.12 85.333333h341.76C706.304 85.333333 725.333333 104.490667 725.333333 127.957333v42.752A42.645333 42.645333 0 0 1 682.88 213.333333H341.12C317.696 213.333333 298.666667 194.176 298.666667 170.709333V127.957333zM512 746.666667c-129.6 0-234.666667-105.066667-234.666667-234.666667s105.066667-234.666667 234.666667-234.666667 234.666667 105.066667 234.666667 234.666667-105.066667 234.666667-234.666667 234.666667z m0-42.666667a192 192 0 1 0 0-384 192 192 0 0 0 0 384z m21.333333-320v115.925333l96.298667 57.792a21.333333 21.333333 0 0 1-21.930667 36.565334l-106.666666-64A21.333333 21.333333 0 0 1 490.666667 512v-128a21.333333 21.333333 0 0 1 42.666666 0zM236.16 128v42.666667S170.666667 170.688 170.666667 170.773333V896s682.666667 0.042667 682.666666-0.106667C853.333333 895.893333 853.333333 170.666667 853.205333 170.666667h-63.296V128h63.296C876.842667 128 896 147.072 896 170.773333v725.12C896 919.509333 877.013333 938.666667 853.333333 938.666667H170.666667a42.666667 42.666667 0 0 1-42.666667-42.773334V170.773333C128 147.157333 147.114667 128 170.752 128h65.408z"
                                    fill="#ffffff" p-id="6742"></path>
                            </svg>
                        </el-icon>
                        <span>预约记录</span>
                    </el-menu-item>
                    <el-menu-item index="/client/review">
                        <el-icon>
                            <svg t="1733024742161" class="icon" viewBox="0 0 1024 1024" version="1.1"
                                xmlns="http://www.w3.org/2000/svg" p-id="8018" width="128" height="128">
                                <path
                                    d="M957.86301 318.291616l-37.647396-30.997004a48.761905 48.761905 0 0 0-68.678739 6.650391L486.097304 737.918712a24.380952 24.380952 0 0 0-5.448513 17.845026l6.650391 68.678739a24.380952 24.380952 0 0 0 26.624458 21.919964l68.678739-6.650391a24.380952 24.380952 0 0 0 16.471451-8.767986l365.485357-443.962262a48.761905 48.761905 0 0 0-6.696177-68.690186z"
                                    p-id="8019" fill="#ffffff"></path>
                                <path
                                    d="M852.887557 254.008317v-180.854013A73.142857 73.142857 0 0 0 779.721807 0H121.458985A73.142857 73.142857 0 0 0 48.316128 73.142857v877.714286a73.142857 73.142857 0 0 0 73.142857 73.142857h658.262822a73.142857 73.142857 0 0 0 73.142857-73.142857V560.887816l-250.562933 304.315493a24.380952 24.380952 0 0 1-16.471451 8.767985l-78.682942 7.634787a48.761905 48.761905 0 0 1-53.191684-43.828482l-7.62334-78.682942a24.380952 24.380952 0 0 1 5.448514-17.845026z m-694.799911-83.34165h536.380953a36.571429 36.571429 0 0 1 0 73.142857H158.030414a36.628661 36.628661 0 1 1 0-73.142857z m219.428572 633.904762H158.030414a36.628661 36.628661 0 0 1 0-73.142858h219.428571a36.628661 36.628661 0 0 1 0 73.142858zM121.458985 581.079365a36.628661 36.628661 0 0 1 36.571429-36.571428h146.285714a36.628661 36.628661 0 0 1 0 73.142857H158.030414a36.628661 36.628661 0 0 1-36.571429-36.571429zM158.030414 430.730159a36.628661 36.628661 0 1 1 0-73.142857h438.857143a36.628661 36.628661 0 1 1 0 73.142857z"
                                    p-id="8020" fill="#ffffff"></path>
                            </svg>
                        </el-icon>
                        <span>客户评价</span>
                    </el-menu-item>
                </el-sub-menu>
                <el-menu-item index="/statistic">
                    <el-icon>
                        <Histogram />
                    </el-icon>
                    <span>统计数据</span>
                </el-menu-item>
                <el-sub-menu index="/user">
                    <template #title>
                        <el-icon>
                            <UserFilled />
                        </el-icon>
                        <span>个人中心</span>
                    </template>
                    <el-menu-item index="/user/profile">
                        <el-icon>
                            <User />
                        </el-icon>
                        <span>基本资料</span>
                    </el-menu-item>
                    <el-menu-item index="/user/avatar">
                        <el-icon>
                            <Crop />
                        </el-icon>
                        <span>更换头像</span>
                    </el-menu-item>
                    <el-menu-item index="/user/password">
                        <el-icon>
                            <EditPen />
                        </el-icon>
                        <span>重置密码</span>
                    </el-menu-item>
                </el-sub-menu>
            </el-menu>
        </el-aside>
        <el-container>
            <el-header>
                <div>开发人员：<strong>{{employeeStore.employee.username}}</strong></div>
                <div class="header-actions">
                    <div class="legal-chat-widget" @click="showLegalChat = true">
                        <div class="widget-border"></div>
                        <div class="widget-scan-line"></div>
                        <div class="widget-grid"></div>
                        <div class="widget-content">
                            <div class="widget-icon-wrapper">
                                <el-icon class="widget-icon"><ChatDotSquare /></el-icon>
                                <div class="icon-glow"></div>
                            </div>
                            <span class="widget-text">法律AI助手</span>
                        </div>
                        <div class="widget-corners">
                            <div class="corner corner-tl"></div>
                            <div class="corner corner-tr"></div>
                            <div class="corner corner-bl"></div>
                            <div class="corner corner-br"></div>
                        </div>
                        <div class="widget-data-stream">
                            <div class="data-line line-1"></div>
                            <div class="data-line line-2"></div>
                            <div class="data-line line-3"></div>
                        </div>
                    </div>
                    <el-dropdown placement="bottom-end" @command="handleCommand">
                        <span class="el-dropdown__box">
                            <el-avatar :src="avatar" />
                            <el-icon>
                                <CaretBottom />
                            </el-icon>
                        </span>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item command="profile" :icon="User">基本资料</el-dropdown-item>
                                <el-dropdown-item command="avatar" :icon="Crop">更换头像</el-dropdown-item>
                                <el-dropdown-item command="password" :icon="EditPen">重置密码</el-dropdown-item>
                                <el-dropdown-item command="logout" :icon="SwitchButton">退出登录</el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </div>
                <LegalChatDialog v-model="showLegalChat" />
            </el-header>
            <el-main>
                <router-view></router-view>
            </el-main>
            <el-footer>基于百度地图 API 的律师事务所服务网络优化系统 ©2024 Created by 小柯</el-footer>
        </el-container>
    </el-container>
</template>


<style lang="scss" scoped>
.layout-container {
    height: 100vh;

    .el-aside {
        background-color: #3d3838;
        width: 155px;

        &__logo {
            height: 120px;
            background: url('@/assets/login2.png') no-repeat center / 120px auto;
        }

        .el-menu {
            border-right: none;

            .el-menu-item {
                height: 41px;
            }
        }
    }

    .el-header::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: url('@/assets/redBack.jpg'); // linear-gradient(to bottom,0%,10%);;
        opacity: 0.4;
        /* 调整背景图片的透明度 */
        z-index: -1;
        /* 确保背景图片在内容后面 */
    }

    .el-header {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .header-actions {
            display: flex;
            align-items: center;
        }

        .legal-chat-widget {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 12px 24px;
            margin-right: 20px;
            background: linear-gradient(135deg, #f5f0e6 0%, #e8e0d0 100%);
            border: 2px solid #d4af37;
            border-radius: 4px;
            cursor: pointer;
            overflow: visible;
            transition: all 0.3s ease;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.5);
            z-index: 1;

            &:hover {
                background: linear-gradient(135deg, #faf8f0 0%, #f0e8d8 100%);
                border-color: #e5c04a;
                box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.6);
                transform: translateY(-1px);
            }

            &:active {
                transform: translateY(0);
            }

            .widget-border {
                display: none;
            }

            .widget-scan-line {
                display: none;
            }

            .widget-grid {
                display: none;
            }

            .widget-content {
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 2;
                position: relative;
            }

            .widget-icon-wrapper {
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 28px;
                height: 28px;
            }

            .widget-icon {
                font-size: 22px;
                color: #8b6914;
                text-shadow: 0 1px 1px rgba(255, 255, 255, 0.5);
            }

            .icon-glow {
                display: none;
            }

            .widget-text {
                color: #a67c00;
                font-size: 14px;
                font-weight: 600;
                letter-spacing: 1px;
                text-transform: none;
                text-shadow: 0 1px 1px rgba(255, 255, 255, 0.5);
            }

            .widget-corners {
                display: none;
            }

            .widget-data-stream {
                display: none;
            }
        }

        @keyframes border-rotate {
            0% {
                filter: hue-rotate(0deg);
            }
            100% {
                filter: hue-rotate(360deg);
            }
        }

        @keyframes scan {
            0% {
                top: 0;
                opacity: 1;
            }
            100% {
                top: 100%;
                opacity: 0;
            }
        }

        @keyframes icon-pulse {
            0%, 100% {
                opacity: 1;
                transform: scale(1);
            }
            50% {
                opacity: 0.8;
                transform: scale(1.1);
            }
        }

        @keyframes glow-pulse {
            0%, 100% {
                opacity: 0.5;
                transform: translate(-50%, -50%) scale(1);
            }
            50% {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1.2);
            }
        }

        @keyframes text-flicker {
            0%, 100% {
                opacity: 1;
            }
            50% {
                opacity: 0.9;
            }
            52% {
                opacity: 1;
            }
            54% {
                opacity: 0.8;
            }
            56% {
                opacity: 1;
            }
        }

        @keyframes data-stream {
            0% {
                left: -100%;
                opacity: 0;
            }
            50% {
                opacity: 1;
            }
            100% {
                left: 100%;
                opacity: 0;
            }
        }

        .el-dropdown__box {
            display: flex;
            align-items: center;

            .el-icon {
                color: #999;
                margin-left: 10px;
            }

            &:active,
            &:focus {
                outline: none;
            }
        }

        position: relative;
    }

    .el-footer {
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        color: #666;
    }
}

.demonstration {
    color: var(--el-text-color-secondary);
}

.el-carousel__item h3 {
    color: #475669;
    opacity: 0.75;
    line-height: 150px;
    margin: 0;
    text-align: center;
}

.el-carousel__item:nth-child(2n) {
    background-color: #99a9bf;
}

.el-carousel__item:nth-child(2n + 1) {
    background-color: #d3dce6;
}

/* 黑夜模式样式 */
:global(body.dark-mode) {
    background-color: #0a0e14 !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode *) {
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-aside) {
    background-color: #1a1f2e !important;
}

:global(body.dark-mode .el-menu) {
    background-color: #1a1f2e !important;
    border-right: 1px solid rgba(255, 255, 255, 0.1) !important;
}

:global(body.dark-mode .el-menu-item) {
    color: #b0b8c4 !important;

    &:hover {
        background-color: rgba(255, 255, 255, 0.05) !important;
    }

    &.is-active {
        background-color: rgba(0, 255, 255, 0.1) !important;
        color: #00ffff !important;
    }
}

:global(body.dark-mode .el-header) {
    background-color: #1a1f2e !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
}

:global(body.dark-mode .el-main) {
    background-color: #0f1419 !important;
}

:global(body.dark-mode .el-card) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-table) {
    background-color: #1a1f2e !important;
    color: #e0e0e0 !important;

    th {
        background-color: #252b3a !important;
        color: #b0b8c4 !important;
    }

    tr {
        background-color: #1a1f2e !important;

        &:hover {
            background-color: rgba(255, 255, 255, 0.05) !important;
        }
    }

    td {
        border-color: rgba(255, 255, 255, 0.1) !important;
        color: #e0e0e0 !important;
    }
}

:global(body.dark-mode .el-button) {
    background-color: #252b3a !important;
    border-color: rgba(255, 255, 255, 0.2) !important;
    color: #e0e0e0 !important;

    &:hover {
        background-color: #2f3647 !important;
        border-color: rgba(255, 255, 255, 0.3) !important;
    }
}

:global(body.dark-mode .el-input__inner) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.2) !important;
    color: #e0e0e0 !important;

    &:focus {
        border-color: #00ffff !important;
    }
}

:global(body.dark-mode .el-textarea__inner) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.2) !important;
    color: #e0e0e0 !important;

    &:focus {
        border-color: #00ffff !important;
    }
}

:global(body.dark-mode .el-dialog) {
    background-color: #1a1f2e !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-dialog__header) {
    background-color: #252b3a !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
}

:global(body.dark-mode .el-dialog__title) {
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-dialog__body) {
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-form-item__label) {
    color: #b0b8c4 !important;
}

:global(body.dark-mode .el-dropdown-menu) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
}

:global(body.dark-mode .el-dropdown-menu__item) {
    color: #e0e0e0 !important;

    &:hover {
        background-color: rgba(255, 255, 255, 0.05) !important;
    }
}

:global(body.dark-mode .el-pagination) {
    color: #e0e0e0 !important;

    .el-pager li {
        background-color: #1a1f2e !important;
        color: #e0e0e0 !important;

        &.is-active {
            background-color: #00ffff !important;
            color: #0a0e14 !important;
        }

        &:hover {
            color: #00ffff !important;
        }
    }

    .btn-prev,
    .btn-next {
        background-color: #1a1f2e !important;
        color: #e0e0e0 !important;

        &:hover {
            color: #00ffff !important;
        }
    }
}

:global(body.dark-mode .el-tag) {
    background-color: rgba(0, 255, 255, 0.1) !important;
    border-color: rgba(0, 255, 255, 0.2) !important;
    color: #00ffff !important;
}

:global(body.dark-mode .el-select) {
    .el-input__wrapper {
        background-color: #1a1f2e !important;
        border-color: rgba(255, 255, 255, 0.2) !important;
        box-shadow: none !important;

        &:hover {
            border-color: rgba(0, 255, 255, 0.4) !important;
        }

        &.is-focus {
            border-color: #00ffff !important;
        }
    }

    .el-input__inner {
        color: #e0e0e0 !important;
    }
}

:global(body.dark-mode .el-select-dropdown) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
}

:global(body.dark-mode .el-select-dropdown__item) {
    color: #e0e0e0 !important;

    &:hover {
        background-color: rgba(255, 255, 255, 0.05) !important;
    }

    &.is-selected {
        color: #00ffff !important;
        background-color: rgba(0, 255, 255, 0.1) !important;
    }
}

:global(body.dark-mode .el-checkbox) {
    .el-checkbox__label {
        color: #e0e0e0 !important;
    }

    .el-checkbox__input.is-checked .el-checkbox__inner {
        background-color: #00ffff !important;
        border-color: #00ffff !important;
    }

    .el-checkbox__inner {
        background-color: #1a1f2e !important;
        border-color: rgba(255, 255, 255, 0.2) !important;
    }
}

:global(body.dark-mode .el-radio) {
    .el-radio__label {
        color: #e0e0e0 !important;
    }

    .el-radio__input.is-checked .el-radio__inner {
        background-color: #00ffff !important;
        border-color: #00ffff !important;
    }

    .el-radio__inner {
        background-color: #1a1f2e !important;
        border-color: rgba(255, 255, 255, 0.2) !important;
    }
}

:global(body.dark-mode .el-switch) {
    .el-switch__core {
        background-color: #1a1f2e !important;
        border-color: rgba(255, 255, 255, 0.2) !important;
    }

    &.is-checked .el-switch__core {
        background-color: #00ffff !important;
        border-color: #00ffff !important;
    }
}

:global(body.dark-mode .el-message) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-message-box) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #e0e0e0 !important;

    .el-message-box__title {
        color: #e0e0e0 !important;
    }

    .el-message-box__content {
        color: #e0e0e0 !important;
    }
}

:global(body.dark-mode .el-notification) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-drawer) {
    background-color: #1a1f2e !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-drawer__header) {
    color: #e0e0e0 !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
}

:global(body.dark-mode .el-descriptions) {
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-descriptions__label) {
    background-color: #252b3a !important;
    color: #b0b8c4 !important;
}

:global(body.dark-mode .el-descriptions__body) {
    background-color: #1a1f2e !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-descriptions__cell) {
    border-color: rgba(255, 255, 255, 0.1) !important;
}

:global(body.dark-mode .el-form-item) {
    .el-form-item__label {
        color: #b0b8c4 !important;
    }
}

:global(body.dark-mode .el-tabs) {
    .el-tabs__item {
        color: #b0b8c4 !important;

        &:hover {
            color: #00ffff !important;
        }

        &.is-active {
            color: #00ffff !important;
        }
    }

    .el-tabs__active-bar {
        background-color: #00ffff !important;
    }

    .el-tabs__nav-wrap::after {
        background-color: rgba(255, 255, 255, 0.1) !important;
    }
}

:global(body.dark-mode .el-breadcrumb) {
    .el-breadcrumb__item {
        .el-breadcrumb__inner {
            color: #b0b8c4 !important;

            &:hover {
                color: #00ffff !important;
            }
        }

        &:last-child .el-breadcrumb__inner {
            color: #e0e0e0 !important;
        }
    }

    .el-breadcrumb__separator {
        color: #b0b8c4 !important;
    }
}

:global(body.dark-mode .el-avatar) {
    background-color: #252b3a !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-progress) {
    .el-progress-bar__outer {
        background-color: #252b3a !important;
    }

    .el-progress__text {
        color: #e0e0e0 !important;
    }
}

:global(body.dark-mode .el-divider) {
    border-color: rgba(255, 255, 255, 0.1) !important;
}

:global(body.dark-mode .el-empty) {
    .el-empty__description {
        color: #b0b8c4 !important;
    }
}

:global(body.dark-mode .el-loading-mask) {
    background-color: rgba(0, 10, 20, 0.8) !important;
}

:global(body.dark-mode .el-loading-spinner) {
    .circular {
        stroke: #00ffff !important;
    }

    .el-loading-text {
        color: #e0e0e0 !important;
    }
}

:global(body.dark-mode .el-icon) {
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-link) {
    color: #00ffff !important;

    &:hover {
        color: #00ff00 !important;
    }
}

:global(body.dark-mode .el-text) {
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-alert) {
    background-color: #252b3a !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #e0e0e0 !important;

    &.el-alert--success {
        background-color: rgba(0, 255, 0, 0.1) !important;
        border-color: rgba(0, 255, 0, 0.2) !important;
        color: #00ff00 !important;
    }

    &.el-alert--warning {
        background-color: rgba(255, 217, 61, 0.1) !important;
        border-color: rgba(255, 217, 61, 0.2) !important;
        color: #ffd93d !important;
    }

    &.el-alert--error {
        background-color: rgba(255, 0, 0, 0.1) !important;
        border-color: rgba(255, 0, 0, 0.2) !important;
        color: #ff4444 !important;
    }

    &.el-alert--info {
        background-color: rgba(0, 255, 255, 0.1) !important;
        border-color: rgba(0, 255, 255, 0.2) !important;
        color: #00ffff !important;
    }
}

:global(body.dark-mode .el-transfer) {
    .el-transfer-panel {
        background-color: #1a1f2e !important;
        border-color: rgba(255, 255, 255, 0.1) !important;

        .el-transfer-panel__header {
            color: #e0e0e0 !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
        }
    }
}

:global(body.dark-mode .el-tree) {
    background-color: #1a1f2e !important;
    color: #e0e0e0 !important;

    .el-tree-node__content {
        &:hover {
            background-color: rgba(255, 255, 255, 0.05) !important;
        }
    }
}

:global(body.dark-mode .el-calendar) {
    .el-calendar__header {
        color: #e0e0e0 !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
    }

    .el-calendar-table {
        th {
            color: #b0b8c4 !important;
            border-color: rgba(255, 255, 255, 0.1) !important;
        }

        td {
            border-color: rgba(255, 255, 255, 0.1) !important;
        }
    }
}

:global(body.dark-mode .el-time-panel) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-date-picker) {
    .el-input__wrapper {
        background-color: #1a1f2e !important;
        border-color: rgba(255, 255, 255, 0.2) !important;
    }
}

:global(body.dark-mode .el-picker-panel) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-upload) {
    .el-upload-dragger {
        background-color: #252b3a !important;
        border-color: rgba(255, 255, 255, 0.2) !important;

        &:hover {
            border-color: #00ffff !important;
        }
    }
}

:global(body.dark-mode .el-rate) {
    .el-rate__item {
        .el-rate__icon {
            color: #b0b8c4 !important;
        }

        &.is-hover .el-rate__icon,
        &.is-selected .el-rate__icon {
            color: #ffd93d !important;
        }
    }
}

:global(body.dark-mode .el-slider) {
    .el-slider__runway {
        background-color: #252b3a !important;
    }

    .el-slider__bar {
        background-color: #00ffff !important;
    }

    .el-slider__button {
        border-color: #00ffff !important;
    }
}

:global(body.dark-mode .el-cascader) {
    .el-input__wrapper {
        background-color: #1a1f2e !important;
        border-color: rgba(255, 255, 255, 0.2) !important;
    }
}

:global(body.dark-mode .el-cascader-menu) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-cascader-node) {
    &:hover {
        background-color: rgba(255, 255, 255, 0.05) !important;
    }

    &.is-active {
        color: #00ffff !important;
    }
}

:global(body.dark-mode .el-color-picker) {
    .el-color-picker__trigger {
        background-color: #1a1f2e !important;
        border-color: rgba(255, 255, 255, 0.2) !important;
    }
}

:global(body.dark-mode .el-color-dropdown) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
}

:global(body.dark-mode .el-popover) {
    background-color: #1a1f2e !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-tooltip__popper) {
    background-color: #1a1f2e !important;
    color: #e0e0e0 !important;
}

:global(body.dark-mode .el-steps) {
    .el-step__title {
        color: #e0e0e0 !important;
    }

    .el-step__description {
        color: #b0b8c4 !important;
    }
}

:global(body.dark-mode .el-timeline) {
    .el-timeline-item__timestamp {
        color: #b0b8c4 !important;
    }

    .el-timeline-item__content {
        color: #e0e0e0 !important;
    }
}

:global(body.dark-mode .el-collapse) {
    .el-collapse-item__header {
        background-color: #1a1f2e !important;
        color: #e0e0e0 !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
    }

    .el-collapse-item__wrap {
        background-color: #1a1f2e !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
    }

    .el-collapse-item__content {
        color: #e0e0e0 !important;
    }
}

:global(body.dark-mode .el-badge) {
    .el-badge__content {
        background-color: #00ffff !important;
        color: #0a0e14 !important;
    }
}

:global(body.dark-mode .el-image-viewer__wrapper) {
    background-color: rgba(0, 10, 20, 0.9) !important;
}

:global(body.dark-mode .el-image-viewer__mask) {
    background-color: rgba(0, 10, 20, 0.9) !important;
}

:global(body.dark-mode .el-image-viewer__btn) {
    color: #e0e0e0 !important;

    &:hover {
        color: #00ffff !important;
    }
}

:global(body.dark-mode .el-backtop) {
    background-color: #1a1f2e !important;
    color: #e0e0e0 !important;

    &:hover {
        background-color: #252b3a !important;
        color: #00ffff !important;
    }
}

:global(body.dark-mode .el-scrollbar) {
    .el-scrollbar__thumb {
        background-color: rgba(255, 255, 255, 0.2) !important;

        &:hover {
            background-color: rgba(0, 255, 255, 0.4) !important;
        }
    }
}

:global(body.dark-mode .el-statistic) {
    .el-statistic__head {
        color: #b0b8c4 !important;
    }

    .el-statistic__content {
        color: #e0e0e0 !important;
    }
}

:global(body.dark-mode .el-result) {
    .el-result__title {
        color: #e0e0e0 !important;
    }

    .el-result__subtitle {
        color: #b0b8c4 !important;
    }
}

:global(body.dark-mode .el-skeleton) {
    .el-skeleton__item {
        background-color: #252b3a !important;
    }
}

:global(body.dark-mode .el-watermark) {
    color: rgba(255, 255, 255, 0.1) !important;
}
</style>
