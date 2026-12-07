import {useEffect,useState} from 'react'
import {toast} from 'react-toastify'

export default ([url,changed],cb) =>{
    const [data,setData] = useState({})
    const [loading,setLoading] = useState(false)    //
  
    useEffect(()=>{fetchData()}, [url,changed])
    const fetchData = async (/*{page}*/) =>{
        setLoading(true)          
        try {
            let res = await fetch(url,{credentials: 'include'});
                  let data = await res.json();
                  if(!res.ok) throw new Error(data.error||'failed to fetch');
                  cb&&cb(data)//if(data.length)cache[status]=data;
                  setData(data/*.filter(d=>d.status==statusRef.current.value)*/);
              }catch(err) {toast.error(err.message);}// (err) {  }
              finally{setLoading(false);}
      }
  return {data,loading}
}
                      
                      
                  
