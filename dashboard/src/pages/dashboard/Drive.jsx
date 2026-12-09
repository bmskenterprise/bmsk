import {useEffect,useState} from 'react'
import {useNavigate,useSearchParams} from 'react-router-dom'
import {toast} from 'react-toastify';
import {useMediaQuery} from 'react-responsive';
import {formatDistanceToNow} from 'date-fns';
import Skeleton from 'react-loading-skeleton'
import {useTheme} from '../../contexts/ThemeContext';
import {useSocket} from '../../contexts/SocketContext'
import {useNotification} from '../../contexts/NotificationContext';
import {useAdminAuth} from '../../contexts/AdminAuthContext';
import {useTelecom} from '../../contexts/TelecomContext';
 import {ScrollViewV,ScrollViewH,FlexH,GapH,GapV,Center,StripedList,Field,Select,DatePicker,ApproveButton,RejectButton,TinyIcon,PaginationBar} from '../../components/styles/Admin.style';
import {launchDate,getCurrentLocalDate,getLocalDateTimeFromUTC} from '../../utils/date';
import useFetch from '../../hooks/useFetch'
import url from '../../config/url'
import copyToClipboard from '../../utils/copyToClipboard'
import Pages from '../../components/Pagination';
import AdminPIN from '../../components/AdminPIN';
import Reject from '../../components/Reject'

export default () => {
    const isMobile = useMediaQuery({maxWidth:768})
    const {admin} = useAdminAuth()
    const accesses = admin?.accesses
    const {telecoms,icons} = useTelecom();
    const {socket} = useSocket()
    const {thememode,modeData,themeData:{themeBackground}} = useTheme();
    const {pendingCounts:{drive},reducePendingCounts} = useNotification();
    const [searchParams,setSearchParams] = useSearchParams()
    const [status,user,telecom,recipient,fromDate,toDate,limit,page] = [searchParams.get('status'),searchParams.get('user')||'',searchParams.get('telecom')||'',searchParams.get('recipient')||'',searchParams.get('from')||'',searchParams.get('to')||'',searchParams.get('limit')||'20',searchParams.get('page')]  ;
         
    const [hovered,setHovered] = useState(false);
    //const [hitData, setHitData] = useState({hits:[],pagination:{limit:20,currentPage:1,totalPage:1}});
     const [loading,setLoading] = useState(false);
     const [changed,setChanged] = useState(0);const [failedID,setFailedID] = useState(null);
    //let today = (new Date()).toISOString().split('T')[0];
    let [filterTerm,setFilterTerm]= useState({status,telecom,user,fromDate,toDate,recipient,limit,page})
    let hasAccess = accesses?.includes('modify-drive-history')
    const msg = 'You don\'t have modify permission'
    const driveURL = `${url.urlDriveHit}?status=${status?.toUpperCase()}&user=${user}&recipient=${recipient}&telecom=${telecom}&from=${fromDate}&to=${toDate}&limit=${limit}&page=${page}`
      const {data,fetchLoader} = useFetch([driveURL,changed])

    useEffect(e=>{
        reducePendingCounts('drive')
        setSearchParams(prev=> {//document.addEventListener('click',e=>{if(failedID)setFailedID(null)})
            !status && prev.set('status','pending') 
            !Number(page) && prev.set('page','1')
            return prev;
        },{replace:true})
    },[]);
    useEffect(()=>{
        if(admin) socket.emit('admin:drive-history:seen',admin?.id)
    },[admin]);
    useEffect(e=>{
        setFilterTerm({status,telecom,user,fromDate,toDate,recipient,limit,page})       //<td>{}</td>
    }, [status,telecom,user,recipient,fromDate,toDate,limit,page])
    
    //const fetchDriveHits = async (/*{page}*/)=>{
            /*let res = await fetch(`${url.urlDriveHit}?status=${status.toUpperCase()}&telecom=${telecom}&user=${user}&recipient=${recipient}&from=${fromDate}&to=${toDate}&page=${page}&limit=${limit}`,{credentials: 'include'})
            let data = await res.json();
            if(!res.ok) throw new Error(data.error || 'failed')
            //setHitData(data/*hits.map(i=> ({...i,selected:false}))*//*)
            //if(data.length)cache[statusRef.current.value] = data;setDrives(cache[statusRef.current.value])
        }catch(e){toast.error(e.message)}
    };

                
                
                
    const changeStatus = async ({id,status,feedback},pin) =>{
        //if(!accesses?.includes('modify-drive-history')) {toast.info('You don\'t have modify permission');return}
        try{
            let res = await fetch(`${url.urlDriveHit}/${id}`,{
                    method: 'PATCH',
                    credentials: 'include',headers:{'Content-Type':'application/json','x-admin-pin':pin},
            })
            let data = await res.json();
            if(!res.ok) throw new Error(data.error || 'failed')
            //let moved = cache['pending'].splice(cache['pending'].findIndex(i=>i.id===hitId),1)[0]
            //if(cache[status]) cache[status].unshift(moved)
            /*setHitData(cache['pending'])*//*setHitData(data);setID(null)
        }catch(e){toast.error(e.message)}
        finally{setLoading(false)}
    }*/
    const onStatusChange = (id,success,feedback) => {
        if(!hasAccess) {toast.info(msg);return}
        setFailedID(null)
        setLoading(true)
        AdminPIN([thememode,themeBackground],{cb:changeStatus,data:{`${url.urlDriveHit}/${id}`,status,feedback,onSuccess:e=>setChanged(new Date().getTime())}},'CONFIRM')
        setLoading(false)
    }
    const onFailed = async (id,feedback)=>{
        if(!hasAccess) {toast.info(msg);return}
        AdminPIN([thememode,themeBackground],{cb:changeStatus,data:{id,status:'FAILED',feedback}},'REJECT')
    }
        
        /*try{
        }catch(err) { toast.error('failed to copy to clipboard') }
    };*/
    const filter = (e)=> {
        e.preventDefault();
        let form=e.target
        setSearchParams(prev=>{prev.set('telecom',form.telecom.value.trim());prev.set('user',form.user.value.trim());prev.set('recipient',form.recipient.value.trim());prev.set('from',form.fromDate.value);prev.set('to',form.toDate.value);prev.set('limit',form.limit.value.trim()||'20');return prev},{replace:true});//fetchDriveHits({page:1})
            /*for(let j in filterObj){
                if(!d[j].includes(filterObj[j]))return false;}
            if(fromDateRef.current.value && d.createdAt<fromDateRef.current.value)return false;
            if(toDateRef.current.value && d.createdAt>toDateRef.current.value)return false;
        });setHits(filtered)*/
    }
    const filterParams = e=> setFilterTerm(prev=>({...prev,[e.target.name]:e.target.value}))
    const pageNav = p=> setSearchParams(prev=>{prev.set('page',p);return prev})
    const handleStatusChange = e => setSearchParams(prev=>{prev.set('status',e.target.value);return prev});

                  
                  
    return !accesses?.includes('drive-history')?<Center><p>Don't have drive history permission</p></Center>: <div style={{height:'calc(100vh - 4rem)'/*,color:textPrimary*/}}>
       <div><h4 style={{marginBottom:'4rem'}}>Drive</h4>{/*<IconButton style={{float: 'right'}}><BsPrinter/></IconButton>*/}</div>
                    <FlexH x='space-between'><Select style={{width:'9rem'}} value={status} onChange={handleStatusChange} /*onChange={e=>{cache[e.target.value]?setHits(cache[e.target.value]):fetchDriveHits()}}*/>
                        <option value='pending'>Pending</option>
                        <option value='success'>Success</option>
                        <option value='failed'>Failed</option>
                    </Select>
         <form onSubmit={filter}>
            <FlexH x='space-between' style={{gap:'0 2rem'}}>
                     <Field value={filterTerm.limit} name='limit' x='5' min='10' max='100' onChange={filterParams}/>
                <Field x='8' name='user' <Field x='8' name='user' placeholder='username' value={filterTerm.user} onChange={filterParams}/><Field x='8' name='recipient' placeholder='recipient' value={filterTerm.recipient} onChange={filterParams}/>
                   
                <Field x='8' name='telecom' value={filterTerm.telecom} placeholder='telecom' list='telecoms' onChange={filterParams}/><datalist id='telecoms'>{telecoms?.map(({_id,name})=> <option key={_id} value={name}/>)}</datalist>
                <div><DatePicker type='date' value={filterTerm.fromDate} name='fromDate' max={getCurrentLocalDate()} min={launchDate} onChange={filterParams}/><DatePicker type='date' value={filterTerm.toDate} name='toDate' max={getCurrentLocalDate()} min={launchDate} onChange={filterParams}/></div>
                  
                
                <button type='submit'>filter</button>
            </FlexH>
        </form></FlexH>
        <ScrollViewV style={{width:'100%',height:'70%',marginTop:'4rem'}}>
            <ScrollViewH style={{width:'100%',height:'100%'}}>
                {/*<tr>*/}
                    {/* <th><input type='checkbox' name='' id='' /></th> */}
                    {/*fields.map(f=> <th>{f}</th>)</tr>*/}
                
                {data?.hits?.map(({_id,updatedAt,drive,recipient,user,status,modifiedBy})=> <StripedList style={{width:isMobile?'64rem':'100%'}}  key={_id}>
                    <div style={{width:'20%'}} onMouseOver={e=>setHovered(true)} onMouseOut={e=>setHovered(false)}>{hovered?formatDistanceToNow(updatedAt,{addSuffix:true}):getLocalDateTimeFromUTC(updatedAt)}</div>
                    {/*<td><Button></Button><Button onClick={} id=''> </Button></td>*/}
                    <div style={{width:'15%'}}><TinyIcon src={icons[drive.telecom]}/><GapH x='0.5'/>{recipient} </div>
                    <div style={{width:'33%'}} onClick={e=>copyToClipboard(`${drive.telecom} ${recipient} ${drive.title}`)}>{drive.title}</div>
                    {/*<div>{drive.title}</div>*/}
                    <div style={{width:'10%'}}>{drive.price-drive.commission}</div>
                    <div style={{width:'12%'}}>{user?.username}</div>
                    <div style={{width:'10%',marginLeft:'auto'}}>
                    {status=='PENDING' ? <div style={{position:'relative'}}><ApproveButton disabled={loading||!hasAccess} onClick={e=>onStatusChange(_id,'SUCCESS','')}>OK</ApproveButton><RejectButton disabled={loading||!hasAccess} onClick={e=>{e.stopPropagation();setFailedID(_id);setID({id:_id,user})}}>Reject</RejectButton>
                        {failedID==_id && <Reject belong={{id:_id,user}} handleFailed={onStatusChange}/>}
                    <div>: <div>{modifiedBy.username}</div>}
                    
                    </div>
                              
                                  
                                  
                                  
                            
                        
                </StripedList>)}
            </ScrollViewH></ScrollViewV>
        <GapV x='2'/>{data?.pagination?.totalPage>1&& <PaginationBar><Pages totalPage={data?.pagination?.totalPage} currentPage={data?.pagination?.currentPage} changePage={e=>pageNav(e)} /></PaginationBar>}
        {/*loading&&<Loader><Spinner/></Loader>*/}  
    </div>
}
