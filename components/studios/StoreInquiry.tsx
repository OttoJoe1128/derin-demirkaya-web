'use client';

import {useState} from 'react';
import {submit} from '../platform/api';

export function StoreInquiry({studio,work,en}:{studio:string;work:string;en:boolean}){
  const [state,setState]=useState('');
  const t=(tr:string,english:string)=>en?english:tr;
  if(state==='sent') return <p role="status">{t('Talep mağaza paneline kaydedildi. Rezervasyon için sanatçının onayı gerekir.','Saved to the studio inbox. A reservation requires artist approval.')}</p>;
  return <form className="store-inquiry" onSubmit={async e=>{
    e.preventDefault();
    const f=new FormData(e.currentTarget);
    setState('busy');
    try{
      await submit({action:'inquire',studio,work,email:f.get('email'),message:f.get('message')});
      setState('sent');
    }catch{setState('error')}
  }}>
    <p>{t('Demo panelinde dene. Gerçek kişisel bilgi girmeyin.','Try the demo inbox. Do not enter real personal information.')}</p>
    <label>{t('Örnek e-posta','Example email')}<input type="email" name="email" required maxLength={200} placeholder="demo@example.com"/></label>
    <label>{t('Talep notu','Inquiry')}<textarea name="message" required maxLength={800}/></label>
    <button disabled={state==='busy'}>{t('Demo talebini kaydet','Save demo inquiry')} ↗</button>
    {state==='error' && <p role="alert">{t('Kaydedilemedi. Stoku ve varsa açık talebinizi kontrol edin.','Could not save. Check availability or an existing request.')}</p>}
  </form>;
}
