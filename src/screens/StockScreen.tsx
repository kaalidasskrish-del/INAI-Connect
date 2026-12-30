import React,{useState} from 'react'; import {TextInput} from 'react-native';
import {Screen,Card,H1,H2,P,Btn,AdBanner} from '../components/UI'; import {useApp} from '../context/AppContext';
import {SAMPLE_PRODUCTS,inr} from '../data/sample';
export default function StockScreen(){const{theme,tr}=useApp();const[items,setItems]=useState(SAMPLE_PRODUCTS);const[name,setName]=useState('');
 return <Screen><H1>📦 {tr.stock}</H1><AdBanner/>
 {items.map(p=><Card key={p.id}><H2>{p.name}</H2><P>{inr(p.price)} • Stock {p.stock} {p.stock<10?'⚠️ Low':''}</P>
 <Btn title="+10 stock" onPress={()=>setItems(xs=>xs.map(x=>x.id===p.id?{...x,stock:x.stock+10}:x))}/></Card>)}
 <TextInput value={name} onChangeText={setName} placeholder="New product name" placeholderTextColor={theme.muted} style={{color:theme.text,borderColor:theme.border,borderWidth:1,borderRadius:14,padding:14}}/>
 <Btn title="Add product" onPress={()=>{if(name.trim())setItems([...items,{id:String(Date.now()),name,price:100,stock:20,gst:5}]);setName('');}}/>
 </Screen>;}
