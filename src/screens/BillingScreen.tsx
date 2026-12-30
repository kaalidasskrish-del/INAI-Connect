import React,{useMemo,useState} from 'react'; import {TextInput,Text,Pressable,Alert} from 'react-native';
import {Screen,Card,H1,H2,P,Btn,AdBanner} from '../components/UI';
import {useApp} from '../context/AppContext'; import {SAMPLE_PRODUCTS,inr} from '../data/sample';
// Voice: placeholder — wire expo-speech-recognition / native module in production build.
// Typed billing works fully offline in this codebase.
export default function BillingScreen(){
 const{theme,tr}=useApp(); const[query,setQuery]=useState(''); const[cart,setCart]=useState<Record<string,number>>({});
 const add=(id:string)=>setCart(c=>({...c,[id]:(c[id]||0)+1}));
 const total=useMemo(()=>Object.entries(cart).reduce((s,[id,q])=>s+(SAMPLE_PRODUCTS.find(p=>p.id===id)?.price||0)*q,0),[cart]);
 const parseTyped=()=>{const q=query.toLowerCase();SAMPLE_PRODUCTS.forEach(p=>{if(q.includes(p.name.split(' ')[0].toLowerCase())) add(p.id);});setQuery('');};
 return <Screen><H1>🎙️ {tr.billing}</H1><P>Type like “2 rice, 1 milk” or tap items. Mic is a placeholder for native speech recognition.</P>
  <TextInput value={query} onChangeText={setQuery} placeholder="2 rice, 1 soap..." placeholderTextColor={theme.muted} style={{color:theme.text,borderColor:theme.border,borderWidth:1,borderRadius:14,padding:14,marginVertical:10}}/>
  <Btn title="Add from text" onPress={parseTyped}/>
  <Btn title="🎤 Start voice (placeholder)" color={theme.secondary} onPress={()=>Alert.alert('Voice billing','Connect a speech-recognition native module / EAS dev build to enable live mic transcription.')}/>
  {SAMPLE_PRODUCTS.map(p=><Card key={p.id}><H2>{p.name} — {inr(p.price)}</H2><P>Stock {p.stock} • GST {p.gst}% • In cart {cart[p.id]||0}</P><Btn title="+ Add" onPress={()=>add(p.id)}/></Card>)}
  <AdBanner/>
  <Card><H2>Total: {inr(total)}</H2><Btn title="Create bill / Share" color={theme.success} onPress={()=>{Alert.alert('Bill created',`Total ${inr(total)}`);setCart({});}}/></Card>
 </Screen>;
}
