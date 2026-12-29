import {useEffect,useState,} from 'react'
import {useMediaQuery} from 'react-responsive';
import {toast} from 'react-toastify'
import {useTheme} from '../../contexts/ThemeContext'
import {useAdminAuth} from '../../contexts/AdminAuthContext'
import {Col,FlexH,GapV,Field,ThemeButton,TinyIcon,Spinner} from '../styles/Admin.style';
import {editResourceWithAdminAuth} from '../../utils/resource'
import useFetch from '../../hooks/useFetch'
import url from '../../config/url';
import AdminPIN from '../AdminPIN'
import Accordion from './Accordion'

export default  () =>{
     const isMobile = useMediaQuery({768});
    const {thememode,themeData:{themeBackground},modeData:{backSecondary,textSecondary}} = useTheme()// fetch()
    const [contacts,setContacts] = useState([]);
    const [loading, setLoading] = useState(false);
    const {admin} = useAdminAuth()
    const accesses = admin?.accesses
    const {data} = useFetch([url.urlContacts])
    /*const fetchContacts = async e=>{
        fetch(url.urlContacts,{credentials:'include'}).then(res => res.json())
            .then(data => {setModifiedContacts(data);contacts = data})
            .catch(err => toast.error(err))
            //.finally(()=>{setLoading(false)})
    }*/
    useEffect(()=> {data&&setContacts(data)},[data])

    const saveModified = async e=>{
        e.preventDefault();
        if(!accesses?.includes('modify-setting')) {toast.info('You don\'t have modify permission');return}
        let updates = [];
        if(JSON.stringify(data)===JSON.stringify(contacts)) return toast.success('saved successfully');
        data.forEach((contact,i)=>{
            if(e.target[i].value.trim()!==contact.contactURL) {updates.push({id:contact._id, updatedURL:e.target[i].value.trim()})}
        })
        AdminPIN([thememode,themeBackground],{cb:editResourceWithAdminAuth,data:{url:url.urlContacts,formData:updates,onRequestDelay:state=>setLoading(state)}},'CONFIRM');
    };
        
              
            
               
               
               
               
            
          
              
                  
           
          
        
    const handleChange = (value,id) =>setContacts(prev=>prev.map(contact=>contact._id===id?{...contact,contactURL:value}:contact))
    
    let content = <div style={{background:backSecondary,color:textSecondary}}>
        <h4 style={{marginBottom:'2rem'}}>Contact Media</h4>
        <form onSubmit={saveModified}>
            <div>
                {contacts?.map(({_id,media,icon,contactURL})=> <FlexH x='space-between' y='center' key={_id} style={{width:'100%',marginBottom:'1rem'}}><TinyIcon src={icon} alt={media} /*style={{width:'100%',height:'100%'}}*//>  <Field x='20' value={contactURL} onChange={e=>handleChange(e.target.value,_id)}/>
                    {/*<div style={{width: '4rem',height:'4rem',marginRight:'2rem'}} onClick={e=>fileRef.current.click()}><input ref={fileRef} type="file" name="" hidden /><img style={{width:'100%', height:'100%'}} src={icon} alt={media} /></div>
                    <input type="text" value={contactNumber} />*/}
                </FlexH>)} 
            </div>
               <GapV x='3'/><FlexH x='flex-end'><ThemeButton type='submit' disabled={loading}>SAVE</ThemeButton></FlexH>
        </form>
    </div>

    return<>{isMobile ? (
        <Col /*xs={12}*/>
        <Accordion title='Contact Sttings' content={content}/>
        </Col>
      ) : <Col /*md={6} xl={4}*/>{content}</Col>
      }</>
}

        
          
            
        
