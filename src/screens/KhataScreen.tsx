import React,{useState} from 'react';
import {Screen,Card,H1,H2,P,Btn,AdBanner} from '../components/UI'; import {SAMPLE_KHATA,inr} from '../data/sample'; import {useApp} from '../context/AppContext';
export default function KhataScreen(){const{tr}=useApp();const[rows,setRows]=useState(SAMPLE_KHATA);
 return <Screen><H1>📒 {tr.khata}</H1><P>Customer credit book — due, reminders, settlement.</P><AdBanner/>
 {rows.map(r=><Card key={r.id}><H2>{r.name}</H2><P>Due {inr(r.due)} • Last {r.last}</P>
 <Btn title="Mark ₹100 paid" onPress={()=>setRows(xs=>xs.map(x=>x.id===r.id?{...x,due:Math.max(0,x.due-100)}:x))}/></Card>)}
 </Screen>;}
