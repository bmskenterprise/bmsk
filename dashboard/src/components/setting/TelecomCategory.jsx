import {useEffect,useState,} from 'react';
import {useLocation} from 'react-router-dom';
import {useMediaQuery} from 'react-responsive';
import {BsPlusLg} from 'react-icons/bs'
import {FaPen,FaTrash} from 'react-icons/fa';
import {toast} from 'react-toastify';
import {useTheme} from '../../contexts/ThemeContext';
import {useAdminAuth} from '../../contexts/AdminAuthContext';
import {ScrollViewV,Col,FlexH,GapV,GapH,InputField,ErrorText,Stack,ThemeButton,SecondaryButton,IconButton,ThemeSpinner} from '../styles/Admin.style'
import {editResourceWithAdminAuth,deleteResourceWithAdminAuth} from '../../utils/resource'
import AdminPIN from './AdminPIN'
import Accordion from './Accordion'
import url from '../../config/url';
import useFetch from '../../hooks/useFetch';
import SwitchItem from '../Switch'

export default  () =>{
    let init = {id:null,category:''}
    let location = useLocation();
    const isMobile = useMediaQuery({maxWidth:768});
    const {admin} = useAdminAuth()
    const hasAccess = admin?.accesses?.includes('modify-setting')
    const {thememode,themeData:{themeBackground},modeData:{backSecondary,textSecondary}} = useTheme();
    const [changed,setChanged] = useState(0);
    //const [categories,setCategories] = useState([]);
    const [telecomCategory,setTelecomCategory] = useState(init);
    const [error,setError] = useState('');
    const [hover,setHover] = useState(false);
     const [editMode,setEditMode] = useState(false);
    const [loading,setLoading]=useState(false)
     const msg = 'You don\'t have modify permission'
    const {data} = useFetch([url.urlTelecomCategory,changed])
    //useEffect(()=> {fetchCategories()},[])
     
        
        
                
                
                  

         
        
        
                
                 
                 
                   
                 
                
                   
            
            
        
        

    const toggleCategory =  (id,active) =>{
        if(!hasAccess) {toast.info(msg);return}
        AdminPIN([thememode,themeBackground],{cb:editResourceWithAdminAuth,data:{url:`${url.urlTelecomCategory}/${id}`,formData:{active},onRequestDelay,onSuccess}},'CONFIRM');
    }
                
                 
                 
                   
                 
            
                
                   
            
            
        
             



    const onRequestDelay = state => setLoading(state)
    const onSuccess = e => {setChanged(new Date().getTime())
        setTelecomCategory(init)
        setEditMode(false)
    };
    const deleteCategory =  categoryId =>{
        if(!hasAccess) {toast.info(msg);return}   
        AdminPIN([thememode,themeBackground],{cb:deleteResourceWithAdminAuth,data:{url:`${url.urlTelecomCategory}/${categoryId}`,onRequestDelay,onSuccess}},'DELETE');
    };
                
                 
                 
            
                
               
            
        const handleSubmit = e =>{
        e.preventDefault()
         const formData = {category:telecomCategory.category?.toLowerCase()}
        if(!accesses?.includes('modify-setting')) {toast.info('You don\'t have modify permission');return}
            if(telecomCategory.category.length>20) {setError('category is too long');return}
            if(data.some(l=>l.category==telecomCategory.category)) {setError('category already exists');return}
            if(telecomCategory.id) AdminPIN([thememode,themeBackground],{cb:editResourceWithAdminAuth,data:{url:`${url.urlTelecomCategory}/${telecomCategory.id}`,formData,onRequestDelay,onSuccess}},'EDIT');
            else AdminPIN([thememode,themeBackground],{cb:editResourceWithAdminAuth,data:{url:url.urlTelecomCategory,formData,onRequestDelay,onSuccess}},'ADD');
        }


        let content = <div style={{background:backSecondary,color:textSecondary,padding:'0.5rem',minHeight:'24rem'}}>
                <h4 style={{marginBottom:'2rem',display:isMobile?'none':'block'}}>Telecom Category</h4>
                <ScrollViewV style={{maxHeight:'32rem'}}>{!editMode&&<FlexH x='space-between' y='center' >
                    <FlexH x='flex-end' style={{width:'100%'}}><SecondaryButton onClick={e=>{setEditMode(true);setTelecomCategory(init)}}><BsPlusLg/></SecondaryButton></FlexH>
                    {data?.map(({_id,category,active}) => <FlexH x='space-between' y='center' key={_id} style={{width:'100%',marginBottom:'1.5rem'}}>
                       <div style={{textTransform:'capitalize'}}>{category}</div>
                      <FlexH x='space-between' y='center' style={{width:'35%'}}>
                            <SwitchItem  check={active} handleChange={e=>toggleCategory(_id,e.target.checked)} hold={loading}/>
                            <IconButton onClick={e=> {setEditMode(true);setTelecomCategory({id:_id,category})}} disabled={loading}><FaPen/></IconButton>
                            <IconButton onClick={e=>deleteCategory(_id)} disabled={loading}><FaTrash/></IconButton>
                        </FlexH>
                        </FlexH>
                    )}
                </FlexH>}
                {editMode&&<form onSubmit={handleSubmit}>
                    <div>
                        <div /*x='flex-start' y='flex-start'*/><InputField style={{width:'100%'}} value={telecomCategory.category} placeholder='telecom category' onChange={e=>setTelecomCategory({...telecomCategory,category:e.target.value})}/><ErrorText style={{color:'red'}}>{error}</ErrorText></div><GapV x='1.5'/>
                        <FlexH x='flex-end'><button type='button' onClick={e=>setEditMode(false)}>CANCEL</button><GapH x='1'/><ThemeButton type='submit' disabled={loading}> NEXT</ThemeButton></FlexH>
                    </div>
                </form>}</ScrollViewV>
        </div>

    return <>{isMobile ? (
        <Col>
          <Accordion title='Telecom Category' content={content}/>
        </Col>
      ) : <Col>{content}</Col>}</>
}
