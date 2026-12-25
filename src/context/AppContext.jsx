import React,{createContext,useContext,useEffect,useMemo,useState} from 'react'
import {api,clearTokens,setTokens} from '../services/api'
const Ctx=createContext(null)
const unwrap=x=>Array.isArray(x)?x:(x?.items||x?.results||[])
const mapReport=r=>({id:r.reportId||r.id||r._id,title:r.title,category:r.problemType||r.category,location:r.address||r.location?.formatted||'Location not provided',date:(r.createdAt||'').slice(0,10),status:r.status,priority:r.priority,urgency:r.urgencyScore,lat:r.lat??r.location?.coordinates?.[1],lng:r.lng??r.location?.coordinates?.[0],description:r.description,image:r.image||r.images?.[0]||'',ai:r.aiAnalysis?.description||''})
const mapTanker=t=>({id:t.requestId||t.id||t._id,name:t.fullName||t.name,phone:t.contactNumber||t.phone,area:t.area||'',address:t.address||'',size:t.tankerSize||t.size,count:t.numberOfTankers||t.count,queue:t.queuePosition,status:t.status,date:(t.createdAt||'').slice(0,10),wait:t.estimatedWaitingTime||'Not available'})
const mapNotice=n=>({id:n._id||n.id,title:n.title,detail:n.message||n.detail,time:n.createdAt?new Date(n.createdAt).toLocaleString():(n.time||''),read:n.isRead??n.read})
export function AppProvider({children}){
 const [reports,setReports]=useState([]),[tankers,setTankers]=useState([]),[notifications,setNotifications]=useState([]),[users,setUsers]=useState([]),[user,setUserState]=useState(null),[loading,setLoading]=useState(true)
 const setUser=u=>{setUserState(u);if(!u)clearTokens()}
 const authenticate=data=>{setTokens(data.accessToken,data.refreshToken);setUserState(data.user)}
 const logout=async()=>{try{await api.logout()}catch{}clearTokens();setUserState(null);setReports([]);setTankers([]);setNotifications([]);setUsers([])}
 const refreshAll=async()=>{
  const isAdmin=['admin','superAdmin'].includes(user?.role);const [r,t,n]=await Promise.all([api.reports(isAdmin),isAdmin?api.adminTankers():api.tankers(),api.notifications()])
  setReports(unwrap(r).map(mapReport));setTankers(unwrap(t).map(mapTanker));setNotifications(unwrap(n).map(mapNotice))
 }
 useEffect(()=>{let active=true;(async()=>{const token=localStorage.getItem('pa-access-token');if(!token){if(active)setLoading(false);return}try{const me=await api.me();if(!active)return;setUserState(me.user||me);await refreshAll()}catch{clearTokens();if(active)setUserState(null)}finally{if(active)setLoading(false)}})();return()=>{active=false}},[])
 useEffect(()=>{if(!user)return;let active=true;(async()=>{try{await refreshAll();if(user.role==='admin'||user.role==='superAdmin'){const u=await api.users();if(active)setUsers(unwrap(u).map(x=>({id:x._id,name:x.fullName,email:x.email,phone:x.phone,joined:(x.createdAt||'').slice(0,10),reports:x.reportCount||0,status:x.accountStatus})))}}catch(e){console.error(e)}})();return()=>{active=false}},[user?.id])
 const value=useMemo(()=>({reports,setReports,tankers,setTankers,notifications,setNotifications,users,setUsers,user,setUser,authenticate,logout,refreshAll,loading}),[reports,tankers,notifications,users,user,loading])
 return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useApp=()=>useContext(Ctx)
