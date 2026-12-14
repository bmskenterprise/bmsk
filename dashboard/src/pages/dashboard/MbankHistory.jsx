import {useEffect,useState,} from 'react';
import {useSearchParams} from 'react-router-dom'
import {toast} from 'react-toastify';
import {formatDistanceToNow} from 'date-fns';
import {useMediaQuery} from 'react-responsive';
import {useTheme} from '../../contexts/ThemeContext';
import {useNotification} from '../../contexts/NotificationContext';
import {useSocket} from '../../contexts/SocketContext'
import {useAdminAuth} from '../../contexts/AdminAuthContext'
import {ScrollViewV,ScrollViewH,FlexH,GapV,StripedList,PaginationBar,Field,Select,DatePicker,TinyIcon,ApproveButton,RejectButton,Spinner, Center} from '../../components/styles/Admin.style';
import {launchDate,getCurrentLocalDate,getLocalDateTimeFromUTC} from '../../utils/date';
import {editResourceWithAdminAuth} from '../../utils/resource';
import useFetch from '../../hooks/useFetch'
import url from '../../config/url';
import AdminPIN from '../../components/AdminPIN'
import Reject from '../../components/Reject';
import Pages from '../../components/Pagination'
const fields = ['','date','mbank','recipient','amount','user','status'];

export default () =>{ 
    const isMobile = useMediaQuery({maxWidth:768})
    const {appData,admin} = useAdminAuth()
    const accesses = admin?.accesses
    const {socket} = useSocket()
    const {pendingCounts:{mbank},reducePendingCounts} = useNotification()
    const {thememode,themeData:{themeBackground}} = useTheme();
    const [searchParams,setSearchParams] = useSearchParams();
    const [status,user,recipient,gateway,fromDate,toDate,limit,page] = [searchParams.get('status')||'',searchParams.get('user')||'',searchParams.get('recipient')||'',searchParams.get('gateway')||'',searchParams.get('from-date')||'',searchParams.get('to-date')||'',searchParams.get('limit')||'',searchParams.get('page')||'']  ;
    const [changed,setChanged] = useState(0)
    const [loading,setLoading] = useState(false);
    const [failedID,setFailedID] = useState(null);
    const [history,setHistory] = useState({banks:[],pagination:{totalPages:1,currentPage:1}});
    const [hovered,setHovered] = useState(false)
    let errorlist= {width:'100%',marginBottom:'1.5rem'};
    let [filterTerm,setFilterTerm] = useState({status,recipient,gateway,fromDate,toDate,user,limit,page});
    const mbankIcon = appData?.mbanks ? Object.fromEntries(appData.mbanks.map(item=>[item.name,item.icon])):{};
    let hasAccess = accesses?.includes('modify-mbank-history')
     const msg = 'You don\'t have modify permission'

    const mbankURL = `${url.urlMBankHistory}?status=${status??'pending'}&user=${user}&recipient=${recipient}&mbankType=${mbankType}&from=${fromDate}&to=${toDate}&limit=${limit}&page=${page}`
    const {data,fetchLoader} = useFetch([mbankURL,changed]);
    
    useEffect(()=>{
        //document.addEventListener('click',e=>{if(failedID){setFailedID(null)}})
        reducePendingCounts('mbank')
        setSearchParams(prev=> {
            !(['pending','success','failed'].includes(status)) && prev.set('status','pending')
            !Number(limit)&&prev.set('limit','20')
            !Number(page)&&prev.set('page','1')
        },{replace:true})
    },[]);
    useEffect(()=>{
         if(admin) socket.emit('admin:mbank-history:seen',admin?.id);
    },[admin]);
    useEffect(()=>{
        setFilterTerm({status,recipient,gateway,fromDate,toDate,user,limit,page})
    },[status,user,recipient,gateway,fromDate,toDate,limit,page]);
                
                
                
    //const fetchMBankHistory = async (/*{page}*/) => {setLoading(true);
        /*try {
            let res = await fetch(`${url.urlMBankHistory}?status=${status.toUpperCase()}&user=${user}&recipient=${recipient}&from=${fromDate}&to=${toDate}&limit=${limit}&page=${page}`,{credentials:'include'});
            let data = await res.json();
            if(!res.ok) throw new Error(data.error ||'failed to fetch mbank history');
            setHistory(data/*.filter(d=>d.status==statusRef.current.value)*//*);
        } catch (e) {toast.error(e.message);}
        finally{setLoading(false);}
    }
    const changeStatus= async ({id,status,feedback},pin) =>{
        try {
            let res = await fetch(`${url.urlMBank}/${id}`,{
                    method: 'PATCH',
                    credentials: 'include',headers:{'Content-Type':'application/json','x-admin-pin':pin},
            })
            let data = await res.json();
            if(!res.ok) throw new Error(data.error ||'')//Error(data.error || '');
            toast.success(data.message);//fetchMBankHistory(/*{page:history.pagination.currentPage}*//*);
        }catch(e) {toast.error(e.message)}
    }    */
            
            
    const onStatusChange = (id,status,feedback) => {
        if(!hasAccess) {toast.info(msg);return}
        setFailedID(null);
        setLoading(true);
        AdminPIN([thememode,themeBackground],{cb:changeStatus,data:{url:`${url.urlMBank}/${id}`,status,feedback,onSuccess:e=>setChanged(new Date().getTime())}},'CONFIRM');
        setLoading(false);
    }
    /*const onFailed = (id,feedback)=>{
        if(!hasAccess) {toast.info(msg);return}
        AdminPIN([thememode,themeBackground],{cb:changeStatus,data:{id,status:'FAILED',feedback}},'REJECT')
    }*/
                      
    const filter = e =>{
        e.preventDefault();let fd={status:e.target.status.value,recipient:e.target.recipient.value.trim(),gateway:e.target.gateway.value.trim(),fromDate:e.target.fromDate.value,toDate:e.target.toDate.value,user:e.target.user.value.trim(),limit:e.target.limit.value.trim()}
        setSearchParams(prev=>{prev.set('gateway',fd.gateway);prev.set('recipient',fd.recipient);prev.set('user',fd.user);prev.set('from',fd.fromDate);prev.set('to',fd.toDate);prev.set('limit',fd.limit||'20');return prev},{replace:true})  //  
    }
    const filterParams = e=> setFilterTerm(prev=>({...prev,[e.target.name]:e.target.value}))
    const pageNav = p=> setSearchParams(prev=>{prev.set('page',p);return prev});
      const handleStatusChange = e => setSearchParams(prev=>{prev.set('status',e.target.value);return prev})
                      
                          
                              
                              
                              
                        
        
    return !accesses?.includes('mbank-history')?<Center><p>Don't have MBank permission</p></Center>:<div style={{width:'100%', height:'calc(100vh - 4rem)'}} onClick={e=>setFailedID(null)}>
        <h4 style={{marginBottom:'4rem'}}>MBank History</h4>
                   <FlexH x='space-between'>
                        <Select style={{width:'9rem'}} value={status} onChange={handleStatusChange}>
                            <option value='pending'>Pending</option>
                            <option value='success'>Success</option>
                            <option value='failed'>Failed</option>
                        </Select>
            <form onSubmit={filter}>
                <FlexH x='space-between' y='center'>
                    <Field value={filterTerm.limit} name='limit' x='4' min='10' max='100' step='5' onChange={filterParams}/>
                    <Field x='8' value={filterTerm.user} name='user' placeholder='user' onChange={filterParams}/>
                    <Field x='8' value={filterTerm.recipient} name='recipient' placeholder='recipient' onChange={filterParams}/>
                    <Field x='8' value={filterTerm.gateway} name='gateway' placeholder='gateway' onChange={filterParams} list='gateways'/>
                    <datalist id='gateways'>{appData?.mbanks?.map((m,i)=> <option key={i} value={m.name}/>)}</datalist>  
                    <div style={{minWidth:'5rem',height:'auto'}}>
                         <DatePicker value={filterTerm.fromDate} type='date' name='fromDate' min={launchDate} max={getCurrentLocalDate()} onChange={filterParams}/>
                         <DatePicker value={filterTerm.toDate} type='date' name='toDate' min={launchDate} max={getCurrentLocalDate()} onChange={filterParams}/>
                    </div>
                    <button type='submit' disabled={fetchLoader}>filter</button>
                </FlexH>
            </form>
                    </FlexH>
            <ScrollViewV style={{width:'100%',height:'70%',marginTop:'4rem'}}>
                <ScrollViewH style={{width:'100%',height:'100%'}}>{data?.mbanks?.map(({_id,updatedAt,mbankType,recipient,amount,transactionType,user,status,modifiedBy})=> <StripedList   key={_id} style={{width:isMobile?'64rem':'87rem',fontSize:'1.2rem'}}>
                    <div style={{width:'20%'}} onMouseOver={e=>setHovered(true)} onMouseOut={e=>setHovered(false)}>{hovered?formatDistanceToNow(updatedAt,{addSuffix:true}): getLocalDateTimeFromUTC(updatedAt)}</div>
                    <div style={{width:'20%'}}><TinyIcon src={mbankIcon[mbankType]}/> {transactionType}</div>
                    <div style={{width:'20%'}}>{recipient}</div>
                    <div style={{width:'15%'}}>&#2547;{amount}</div>
                    <div style={{width:'15%'}}>{user?.username}</div>
                    <div style={{marginLeft:'auto',width:'10%',}}>
                    {status=='PENDING' && <div style={{width:'10%',position:'relative'}}><ApproveButton onClick={e=>onStatusChange(_id,'SUCCESS','')} disabled={loading||!hasAccess}>OK</ApproveButton><RejectButton onClick={e=>{e.stopPropagation();setFailedID(_id)}} disabled={loading||!hasAccess}>Reject</RejectButton>
                        {failedID==_id && <Reject belong={{id:_id,user}} handleFailed={onStatusChange}/>}
                    </div> : <div>{modifiedBy.username}</div>}
                    </div>
                </StripedList>)}
            </ScrollViewH></ScrollViewV>
        <GapV x='2'/>{data?.pagination?.totalPage>1&& <PaginationBar><Pages totalPage={data?.pagination?.totalPage} currentPage={data?.pagination?.currentPage} changePage={e=>pageNav(e)}/></PaginationBar>}
                                                                                                        </div>
}
