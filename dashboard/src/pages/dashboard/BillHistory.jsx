import {useEffect,useState} from 'react'
import {useSearchParams} from 'react-router-dom';
import {useMediaQuery} from 'react-responsive';
import {toast} from 'react-toastify';
import {formatDistanceToNow} from 'date-fns';
import Skeleton from 'react-loading-skeleton';
import {useTheme} from '../../contexts/ThemeContext';
import {useSocket} from '../../contexts/SocketContext'
import {useNotification} from '../../contexts/NotificationContext'
import {useAdminAuth} from '../../contexts/AdminAuthContext'
import {ScrollViewV,ScrollViewH,FlexH,GapV,StripedList,PaginationBar,ApproveButton,RejectButton,Field,DatePicker,Select,Center,Loader,Spinner} from '../../components/styles/Admin.style';
import {launchDate,getCurrentLocalDate,getLocalDateTimeFromUTC} from '../../utils/date';
import useFetch from '../../hooks/useFetch'
import copyToClipboard from '../../utils/copyToClipboard';
import url from '../../config/url';
import Pages from '../../components/Pagination'
import Reject from '../../components/Reject'
import AdminPIN from '../../components/AdminPIN';
const fields = ['','',''];
const billTypes = ['Electricity','Internet','Cable TV','Gas','Water'];

export default () =>{ 
    const isMobile = useMediaQuery({maxWidth:768}) //|| '';
    const {admin} = useAdminAuth()
    const accesses = admin?.accesses             //
    const {socket} = useSocket()
    const [searchParams,setSearchParams] = useSearchParams()
    const {thememode,themeData:{themeBackground},modeData} = useTheme();
    const {pendingCounts:{bill},reducePendingCounts} = useNotification();
    const [status,user,type,ac,fromDate,toDate,limit,page] = [searchParams.get('status'),searchParams.get('user')||'',searchParams.get('type')||'',searchParams.get('ac')||'',searchParams.get('from-date')||'',searchParams.get('to-date')||'',searchParams.get('limit')||'20',searchParams.get('page')];
      
      const errorlist = {width:'100%',marginBottom:'1.5rem'};
    const [hovered,setHovered] = useState(false);
    const [loading,setLoading] = useState(false);
    const [changed,setChanged] = useState(0)
    const [failedID,setFailedID] = useState(null);
    const [history,setHistory] = useState({bills:[],pagination:{totalPage:1,currentPage:1}});
    const [filterTerm,setFilterTerm] = useState({status,user,type,ac,fromDate,toDate,limit,page});
    //const today = (new Date()).toISOString().split('T')[0]
    const [hover,setHover] = useState(false);
    let hasAccess = accesses?.includes('modify-bill-history');
    const msg = 'You don\'t have modify permission'
      const billURL = `${url.urlBillHistory}?status=${status?.toUpperCase()||'pending'}&user=${user}&ac=${ac}&type=${type}&from=${fromDate}&to=${toDate}&limit=${limit}&page=${page}`;
      const {data} = useFetch([billURL,changed]);

    useEffect(()=>{
        reducePendingCounts('bill')
        setSearchParams(prev=> {
        //return ()=>document.removeEventListener('click',removePop)
            !status && prev.set('status','pending')
            !Number(page) && prev.set('page','1')
            return prev
        })
    },[]);
    useEffect(()=>{
        if(admin) socket.emit('admin:bill-history:seen',admin?.id);
    },[admin]);
          
    useEffect(()=>{
        //fetchBillHistory(/*{page:1}*/);
        setFilterTerm( {status,user,type,ac,fromDate,toDate,limit,page});
    }, [status,user,type,ac,fromDate,toDate,limit,page]) 
        //const fetchBillHistory = async (/*{page}*/) => {setLoading(true);
                /*let res = await fetch(`${url.urlBillHistory}?status=${status.toUpperCase()}&user=${user}&type=${type.toLowerCase()}&ac=${ac}&from=${fromDate}&to=${toDate}&limit=${limit}&page=${page}`,{credentials:'include'});
                let data = await res.json();
                if(!res.ok) throw new Error(data.error || 'failed');
                //if(data.length)caches[status] = data;
                setHistory(data/*.filter(d=>d.status==statusRef.current.value)*//*);
            }catch(e) {toast.error(e.message)}
            finally{setLoading(false);}

    const changeStatus = async ({id,status,feedback},pin) =>{
          //if(!accesses?.includes('modify-bill-history')) {toast.info('you don\'t have bill modify permission');return}
            let res = await fetch(`${url.urlBill}/${id}`,{
                    method: 'PATCH',
                    credentials: 'include',
                    headers:{'Content-Type':'application/json','x-admin-pin':pin},
            })
            let data = await res.json();
            if(!res.ok) throw new Error(data.error|| 'failed to change bill status');
            //let moved = cache['pending'].splice(cache['pending'].findIndex(i=>i.id===hitId),1)[0]     //'failed')
            //cache[status] && cache[status].unshift(moved)
            toast.success(data.message);//fetchBillHistory(/*{page:history.pagination.currentPage}*//*);
    }
               if(!hasAccess) {toast.info(msg);return}
    const onFailed = (id,feedback) =>{
               if(!hasAccess) {toast.info(msg);return}
        AdminPIN([thememode,themeBackground],{cb:changeStatus,data:{id,status:'FAILED',feedback}},'REJECT')
    }*/
    const onStatusChange = (id,status,feedback) => {
        if(!hasAccess) {toast.info(msg);return}
        setFailedID(null);
        setLoading(true)
        AdminPIN([thememode,themeBackground],{cb:changeStatus,data:{url:`${url.urlBill}/${id}`,status,feedback,onSuccess:e=>setChanged(new Date().getTime())}},'CONFIRM');
        setLoading(false);
    }
                      
    const filterParams = e=> setFilterTerm(prev=>({...prev,[e.target.name]:e.target.value}));
    const pageNav = p=> setSearchParams(prev=>{prev.set('page',p);return prev})
    const handleStatusChange = e => setSearchParams(prev=>{prev.set('status',e.target.value);return prev});
                          
    const filter = (e) =>{
        e.preventDefault();let fd=e.target
        setSearchParams(prev=>{prev.set('ac',fd.ac.value.trim());prev.set('user',fd.user.value.trim());prev.set('type',fd.type.value.toLowerCase());prev.set('from-date',fd.fromDate.value);prev.set('to-date',fd.toDate.value);prev.set('limit',fd.limit||'20');return prev},{replace:true})
            
    }
                      
                      
                        {/*<label htmlFor='to'>to</label><br/>*/} 
                      
                      
                
    return !accesses?.includes('bill-history')?<Center><p>Don't have bill history permission</p></Center>:(fetchLoader?<Skeleton count={20}/>:<div style={{width:'100%',height:'calc(100vh - 4rem'}} onClick={e=>setFailedID(null)}>
        <h4 style={{marginBottom:'4rem'}}>Utility-Bill History</h4>
        {/*<FlexH x='space-between' y='center'>*/}
               <FlexH x='space-between'>
                    <Select style={{width:'10rem'}} onChange={handleStatusChange} value={status} /*onChange={e=>{cache[e.target.value]?setHistory(cache[e.target.value]):fetchBillHistory(e.target.value)}}*/ >
                        <option value='pending'>Pending</option>
                        <option value='success'>Success</option>
                        <option value='failed'>Failed</option>
                    </Select>
            <form  onSubmit={filter}>
                <FlexH x='space-between' y='center' style={{width:'100%'}}>
                <div>  <Field value={filterTerm.limit} name='limit' x='4' min='10' max='100' step='5' onChange={filterParams}/></div>
                    {/*<div style={{minWidth:'5rem',height:'auto'}}><label htmlFor='reseller'>reseller</label><br /></div>*/}
                    <Field x='8' value={filterTerm.user} name='user' placeholder='user' onChange={filterParams}/>
                    <div>
                        <Field x='8' name='type' value={filterTerm.type} list='bill-types' placeholder='Bill Types' onChange={filterParams}/>
                        <datalist id='bill-types'>
                            {/*<option value=''>bill type</option>*/}
                            {billTypes.map((type,i)=> <option key={i} value={type}/>)}
                        </datalist>
                    </div>
                    {/*<div style={{minWidth:'5rem',height:'auto'}}><label htmlFor='ac'>AC Number</label><br /></div>*/}
                    <Field x='8' value={filterTerm.ac} name='ac' placeholder='AC' onChange={filterParams}/>
                    <div style={{minWidth:'5rem',height:'auto'}}>
                        <DatePicker onChange={filterParams} value={filterTerm.fromDate} type='date' name='fromDate' min={launchDate} max={getCurrentLocalDate()}/>
                        <DatePicker onChange={filterParams} value={filterTerm.toDate} type='date' name='toDate' min={launchDate} max={getCurrentLocalDate()}/>
                    </div>
            <button type='submit'>filter</button>
                </FlexH>
        
            </form>{/*</FlexH>*/}
                </FlexH>
        {/*<List collection={history}>*/}{/*loading?<Spinner animation='border' role='status'></Spinner>:*/}<ScrollViewV style={{width:'100%',height:'70%',marginTop:'4rem'}}>
            <ScrollViewH style={{width:'100%',height:'100%'}}>{/*<FlexH x='flex-start' y='center'>{fields.map((f,i)=> <div key={i}>{f}</div>)}</FlexH>*/}
                {data?.bills?.map(({_id,billType,updatedAt,acNumber,amount,expireDate,user,status,modifiedBy})=> <StripedList  style={{width:isMobile?'64rem':'100%',fontSize:'1.2rem'}} key={i}>
                    <div style={{width:'20%'}} onMouseOver={e=>setHovered(true)} onMouseOut={e=>setHovered(false)}>{hovered?formatDistanceToNow(updatedAt,{addSuffix:true}): getLocalDateTimeFromUTC(updatedAt)}</div>
                    <div onMouseOver={e=>setHover(true)} onMouseOut={e=>setHover(false)} onClick={e=>copyToClipboard(acNumber)} style={{width:'25%'}}>{hover?billType:acNumber}</div>
                    <div style={{width:'15%'}}>{Object.values(amount||{}).reduce((a,b)=>a+b,0)}</div>
                {/*<div>{billMonth}</div>*/}
                    <div style={{width:'15%'}}>{expireDate}</div>
                    <div style={{width:'15%'}}>{user?.username}</div>
                    <div style={{width:'10%',marginLeft:'auto'}}>
                    {status=='PENDING' ? <div style={{position:'relative'}}>
                        <ApproveButton onClick={e=>onStatusChange(_id,'SUCCESS')} disabled={loading||!hasAccess}>OK</ApproveButton><RejectButton onClick={e=>{e.stopPropagation();setFailedID(_id)/*setID(_id)*/}} disabled={loading||!hasAccess}>Reject</RejectButton>
                        {failedID==_id&&<Reject belong={{id:_id,user}} handleFailed={onStatusChange}/>}
                    </div> : <div>{modifiedBy.username}</div>}
                    </div>
                </StripedList>)}
            </ScrollViewH></ScrollViewV>
            <GapV x='2'/>{data?.pagination?.totalPage>1&& <PaginationBar><Pages totalPage={data?.pagination?.totalPage} currentPage={data?.pagination?.currentPage} changePage={e=>pageNav(e)} /></PaginationBar>}
        {/*</List>*/}{/*loading && <Loader><Spinner></Spinner></Loader>*/}  
    </div>)
    {/*:<div style={{background:backPrimary, color:textPrimary}}><Row>
                <span>recipient</span><br /><br />
                <span>amount</span><br /><br />
                <span>feedback</span><br />
            </Col>
                <span>{customer}</span><br /><br />
                <span>{amount}</span><br /><br />
                <select ref={feedbackRef}>
                    <option value='expired'>unavailable</option>
                    <option value='invalid'>invalid</option>
                    <option value='error'>error</option>
                </select><br />
            </Col><FlexH>
                <Button onClick={e=>setCancel(false)}>cancel</Button>
                <Button onClick={e=>changeStatus(ID,'failed',feedbackRef.current.value)}>ok</Button>
            </FlexH>
        </Row></div>*/}
}
