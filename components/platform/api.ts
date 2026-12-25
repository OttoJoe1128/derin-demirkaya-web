export async function submit(payload:object){
  const res=await fetch('/api/platform',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const result=await res.json();
  if(!res.ok) throw new Error(result.error??'İşlem başarısız.');
  return result;
}
