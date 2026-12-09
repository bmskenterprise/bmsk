import {useEffect,useState,} from 'react';
import {useSearchParams,} from 'react-router-dom';
import {toast} from 'react-toastify';
import {formatDistanceToNow} from 'date-fns';
import {MdCancel} from 'react-icons/md';
import {useMediaQuery} from 'react-responsive'
import {balanceTypes} from '../../../Preferences.json'
import {useTheme} from '../../contexts/ThemeContext'
import {useSocket} from '../../contexts/SocketContext'
import {useNotification} from '../../contexts/NotificationContext';
import {useAdminAuth} from '../../contexts/AdminAuthContext'
import {launchDate,getCurrentLocalDate,getLocalDateTimeFromUTC} from '../../utils/date';
import {ScrollViewV,ScrollViewH,FlexH,GapH,GapV,StripedList,Field,DatePicker,Select,TinyIcon,ApproveButton,RejectButton,PaginationBar,Center,Loader,Spinner} from '../../components/styles/Admin.style';
import changeStatus from '../../utils/changeStatus';
import useFetch from '../../hooks/useFetch'
import url from '../../config/url.js';
import Reject from '../../components/Reject'
import AdminPIN from '../../components/AdminPIN';
import Pages from '../../components/Pagination'

export default  () =>{
    const isMobile = useMediaQuery({maxWidth:768});
    const {thememode,themeData:{themeBackground},modeData:{backPrimary,textPrimary}} = useTheme();
    const {appData,admin} = useAdminAuth();
    const accesses = admin?.accesses
    const {socket} = useSocket()  ;
    const {failedCounts:{deposit},reducePendingCounts} = useNotification();
    const [searchParams,setSearchParams] = useSearchParams()
    const [status,user,txn,gateway,/*type,*/fromDate,toDate,limit,page] = [searchParams.get('status')||'pending',searchParams.get('user')||'',searchParams.get('txn')||'',searchParams.get('gateway')||'',/*searchParams.get('type')||'',*/searchParams.get('from')||'',searchParams.get('to')||'',searchParams.get('limit')||'20',searchParams.get('page')||'1']  ;
    const [hovered,setHovered] = useState(false);
    const [failedId,setFailedId] = useState(null);
    const [loading,setLoading] = useState(false);
    const [depositHistory, setDepositHistory] = useState({deposits:[],pagination:{totalPage:1,currentPage:1,limit:20}});
    const mbankIcons = appData?.mbanks ? Object.fromEntries(appData.mbanks.map(item=>[item.name,item.icon])) :{};
    const errorlist = {width:'100%',marginBottom:'1rem'}
    const [changed,setChanged] = useState(0)
    const [selected,setSelected] = useState([])
    let [filterTerm,setFilterTerm]=useState({status,user,txn,gateway,/*type,*/fromDate,toDate,limit,page});
    let hasAccess = accesses?.includes('modify-deposit-history');
    let msg = 'You don\'t have modify permission'
    const depositURL = `${url.urlDepositHistory}?status=${status?.toUpperCase()}&user=${user}&txn=${txn}&gateway=${gateway}&from=${fromDate}&to=${toDate}&limit=${limit}&page=${page}`;
      const {data,fetchLoader} = useFetch([depositURL,changed]);
    //const {backPrimary,textPrimary} = modeData
    //const gateway = searchParams.get('gateway') || '';
    /*const check = (id)=>{
        let i=selected.indexOf(id)
        if(0<=i){setSelected(prev=> prev.filter(i=>i!=id))}
        else{setSelected(prev=> [...prev,String(id)]);}
    };*/
    //const {start,clear} = useLongPress(check)//if(data.length)cache[status]=data;

    useEffect(()=>{
        reducePendingCounts('deposit')
        setSearchParams(prev=> {
            !status&& prev.set('status','pending')
            !Number(page)&& prev.set('page','1')
            return prev
        },{replace:true})
    }, [])
    useEffect(()=>{
        if(admin) socket.emit('admin:deposit-history:seen',admin?.id)
    }, [admin])
    
    useEffect(()=>{
        setFilterTerm ({status,user,txn,gateway,/*type,*/fromDate,toDate,limit,page});
    },[status,user,txn,gateway,/*type,*/fromDate,toDate,limit]);
    
    //const fetchDepositHistory = async (/*{page}*/) =>{ 
            //setLoading(true)
                /*let res = await fetch(`${url.urlDepositHistory}?status=${status.toUpperCase()}&user=${user}&txn=${txn}&gateway=${gateway}&type=${type}&from=${fromDate}&to=${toDate}&limit=${limit}&page=${page}`,{credentials:'include'});
                let data = await res.json();
                if(!res.ok) throw new Error(data.error||'failed to fetch history');
                setDepositHistory(data/*.filter(d=>d.status==statusRef.current.value)*//*);
            //finally { setLoading(false); }
        
        //if(!accesses?.includes('modify-deposit-history')) {toast.info('you don\'t have deposit modify permission');return}  //
        
        
                
                 
                 
                 
                 
            
                
                  
            
         
        
    
    /*deleteTXN    setLoading(true)
                        let res= await fetch(
                            url.urlDepositInit,
                            {
                                method:'DELETE',
                                headers:{'Content-Type':'application/json','x-admin-pin':admin.adminPIN},
                                body:JSON.stringify({ids:selected})
                            }
                        );
                        let data= await res.json();
                        if(!res.ok) throw new Error(data.error||'Error Fetching Data')
                        toast.success('Transaction Deleted Successfully')
                    }catch(err){toast.error(err.message)}
                    finally{setLoading(false)}
                }*/
                      
    const onStatusChange = (id,status,feedback) => {
        if(!hasAccess) {toast.info(msg);return}
        setFailedId(null);
        setLoading(true)
        AdminPIN([thememode,themeBackground],{cb:changeStatus,data:{url:`${url.urlDeposit}/${id}`,status,feedback,onSuccess:e=>setChanged(new Date().getTime())}},'OK');
        setLoading(false)
    }
    const onFailed = (id,feedback) => {
        if(!hasAccess) {toast.info(msg);return}
    }
                          
    const filter = (e) =>{e.preventDefault()
        setSearchParams(prev=>{prev.set('user'e.target.user.value.trim());prev.set('txn',e.target.txn.value.trim());prev.set('gateway',e.target.gateway.value.trim());prev.set('from',e.target.fromDate.value);prev.set('to',e.target.toDate.value);prev.set('limit',e.target.limit.value.trim());return prev},{replace:true});/*let filtered=cache[statusRef.current.value].filter(d=>{
            for(let j in filterObj){
                if(!d[j].includes(filterObj[j]))return false;}
            if(fromDateRef.current.value && d.createdAt<fromDateRef.current.value)return false;
            if(toDateRef.current.value && d.createdAt>toDateRef.current.value)return false;
            return true;
        });setDepositHistory(filtered)*///fetchDepositHistory({page:1});
    }
    const filterParams = e=> setFilterTerm(prev=>({...prev,[e.target.name]:e.target.value}))    // (err) { toast.error(err.message); }
    const pageNav = p=> setSearchParams(prev=>{prev.set('page',p);return prev})
                      
    return !accesses?.includes('deposit-history')?<Center><p>Don't have deposit history permission</p></Center>:<div style={{background:backPrimary,height:'calc(100vh - 4rem)'}} onClick={e=>setFailedId(null)}><h4 style={{marginBottom:'4rem'}}>Deposit History</h4>
                {/*!init&&statusRef.current.value=='PENDING' && <div><Button onClick={e=>setInit(true)}>Add Tnx</Button></div>*/}
                   <FlexH x='space-between'><Select value={status} style={{width:'9rem'}} onChange={handleStatusChange}  /*onChange={e=>setStatus(e.target.value){cache[e.target.value]?setDepositHistory(cache[e.target.value]):fetchDepositHistory(e.target.value)}}*/ >
                            <option value='pending'>Pending</option>
                            <option value='success'>Success</option>
                            <option value='failed'>Failed</option>
                        </Select>
                {/*{selected[0]?<button onClick={e=>deleteInit(selected,deleteTxn)}><FaTrash/></button> :*/}<form onSubmit={filter}>
                <FlexH x='space-between' style={{gap:'0 2rem'}}>
                    <Field value={filterTerm.limit} name='limit' min='10' max='100' x='5' onChange={filterParams}/>
                    <div style={{minWidth:'5rem',height:'auto'}}>
                    <Field x='8' value={filterTerm.user} name='user' placeholder='user' list='levels' onChange={filterParams}/>
                    <datalist id='levels'>{appData?.userLevels?.map(l=><option key={l.name} value={l.name}/>)}</datalist>
                    </div>
                    <div style={{minWidth:'5rem',height:'auto'}}>
                    <Field x='8' value={filterTerm.txn} name='txn' placeholder='txn' onChange={filterParams}/></div>
                    <div> <Field x='8' name='gateway' value={filterTerm.gateway} list='mbanks' placeholder='gateway' onChange={filterParams}/>
                    <datalist id='mbanks'>{appData?.mbanks.map((mb,i)=> <option key={i} value={mb.name}/>)}</datalist></div>
                    {/*<div>  <Field x='8' list='types' name='type' placeholder='type' value={filterTerm.type} onChange={filterParams}/>
                    <datalist id='types'>{balanceTypes.map((mb,i)=> <option key={i} value={mb}/>)}</datalist></div>*/}
                    <div style={{minWidth:'5rem',height:'auto'}}>
                        {/*<label htmlFor='from'>from</label><br/>*/}<DatePicker  type='date' value={filterTerm.from} name='fromDate' min={launchDate} max={getCurrentLocalDate()} onChange={filterParams}/>
                        {/*<label htmlFor='to'>to</label><br/>*/}<DatePicker  type='date' value={filterTerm.to} name='toDate' min={launchDate} max={getCurrentLocalDate()} onChange={filterParams}/>
                    </div>
                    <button type='submit'>filter</button>
                    </FlexH> 
                </form></FlexH>
                    {/*<Form.Control type='text' placeholder='Ref' />
                    <Form.Control.Feedback>{errors?.ref }</Form.Control.Feedback>
                </Form.Group>
                <Form.Group>
                    <Form.Control type='text' placeholder='Username' />
                        <Form.Control.Feedback>{errors?.username }</Form.Control.Feedback>
                </Form.Group>
                <Form.Group>
                    <Form.Control type='text' placeholder='Transaction ID' />
                    <Form.Control.Feedback>{errors?.txn }</Form.Control.Feedback>
                </Form.Group>
                <Form.Group>
                    <Form.Control type='number' placeholder='Transaction Amount' />
                </Form.Group>
                <Form.Group>
                    <Form.Control type='number' placeholder='Admin PIN' />
                </Form.Group></Form>*/}
            <ScrollViewV style={{width:'100%',height:'70%',marginTop:'4rem'}}>
            <ScrollViewH style={{width:'100%',height:'100%'}}>
                {/*<thead><tr>{fields.map((f,i)=> <th key={i}>{f}</th>)}</tr></thead><tbody>*/}
                {data?.deposits?.map(({_id,updatedAt,txn,screenshot,user,amount,extra,status,gateway,modifiedBy})=> <StripedList style={{width:isMobile?'64rem':'100%',fontSize:'1.2rem'}} key={_id}/*onMouseDown={e=>start(_id)} onMouseUp={clear} onMouseLeave={clear} onTouchStart={e=>start(_id)} onTouchEnd={clear} onTouchCancel={clear} style={{marginBottom:'1rem'}}*/ >
                    <div style={{width:'25%'}} onMouseOver={e=>setHovered(true)} onMouseOut={e=>setHovered(false)}>{hovered?formatDistanceToNow(updatedAt,{addSuffix:true}): getLocalDateTimeFromUTC(updatedAt)}</div>
                    <div style={{width:'20%'}}>{user?.username}</div>
                    <FlexH y='center' style={{width:'30%'}}><TinyIcon src={mbankIcons[gateway]}/><GapH x='0.5'/>{txn||(screenshot&&<TinyIcon src={screenshot} onClick={e=>window.open(screenshot)}/>)}</FlexH>
                    {/*<div style={{width:'15%'}}>{balanceType}</div>*/}
                    <div style={{width:'15%'}}>&#2547;{amount} {/*<small>({extra})</small>*/}</div>
                    {/*<td>{billMonth}</td>*/}
                    <div style={{width:'10%',marginLeft:'auto'}}>
                    {status=='PENDING'?<div style={{position:'relative'}}>
                        <ApproveButton onClick={e=>onStatusChange(_id,'SUCCESS','')} disabled={loading||!hasAccess}>OK</ApproveButton><RejectButton onClick={e=>{e.stopPropagation();setFailedId(_id)}} disabled={loading||!hasAccess}>Reject</RejectButton>
                        {failedId==_id&&<Reject belong={{id:_id,user}} handleFailed={onStatusChange}/>}
                    <div>: <div>{modifiedBy.username}</div>
                    </div>
                            
                            
                            
                        
                    </div>}
                </StripedList>)}{/*</tbody>*/}</ScrollViewH>
                </ScrollViewV>
            <GapV x='2'/>{data?.pagination?.totalPage>1&& <PaginationBar><Pages totalPage={data?.pagination?.totalPage} currentPage={data?.pagination?.currentPage} changePage={e=>pageNav(e)}/></PaginationBar>}
            {/*loading&&<Loader><Spinner/></Loader>*/}  
        </div>
}
