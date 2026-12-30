import React,{useState} from 'react';
import {TextInput,Text,View,ActivityIndicator} from 'react-native';
import {Screen,Card,H1,P,Btn,LanguageSwitcher} from '../components/UI';
import {useApp} from '../context/AppContext';
import {api,HAS_API} from '../api/client';
export default function LoginScreen({navigation}:any){
 const{tr,theme,setUser,setApiUser,setToken}=useApp();
 const[email,setEmail]=useState('owner@inai.demo');
 const[password,setPassword]=useState('');
 const[busy,setBusy]=useState(false);
 const[note,setNote]=useState('');
 const input={color:theme.text,borderColor:theme.border,borderWidth:1,borderRadius:14,padding:14,marginVertical:8} as const;
 async function login(){
  // Real backend login when EXPO_PUBLIC_API_URL is set; demo fallback otherwise
  // (or if the server is unreachable) so the app always opens for a demo.
  if(HAS_API && email.includes('@') && password){
   setBusy(true); setNote('');
   try{
    const {token,user}=await api.login(email.trim(),password);
    setToken(token); setApiUser(user);
    setUser(user.role==='admin'?'krish':user.role);
    navigation.replace('Main'); return;
   }catch(e:any){
    const msg=String(e?.message||'');
    if(msg && !/Network|abort|fetch|API_URL/i.test(msg)){
     setNote(msg); setBusy(false); return; // real auth error — show it, don't fake-login
    }
    setNote('Backend unreachable — continuing in demo mode.');
   }finally{setBusy(false);}
  }
  setUser(email.toLowerCase().includes('krish')||email.toLowerCase().includes('admin')?'krish':'owner');
  navigation.replace('Main');
 }
 return <Screen>
  <Text style={{fontSize:44}}>✨</Text><H1>INAI</H1><P>{tr.tagline}</P><LanguageSwitcher/>
  <Card><P>Email</P>
   <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="owner@inai.demo" placeholderTextColor={theme.muted} style={input}/>
   <P>Password {HAS_API?'(backend login)':'(demo mode — set EXPO_PUBLIC_API_URL for real login)'}</P>
   <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Password" placeholderTextColor={theme.muted} style={input}/>
   {note?<P>{note}</P>:null}
   {busy?<ActivityIndicator/>:null}
   <Btn title={tr.login} onPress={login}/>
   <Btn title="Demo login as Krish (Authority)" color={theme.secondary} onPress={()=>{setUser('krish');navigation.replace('Main');}}/>
  </Card>
  <P style={{textAlign:'center'}}>Terms • Privacy • by Krish</P>
 </Screen>;
}
