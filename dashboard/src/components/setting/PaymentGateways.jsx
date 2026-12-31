import {useEffect,useState} from 'react';
import {useMediaQuery} from 'react-responsive'
import {toast} from 'react-toastify';
import {MdEdit} from 'react-icons/md';
import {BsPlusLg} from 'react-icons/bs'
import {useTheme} from '../../contexts/ThemeContext';
import {useAdminAuth} from '../../contexts/AdminAuthContext'
import {Col,FlexH,GapV,GapH,ThemeButton,InputField,ErrorText,TinyIcon,SecondaryButton,IconButton,Spinner} from '../styles/Admin.style'
import {editResourceWithAdminAuth,modifyImageResource} from '../../utils/resource';
import squareLogo from '../../utils/squareLogo'
import useFetch from '../../hooks/useFetch'
import url from '../../config/url'
import AdminPIN from './AdminPIN'
import Accordion from './Accordion';
import SwitchItem from '../Switch'

export default  () =>{
    const isMobile = useMediaQuery({maxWidth:786})
    const {thememode,themeData:{themeBackground},modeData:{backSecondary,textSecondary}} = useTheme()
          const {admin} = useAdminAuth()
    const hasAccess = admin?.accesses?.includes('modify-api')
    const init = {id:null,name:'',merchantID:''}
    const fd = new FormData();
    const [gateways,setGateways] = useState([])
    const [errors,setErrors] = useState({});
    const [loading,setLoading] = useState(false)
    const [formData,setFormData] =useState({})
    const msg = 'You don\'t have modify permission'
    const {data} = useFetch([url.urlPGW])
                  
    useEffect(()=>{data&&setGateways(data)}, [data])
                  
        
                
                
                 
            
              
    const selectIcon = e => squareLogo(e.target.files?.[0],fd)
    
                  
                  
                  
                  
                  
           
           
             
            
        
    
                  
                    
                    
    //const addPGW = async (pgwData) => {
        //const dataPGW=/*[*/{name:e.target[0].value.trim(), merchantID:e.target[1].value.trim(), apiKey:e.target[2].value.trim(), apiPassword:e.target[3].value.trim()}//] = [e.target[0].value.trim(),e.target[1].value.trim(),e.target[2].value.trim(),e.target[3].value.trim()];
        //if (!(title)) validationErrors.title = 'gateway name is required';
        //else if(pgws.some(pgw=>pgw.name==title)) validationErrors.title = 'gateway name is already exist';
        //else if(title.length>32) validationErrors.title = 'gateway name is too long';
                     /*dataPGW*//*{name:title, merchantID, apiKey, apiPassword, active:true}*/

        
                
                
                     
                     
                     
                
                
                  
              
          
    
    /*const editStatus = async (id,status)=> {
        setLoading(true)
        try{
            let res = await fetch(`${url.urlPGW}/${id}`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify({active:status})
                }
            )
            let data = await res.json()
            if(!res.ok) throw new Error(data.error);toast.success('toggled');
        finally{setLoading(false)}
    }*/


    const onRequestDelay = state => setLoading(state)
    const onSuccess = data =>{
        setFormData({});
        setGateways(data.pgws)
    }
    const onBad = er => setErrors(er)
    const togglePGW = async (id,modifiedFields) => {
        //const validationErrors = validateEditPGW(pgws,modifiedFields);
        //const [merchantID, merchantPassword, apiKey, ] = [e.target[0].value.trim(),e.target[1].value.trim(),e.target[2].value.trim()/*,e.target[3].value.trim()*/];
        //else if(pgws.some(pgw=>pgw.name==title)) validationErrors.title = 'gateway name is already exist';
        //if (Object.keys(validationErrors).length) return setErrors(validationErrors);
        //if(apiKey && apiKey!=formData.apiKey) modifiedFields.apiKey = apiKey;
        //if(isActive!=formData.isActive) modifiedFields.isActive = isActive;
        if(!hasAccess) {toast.info(msg);return}
        AdminPIN([thememode,themeBackground],{cb:editResourceWithAdminAuth,data:{url:`${url.urlPGW}/${id}`,formData:modifiedFields,onRequestDelay}},'CONFIRM');
    }
                
                
                     
                     
                     
                
                
                  
          
    const handleChange = (e)=> setFormData(prev=>({...prev,[e.target.name]:e.target.value}))
    

                  
    const handleSubmit = e =>{
        e.preventDefault()
           if(!hasAccess) {toast.info('You don\'t have modify permission');return}
        //let validationErrors = validatePGW(pgws,formData);
        //if (Object.keys(validationErrors).length) {return setErrors(validationErrors);}
        let prevObj = data.find(g=> g._id==formData._id)
        Object.entries(formData).forEach(([key,value])=>{
            if(key!='id'&&prevObj[key]!=value) fd.append(key,value)
        })
        formData.id ? AdminPIN([thememode,themeBackground],{cb:modifyImageResource,data:{url:`${url.urlPGW}/${formData.id}`,formData:fd,onRequestDelay,onSuccess,onBad}},'EDIT') : AdminPIN([thememode,themeBackground],{cb:modifyImageResource,data:{url:url.urlPGW,formData:fd,onRequestDelay,onSuccess,onBad}},'ADD')
            //new Error(data.message || ' failed');
    }
            
          
        
            
          
        
    let content = <div style={{background:backSecondary,color:textSecondary,padding:'0.5rem'}}>
        <h4>PGW</h4><GapV x='1.5'/>
        {!Object.keys(formData).length>0 &&<>
            <FlexH x='flex-end'><SecondaryButton onClick={()=>setFormData(init/*{name:'', merchantID:''}*/)}><BsPlusLg/></SecondaryButton><GapH x='1'/></FlexH><GapV x='2'/>   
            <div /*style={{border:'none'}}*/>
                {gateways?.map(({_id,name,icon,merchantID,active}) => <FlexH key={_id} style={{marginBottom: '3rem!important'}}>
                    <div style={{width:'65%'}}><TinyIcon src={icon}/><GapH x='1'/>{name}</div>
                    <FlexH x='flex-end' y='center' style={{width:'30%'}}>
                       <IconButton size='1.5' onClick={()=>setFormData({id:_id,name,merchantID})} disabled={loading}><MdEdit/></IconButton>
                       <SwitchItem check={active} handleChange={e=>togglePGW(_id,{active:e.target.checked})} hold={loading}/>
                    </FlexH>
                </FlexH>) }
            </div>
        </>
        : <form onSubmit={handleSubmit}>
            <div /*x='flex-start' y='flex-start'*/>
                <label>Gateway Name</label>
                <InputField name='name' value={formData.name} onChange={handleChange}/>
                <ErrorText>{errors?.name}</ErrorText>
            </div><GapV x='2'/>
            <div /*x='flex-start' y='flex-start'*/>
                <label>Gateway Icon</label>
                <InputField type='file' accept='.jpg, .jpeg, .png, .webp' onChange={selectIcon}/>
                <ErrorText>{errors?.icon}</ErrorText>
            </div><GapV x='2'/>
            <div /*x='flex-start' y='flex-start'*/>
                <label>Merchant ID</label>
                <InputField name='merchantID' value={formDat.merchantID} onChange={handleChange}/>
                <ErrorText >{errors?.merchantID}</ErrorText>
            </div><GapV x='2'/>
            <div /*x='flex-start' y='flex-start'*/>
                <label>API KEY</label>
                <InputField name='apiKey' onChange={handleChange}/>
          <ErrorText>{errors?.apiKey}</ErrorText>
            </div><GapV x='2'/>
            <div /*x='flex-start' y='flex-start'*/>
                <label>API Password</label>
                <InputField name='apiPassword' onChange={handleChange}/>
          <ErrorText>{errors?.apiPassword}</ErrorText>
            </div>
            {/* <Form.Group>
                <Form.Label>API Type</Form.Label>
                <FlexH x='start' y='center'>
                    <div style={{marginRight: '1rem'}}><input type="radio" name="pgw" id="test" /><label htmlFor="test">sandbox</label></div>
                    <div><input type="radio" name="pgw" id="live" /><label htmlFor="live">production</label></div>
                </FlexH>
            </Form.Group> */}
            <GapV x='3'/>  <button onClick={e=>setFormData({})}>CANCEL</button><GapH x='2'/><ThemeButton type='submit' disabled={loading}>NEXT</ThemeButton></FlexH><GapV x='2'/>
        </form>}
           <GapV x='4'/>
    </div>
                   
    return <>{isMobile? <Col >
              <Accordion title='Payment Gateways' content={content}/>
                </Col>:<Col /*md={6} xl={4}*/>{content}</Col>
    }</>
}
