import {useEffect,useState} from 'react';
import {useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {toast} from 'react-toastify';
import {FaPen,FaTrash} from 'react-icons/fa'
import {formatDistanceToNow} from 'date-fns'
import {useMediaQuery} from 'react-responsive'
import {useTheme} from '../../contexts/ThemeContext';
import {useAdminAuth} from '../../contexts/AdminAuthContext'
import {useTelecom} from '../../contexts/TelecomContext'
import {ScrollViewV,ScrollViewH,StripedList,FlexH,IconButton,Field,TH,Center,Select,DatePicker,PaginationBar,Loader,Spinner} from '../../components/styles/Admin.style';
import {launchDate,getCurrentLocalDate,getLocalDateFromUTC} from '../../utils/date';
import {editResourceWithAdminAuth,deleteResourceWithAdminAuth} from '../../utils/resource'
import useFetch from '../../hooks/useFetch';
import url from '../../config/url';
import Pages from '../../components/Pagination'
import AdminPIN from '../../components/AdminPIN'
import SwitchItem from '../../components/Switch';

export default () =>{
    const {admin:{accesses}} = useAdminAuth()
    const isMobile = useMediaQuery({maxWidth:768})
    let navigate = useNavigate()
    let {opt} = useParams()
    const {thememode,themeData:{themeBackground,themeText}} =useTheme();
    const {/*regularData,fetchRegulars,*/telecomCategories} = useTelecom();
    const [searchParams,setSearchParams] = useSearchParams();
    const [status,category,search,fromPrice,toPrice,fromDate,toDate,limit,page] = [searchParams.get('status'),searchParams.get('category')||'bundle',searchParams.get('search')||'',searchParams.get('from-price')||'',searchParams.get('to-price')||'',searchParams.get('from')||'',searchParams.get('to')||'',searchParams.get('limit')||'',searchParams.get('page')||''];
    const [hovered,setHovered] = useState(false);
    const [filterTerm,setFilterTerm] = useState({status:status??'active',category,search,fromDate,toDate,fromPrice,toPrice,limit,page});
    const [changed,setChanged] = useState(0);
    const [loading,setLoading] = useState(false);
    const fields = ['Date','ID','Price','Pack','Expire','Sold','Action'];
     const regularURL = `${url.urlRegular}/${opt}?status=${status??'active'}&category=${category}&search=${search}&from=${fromDate}&to=${toDate}&fromPrice=${fromPrice}&toPrice=${toPrice}&limit=${limit}&page=${page}`
    const {data,fetchLoader} = useFetch([regularURL,changed])
    /*const selectedPacks = packList.map(pack=>{{id:pack.id,selected:false}})*/
    useEffect(()=>{
        setSearchParams(prev=>{
            !(['active','deactive'].includes(status)) && prev.set('status','active');
            !parseInt(limit) &&  prev.set('limit','20')
            !parseInt(page) && prev.set('page','1')
            return prev
        },{replace:true})
    },[])
    /*const check = (id)=>{
        let i=selected.indexOf(id)
        if(0<=i){setSelected(prev=> prev.filter(i=>i!=id))}
        else{setSelected(prev=> [...prev,String(id)]);}//  
    };
    const onClickOrHold = (id)=>{
        if(selected[0]) check(id)
        else{start(id)}
    }
    let {start,clear} =useLongPress(check)*/
    useEffect(()=>{
        setFilterTerm({status,category,search,fromDate,toDate,fromPrice,toPrice,limit,page});/*initRegularFilter({opt,status:searchParams.get('status'),search:searchParams.get('search'),fromDate:searchParams.get('fromDate'),toDate:searchParams.get('toDate'),fromPrice:searchParams.get('fromPrice'),toPrice:searchParams.get('toPrice'),limit:searchParams.get('limit'),page:searchParams.get('page')});fetchRegulars({opt}); */
        //toDateRef.current.setAttribute('max',new Date().toISOString().split('T')[0]);
    },[status,category,search,fromDate,toDate,fromPrice,toPrice,limit,page])
        
    const onRequestDelay = state => setLoading(state);
    const onSuccess = e => setChanged(new Date().getTime())
                
    const toggleStatus = (id,status) =>{
        if(!hasAccess) {toast.info(msg);return};
        AdminPIN([thememode,themeBackground],{cb:editResourceWithAdminAuth,data:{url:`${url.urlRegular}/${id}`,formData:{status},onRequestDelay,onSuccess,errMsg:'Status toggled'}},'CONFIRM');
    };
    const deleteRegularPack = id =>{
        if(!hasAccess) {toast.info(msg);return}
        AdminPIN([thememode,themeBackground],{cb:deleteResourceWithAdminAuth,data:{url:`${url.urlRegular}/${id}`,onRequestDelay,onSuccess,errMsg:'Failed to delete'}},'DELETE');
    };
                 
                
                
                
                   
        


                /*if(!accesses?.includes('modify-regular')) {toast.info('You don\'t have modify permission');return}
        const selectedIDs = selectedPacks.filter(pack=>pack.selected).map(pack=>pack.id);
        if(selectedIDs.length>0){
        editData(`${url.urlRegularStatus}/${id}`,{status},'Pack Status Toggled','Failed to Toggle Pack Status')
                //body:JSON.stringify({ids:selected,status})
            //toast.info('select at least one pack');
    /*const deleteRegularPack = async selected =>{
            if(!accesses?.includes('modify-regular')) {toast.info('You don\'t have modify permission');return}
        //const selectedIDs = selectedPacks.filter(pack=>pack.selected).map(pack=>pack.id);
        try{
            let res = await fetch(url.urlRegular,{
                method:'DELETE',credentials:'include',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({ids:selected})
                    
                //},
            let data = await res.json();
            if(!res.ok) throw new Error(data.error||'Failed to Delete');
            toast.success(data.message||'Regular Pack Deleted');//setSelected([])  //
        finally{setLoading(false);}

    /*const editPack = async e=>{
                method:'PATCH',
                // headers:{'Content-Type':'application/json'},
                body:JSON.stringify({title,price,commission,expire,status})
    };*/

    /*const editInit = e=>{
        if(selectedIDs.length==1){setPack(selectedIDs[0])
    };*/

    /*const changeOperator = e=>{setPackList(packList.filter(pack=>pack.operatorName===e.target.value))}*/
    const filter = e=>{e.preventDefault()
        /*let filtered = packList.filter(({status,createdAt})=>{
            let [createDate,state,fromDate,toDate] = [new Date(createdAt),Boolean(statusRef.current.value),fromDateRef.current.value,toDateRef.current.value]
            if(fromDate && toDate)return status==state && createDate>=new Date(fromDate) && createDate<=new Date(toDate)
            else if(fromDate)return status==state && createDate>=new Date(fromDate)
            else if(toDate)return status==state && createDate<=new Date(toDate)})*/
        const form = e.target;
        setSearchParams(prev=>{//initRegularFilter(fd);//fetchRegulars({page:1})
            prev.set('search',form.search.value)
            prev.set('category',form.category.value)
            prev.set('from-price',form.fromPrice.value)
            prev.set('to-price',form.toPrice.value)
            prev.set('from-date',form.fromDate.value)
            prev.set('to-date',form.toDate.value)
            prev.set('limit',form.limit.value)
             
            return prev
        },{replace:true});
    }
    const changeStatus = e => setSearchParams(prev=>{prev.set('status',e.target.value);return prev})
    const pageNav = p=> setSearchParams(prev=>{prev.set('page',p);return prev})
    const filterParams = e=> setFilterTerm(prev=>({...prev,[e.target.name]:e.target.value}))    //
    const markedRowText = id => selected.includes(String(id))?themeText:''
    const markedRow = id => ({baxckground:selected.includes(String(id))?themeBackground:'',color:selected.includes(String(id))?themeText:'',width:isMobile?'64rem':'100%'})
                  
                 
                  

                //<button type='submit'>filter</button>
    return !accesses?.includes('manage-regular')?<Center><p>Don't have Manage Regular Permission</p></Center>:<div style={{width:'100%',height:'70%',marginTop:'3rem'}}> 
                {/*<Select  onChange={e=>{console.log(e.target.value);}}>
                    <option value='active'>Active</option>
                    <option value='deactive'>Deactive</option>
                    {/*operators.map(({operatorName})=> <option value={operatorName}>{operatorName}</option>)
                </Select></div>
            <div>*/}{/*<label htmlFor=''>Action</label>*/}
                    {/*<input type='date' min='' ref={fromDateRef}/>*/}
                    {/* <label></label> */}
                    {/*<input type='date' min='' ref={toDateRef}></input>*/}
                {/* <Select name='' onChange={changeStatus}>
                </Select> */}
            {/*</div><Button onClick={filter}>filter</Button>*/}
            {/*selected[0] ? <FlexH x='flex-end' y='center'>
                    <IconButton style={{color:'red',fontSize:'1.5rem',marginRight:'1rem'}} onClick={e=>deleteConfirmation(thememode,deleteDrivePack,selected)}><FaTrash/></IconButton>
                {/*<span onClick={deletePack}><FaDelete /></span>*/}
                {/*<Form.Check type='switch' checked={regularData.regulars[0]?.active} onChange={e=>toggleStatus(e.target.checked)}/>*/}{/*statusRef.current.value=='active'?<Form.Check type='switch' checked={true} onChange={e=>toggleStatus(e.target.checked)}/>:<Form.Check type='switch' checked={false} onChange={e=>toggleStatus(e.target.checked)} />
            </FlexH>:*/} <form onSubmit={filter}><FlexH x='space-between'>
                <Select name='status' style={{width:'9rem'}} value={filterTerm.status} onChange={changeStatus}>
                    <option value='active'>Active</option>
                    <option value='deactive'>Deactive</option>
                </Select>
                <Field value={filterTerm.limit} min='10' max='100' step='5' x='5' name='limit' onChange={filterParams}/>
                {/*<Field x='5' list='cat' name='category' value={regularFilter.category} onChange={filterParams}/>*/}
                <Select name='category' value={filterTerm.category} onChange={filterParams}>{telecomCategories?.map(({id,category})=> <option style={{textTransform:'capitalize'}} value={category} key={id}>{category}</option>)}</Select>
                {/*<div><DatePicker type='date' value={regularFilter.toDate} name='toDate'  onChange={filterParams}/></div>*/}
                <div>  
                <Field value={filterTerm.fromPrice} name='fromPrice' placeholder='price from' x='6' onChange={filterParams}/>  
                <Field value={filterTerm.toPrice} name='toPrice' placeholder='price to' x='6' onChange={filterParams}/></div>
                <Field x='10'/*style={{width:'50%',padding:'0.5rem'}}*/ value={filterTerm.search} placeholder='search pack' name='search' onChange={filterParams}/>
                <div><DatePicker type='date' name='fromDate' min={launchDate} max={getCurrentLocalDate()} onChange={filterParams}/><DatePicker type='date' name='toDate' min={launchDate} max={getCurrentLocalDate()} onChange={filterParams}/></div>
                <button type='submit' disabled={loading}>filter</button>
            </FlexH></form>
        <ScrollViewV style={{width:'100%',height:'80%',minWidth:'60rem',marginTop:'4rem'}}>
        <ScrollViewH style={{width:'100%'}}>
                  
                {/* <th>Packe</th>
                <th>Commission</th>
                <th>Action</th> */}
            {/*list*/data?.regulars?.map(({_id,updatedAt,id,title,price,operator,active,category,expire,sold},i)=> <StripedList style={markedRow(_id)} key={_id} /*onMouseDown={e=>onClickOrHold(String(_id))} onMouseUp={clear} onMouseLeave={clear} /*onTouchStart={e=>start(_id,e.target)} onTouchEnd={clear} onTouchCancel={clear}*/ /*onClick={e=>{selected[0] &&check(_id)}}*/>
                {/* <td><input type='checkbox' name='' onInput={e=>{selectedPacks.find(pack=>pack.id===id).selected=e.target.checked}} /></td> */}
                <div style={{width:'8%'}} onMouseOver={e=>setHovered(true)} onMouseOut={e=>setHovered(false)}>{hovered?formatDistanceToNow(updatedAt,{addSuffix:true}):getLocalDateFromUTC(updatedAt)}</div>
                <div style={{width:'10%'}}>{id}</div>
                <div style={{width:'5%'}}>{price}</div>
                <div style={{width:'54%'}}>{title}</div>
                {/*<td>{commission}</td>*/}
                <div style={{width:'8%'}}>{expire??''}</div>
                <div style={{width:'5%'}}>{sold}</div>
                <div style={{width:'10%'}}><SwitchItem check={active} handleChange={e=>toggleStatus(_id,e.target.checked)} hold={loading||fetchLoader}/>&nbsp;<IconButton onClick={e=>navigate(`/dashboard/manage-package/regular/edit/${_id}`,{state:{id:_id,telecom,category,title,price}})} disabled={loading||fetchLoader}><FaPen/></IconButton><IconButton onClick={e=>deleteRegularPack(_id)} disabled={loading||fetchLoader}><FaTrash/></IconButton></div>
            </StripedList>)}{/*</tbody></table>*/}
        </ScrollViewH>
        </ScrollViewV>
          {data?.pagination?.totalPage>1 && <PaginationBar><pages totalPage={data?.pagination?.totalPage} currentPage={data?.pagination?.currentPage} changePage={e=>pageNav(e)} /*handleNext={e=>setPackList(fetchRegulars({limit:packList.limit,page:packList.currentPage+1}))}*//></PaginationBar>}
    </div>
}
