import request from '@/utils/request'
//获取所有的公告信息
export const getAllAnnouncements=()=>{ 
    return request.get('/announcements/getAll')
}