import {useEffect,useState,} from 'react';
import {useSearchParams,} from 'react-router-dom';
import {toast} from 'react-toastify';
import {formatDistanceToNow} from 'date-fns';
import {useMediaQuery} from 'react-responsive';
import {balanceTypes} from '../../../Preferences.json'
import {useTheme} from '../../contexts/ThemeContext'
import {useAdminAuth} from '../../contexts/AdminAuthContext'
import {useNotification} from '../../contexts/NotificationContext';
import {useSocket} from '../../contexts/SocketContext'
import {FlexH,ScrollViewV,ScrollViewH,StripedList,Field,DatePicker,Select,TinyIcon,ApproveButton,RejectButton,PaginationBar,Center,Loader,Spinner} from '../../components/styles/Admin.style';
import {launchDate,getCurrentLocalDate,getLocalDateTimeFromUTC} from '../../utils/date';
import {editResourceWithAdminAuth} from '../../utils/resource'
import useFetch from '../../hooks/useFetch'
import Pages from '../../components/Pagination'
import AdminPIN from '../../components/AdminPIN';
import Reject from '../../components/Reject'
import url from '../../config/url';

            
                

export default  () =>{
    const isMobile = useMediaQuery({maxWidth:768})
    const {appData,admin} = useAdminAuth();
    const accesses = admin?.accesses
    const {socket} = useSocket();
    const {thememode,themeData:{themeBackground},modeData:{backPrimary,backSecondary}} = useTheme();
    const {reducePendingCounts} = useNotification();
    const [searchParams,setSearchParams] = useSearchParams()
    const [changed,setChanged] = useState(0);
    const [loading,setLoading] = useState(false)
    const [hovered,setHovered] = useState(false)
    const [failedId,setFailedId] = useState(null)
    const [status,user,search,gateway,fromDate,toDate,limit,page] = [searchParams.get('status')||'',searchParams.get('user')||'',searchParams.get('search')||'',searchParams.get('gateway')||'',searchParams.get('from-date')||'',searchParams.get('to-date')||'',searchParams.get('limit')||'',searchParams.get('page')||''];

    let [filterTerm,setFilterTerm]=useState({status,user,search,gateway,fromDate,toDate,limit,page});
    let errorlist = {width:'100%',marginBottom:'1.5rem'} //Date()).toISOString().split('T')[0]
    const mbankIcons = appData?.mbanks ? Object.fromEntries(appData.mbanks.map(item=>[item.name,item.icon])) :{};
    const msg = 'You don\'t have modify permission'
    const hasAccess = accesses?.includes('modify-withdraw-history')
    const withdrawURL = `${url.urlWithdrawHistory}?status=${status??'pending'}&user=${user}&search=${search}&gateway=${gateway}&from=${fromDate}&to=${toDate}&limit=${limit}&page=${page}`
      const {data,fetchLoader} = useFetch([withdrawURL,changed]);

    useEffect(()=>{
        reducePendingCounts('withdraw')
        setSearchParams(prev=> {
            !(['pending','success','failed'].includes(status)) && prev.set('status','pending')
            !Number(limit)&&prev.set('limit','20')
            !Number(page)&&prev.set('page','1')
        },{replace:true})
    }, [])
    
    useEffect(()=>{
        if(admin) socket.emit('admin:withdraw-history:seen',admin?.id)
    }, [admin])
    
    useEffect(()=>{
        setFilterTerm ({status,user,search,gateway,fromDate,toDate,limit,page});
    },[status,user,search,gateway,fromDate,toDate,limit]);
    
                       //if(!hasAccess) {toast.info('you don\'t have modify permission');return}
    /*const onFailed = (id,feedback) => {
                          if(!hasAccess) {toast.info(msg);return}
        AdminPIN([thememode,themeBackground],{cb:changeStatus,data:{id,status:'FAILED',feedback}},'REJECT')
    }*/
    const onStatuschange = (id,status,feedback) => {
        if(!hasAccess) {toast.info(msg);return}
        setFailedId(null);
        setLoading(true)
        AdminPIN([thememode,themeBackground],{cb:editResourceWithAdminAuth,data:{url:`${url.urlWithdraw}/${id}`,status,feedback,onSuccess:e=>setChanged(new Date().getTime())}},'CONFIRM')
        setLoading(false)
    }
    
    const filter = (e) =>{e.preventDefault()
        setSearchParams(prev=>{prev.set('user',e.target.user.value.trim());prev.set('gateway',e.target.gateway.value.trim());prev.set('search',e.target.search.value.trim());prev.set('from-date',e.target.fromDate.value);prev.set('to-date',e.target.toDate.value);prev.set('limit',e.target.limit.value.trim());return prev},{replace:true});
    }
    const filterParams = e=> setFilterTerm(prev=>({...prev,[e.target.name]:e.target.value}))
    const pageNav = p=> setSearchParams(prev=>{prev.set('page',p);return prev})
    const handleStatusChange = e => setSearchParams(prev=>{prev.set('status',e.target.value);return prev})


        
                
                 
                 
                 
                 
                
                  
         
    
    return !accesses?.includes('withdraw-history')?<Center><p>Don't have withdraw history permission</p></Center>:<div style={{background:backPrimary,height:'calc(100vh - 4rem)'}} onClick={e=>setFailedId(null)}><h4 style={{marginBottom:'4rem'}}>Withdraw History</h4>
                   <FlexH x='space-between'><Select value={status} style={{width:'9rem'}} onChange={handleStatusChange} >
                            <option value='pending'>Pending</option>
                            <option value='success'>Success</option>
                            <option value='failed'>Failed</option>
                        </Select>
                <form onSubmit={filter}>
                <FlexH x='space-between' y='center'>
                    <Field value={filterTerm.limit} name='limit' min='10' max='100' x='5' onChange={filterParams}/>
                    <div style={{minWidth:'5rem',height:'auto'}}>
                    <Field x='8' value={filterTerm.user} name='user' placeholder='user' list='levels' onChange={filterParams}/>
                    <datalist id='levels'>{appData?.userLevels?.map(l=><option key={l.name} value={l.name}/>)}</datalist>
                    </div>
                    <div style={{minWidth:'5rem',height:'auto'}}>
                    <Field x='8' value={filterTerm.search} name='search' placeholder='search' onChange={filterParams}/></div>
                    <div> <Field x='8' name='gateway' value={filterTerm.gateway} list='mbanks' placeholder='gateway' onChange={filterParams}/>
                    <datalist id='mbanks'>{appData?.mbanks.map(({_id,name})=> <option key={_id} value={name}/>)}</datalist></div>
                    {/*<div>  <Field x='8' list='types' name='type' placeholder='type' value={filterTerm.type} onChange={filterParams}/>
                    <datalist id='types'>{balanceTypes.map((mb,i)=> <option key={i} value={mb}/>)}</datalist></div>*/}
                    <div style={{minWidth:'5rem',height:'auto'}}>
                         <DatePicker type='date' value={filterTerm.fromDate} name='fromDate' min={launchDate} max={getCurrentLocalDate()} onChange={filterParams}/>
                         <DatePicker type='date' value={filterTerm.toDate} name='toDate' min={launchDate} max={getCurrentLocalDate()} onChange={filterParams}/>
                    </div>
                    <button type='submit' disabled={fetchLoader}>filter</button>
                    </FlexH> 
                </form></FlexH>
                <ScrollViewV style={{width:'100%',height:'70%',marginTop:'4rem',fontSize:'1.2rem'}}>
                    <ScrollViewH style={{width:'100%',height:'100%'}}>
                        {data?.withdraws?.map(({_id,updatedAt,ref,user,amount,status,gateway,modifiedBy})=>   <StripedList key={_id} style={{width:isMobile?'64rem':'100%'}}>
                            <div style={{width:'25%'}} onMouseOver={e=>setHovered(true)} onMouseOut={e=>setHovered(false)}>{hovered?formatDistanceToNow(updatedAt,{addSuffix:true}): getLocalDateTimeFromUTC(updatedAt)}</div>
                            <div style={{width:'25%'}}>{ref||user?.username}</div>
                            <div style={{width:'25%'}}><TinyIcon src={mbankIcons[gateway]}/> {gateway}</div>
                    {/*<div style={{width:'15%'}}>{balanceType}</div>*/}
                            <div style={{width:'15%'}}>{Object.values(amount|| {}).reduce((sum,val)=>sum+val,0)}{/*<small>({extra})</small>*/}</div>
                            <div style={{marginLeft:'auto',width:'10%'}}>
                            {status=='PENDING'&&<div style={{position:'relative'}}>
                        <ApproveButton disabled={!hasAccess} onClick={e=>onStatusChange(_id,'SUCCESS','')}>OK</ApproveButton><RejectButton disabled={loading||!hasAccess} onClick={e=>{e.stopPropagation();setFailedId(_id)}}>Reject</RejectButton>
                        {failedId==_id&&<Reject belong={{id:_id,user}} handleFailed={onStatusChange}/>}
                            </div> : <div>{modifiedBy.username}</div>}
                            </div>
                        </StripedList>)}
                    </ScrollViewH>
                </ScrollViewV>
            <GapV x='2'/>{data?.pagination?.totalPage>1&& <PaginationBar><Pages totalPage={data?.pagination?.totalPage} currentPage={data?.pagination?.currentPage} changePage={p=>pageNav(p)}/></PaginationBar>}
        </div>
}
