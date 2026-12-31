import {useEffect,useState} from 'react'
import {useMediaQuery} from 'react-responsive'
import {toast} from 'react-toastify'
import {useTheme} from '../../contexts/ThemeContext' 
import {useAdminAuth} from '../../contexts/AdminAuthContext'
import {useTelecom} from '../../contexts/TelecomContext'
import {Col,FlexH,GapV,Field,ThemeButton,TinyIcon,Select,ThemeSpinner} from '../styles/Admin.style';
import {editResourceWithAdminAuth} from '../../utils/resource'
import useFetch from '../../hooks/useFetch'
import AdminPIN from './AdminPIN'
import Accordion from './Accordion'
import url from '../../config/url'

export default  () =>{
    const {thememode,themeData:{themeBackground},modeData:{backSecondary,textSecondary}} =useTheme()
    const isMobile = useMediaQuery({maxWidth:768})
    const [modemRouting,setModemRouting] = useState([]);
    const [modified,setModified] = useState([])
    const [loading,setLoading] = useState(false)
    const {icons} = useTelecom()
    const {admin} = useAdminAuth()
    const accesses = admin?.accesses
    const {data} = useFetch([url.urlModemRouting])
    
    useEffect(()=>{data&&setModemRouting(data)}, [data])
        
                
                
                 
            
    
                 
                
    const onRequestDelay = state => setLoading(state)
    const onSuccess = data => setModemRouting(data.routing)
              
    const saveRouting = async (e) => {
        e.preventDefault();
        if(!accesses?.includes('modify-setting')) {toast.info('You don\'t have modify permission');return}
        //let form=e.target;
        //let edited={
        let modified = modemRouting.filter(r=> {
            let raw = data.find(d=> d._id==r._id)
            return JSON.stringify(r)!=JSON.stringify(raw)
        })
        if(modified.length==0) {toast.info('No Changes');return;}
        //Object.keys(routing)?.map(opt=> {if(JSON.stringify(routing[opt])===JSON.stringify({ip:form[`${opt}-ip`].value.trim(),slot:form[`${opt}-slot`].value})) delete modemRouting[opt]});
        AdminPIN([thememode,themeBackground],{cb:editResourceWithAdminAuth,data:{url:url.urlModemRouting,formData:modified,onRequestDelay:state=>setLoading(state),onSuccess}},'CONFIRM');
    }
            
            
            
            
        
                
                
                     
                     
                     
                     
                
            
                
               
         
         
    const changeSlot = (id,slot) =>{
        //setModified(prev=> prev.find(b=>b._id==id) ? prev.map(b=>b._id==id?{...b,slot}:b) : [...prev,{_id:id,slot}]);
        setModemRouting(prev=> prev.map(b=>b._id==id?{...b,slot}:b))
    }
    const changeIP = (id,ip) =>{
        //setModified(prev=> prev.find(b=> b._id==id) ? prev.map(b=>b._id==id?{...b,ip}:b) : [...prev,{_id:id,ip}])
        setModemRouting(prev=> prev.map(b=>b._id==id?{...b,ip}:b))
    }

    let content = <div style={{background:backSecondary,color:textSecondary,padding:'0.5rem'}}>
        <h4>Modem Routing</h4><GapV x='2'/>
        <form onSubmit={saveRouting}>
        {modemRouting?.map(({_id,telecom,ip,slot})=> <FlexH x='space-between' y='center' style={{width:'100%',marginBottom:'1rem'}} key={_id}>
            <div style={{width:'25%'}}><TinyIcon src={icons[telecom]}/></div>
            <FlexH x='flex-end' style={{width:'72%'}}>
                <Field x='10' name={`${telecom}-ip`} value={ip} onChange={e=>changeIP(_id,e.target.value)}/>
                <Select style={{width:'18%'}} name={`${telecom}-slot`} onChange={e=>changeSlot(_id,e.target.value)} value={slot}>
                    <option value='0'>1</option>
                    <option value='1'>2</option>
                </Select>
            </FlexH>
        </FlexH>)}
           <GapV x='1'/><FlexH x='flex-end'><ThemeButton type='submit' disabled={loading}>NEXT</ThemeButton></FlexH><GapV x='4'/>
    </form>
    </div>
            
    return <>{isMobile ? (<Col>
              <Accordion title='Routing' content={content}/>
            </Col>
          ) :<Col /*md={6} xl={4}*/>{content}</Col>}</>
}
