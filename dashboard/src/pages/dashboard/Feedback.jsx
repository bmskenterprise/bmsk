import {useEffect,useState} from 'react'
import {useNavigate,useSearchParams} from 'react-router-dom'
import {toast} from 'react-toastify';
import {useMediaQuery} from 'react-responsive';
import {FaTrash} from 'react-icons/fa';
import {useTheme} from '../../contexts/ThemeContext';
import {useAdminAuth} from '../../contexts/AdminAuthContext';
import {deleteResource} from '../../utils/resource'
import {Center,ScrollViewV,TR,IconButton,Loader,Spinner} from '../../components/styles/Admin.style';
import {getLocalDateTimeFromUTC} from '../../utils/date'
import deleteConfirm from '../../components/Confirmation'
import useFetch from '../../hooks/useFetch'
import Pages from '../../components/Pagination';
import url from '../../config/url';

export default () =>{
    const isMobile = useMediaQuery({maxWidth:768})
    const {admin} = useAdminAuth();
    const {themeData,modeData:{textPrimary}} = useTheme()
    const [searchParams,setSearchParams] = useSearchParams()
    const [page,limit] = [searchParams.get('page')||'',searchParams.get('limit')||''];
    const [loading,setLoading] = useState(false);
    const [changed,setChanged] = useState(0)
    //const [feedbackData,setFeedbackData] = useState({feedbacks:[],pagination:{limit:20,currentPage:1,totalPage:1}});
    const hasAccess =admin?.accesses.includes('feedback')
     const msg = 'You don\'t have permission'
    const {data} = useFetch([`${url.urlFeedback}?limit=${limit}&page=${page}`,changed])
  
    useEffect(()=>{
        setSearchParams(prev=>{
            !Number(limit)&& prev.set('limit','20')
             !Number(page) && prev.set('page','1')
            return prev;
        },{replace:true})
    }, [])
  
  /*const fetchFeedbacks = async ({limit,page})=>{
    setLoading(true)
      const res = await fetch(`${url.urlFeedback}?limit=${limit}&page=${page}`,{credentials:'include'})
    }catch(err) {toast.error(err.message)}
    finally {setLoading(false)}
  }*/
  
    const onSuccess = e => setChanged(new Date().getTime())
    const deleteFeedback = id =>{
         if(!hasAccess) {toast.info(msg);return}
      setLoading(true)
       deleteConfirm(thememode,deleteResource,`${url.urlFeedback}/${id}`)
      setLoading(false)
    }
  
    const pageNav = p=> setSearchParams(prev=>{prev.set('page',p);return prev})
  /*const deleteFeedback = async (id)=>{
        let res = await fetch(,{
          credentials:'include'
  /*const handleSubmit= e=>{
    fetchFeedbacks(limitRef.current.value,feedbackData.currentPage,userRef.current.value)
  }*/

   
   return hasAccess? <div>
    <h4 style={{marginBottom:'5rem'}}>User Feedbacks</h4>
              {/*<div>
                <form onSubmit={handleSubmit}>
                <Field   type="number" min="10" max='100' step='5' value='20' ref={limitRef} />
                <input style={{width:'50%',padding:'1rem'}} type="text" placeholder="user " ref={userRef} list='users'/>
                <datalist id='users'>
                    {admin.levels.map((l,i)=> <option key={i} value={l.name}/>)}
                </datalist>
                <button type='submit'>filter</button>
                </form>
            </div>*/}
            <ScrollViewV style={{width:'100%',height:'80vh'}}><table style={{width:isMobile?'64rem':'100%'}}><tbody>
            {data?.feedbacks?.map(({_id,createdAt,user,description})=> <TR key={_id} >
              <td style={{width:'15%'}}>{getLocalDateTimeFromUTC(createdAt)}</td>
              <td style={{width:'18%'}}>{user?.username}</td>
              <td style={{width:'62%'}}>{description}</td>
              <td style={{width:'5%'}}><IconButton style={{color:textPrimary}} onClick={e=>{deleteFeedback(_id)}}><FaTrash/></IconButton></td>
            </TR>)}
            </tbody></table></ScrollViewV>
                    {data?.pagination?.totalPage>1 && <Pages totalPage={data?.pagination?.totalPage} currentPage={data?.pagination?.currentPage} changePage={p=>pageNav(p/*,userRef.current.value*/)} />}
          </div>:<Center><p> {msg} </p></Center>}
}
