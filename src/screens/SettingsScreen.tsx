import React from 'react'; import {Pressable,Text,View} from 'react-native';
import {Screen,Card,H1,H2,P,Btn,LanguageSwitcher} from '../components/UI'; import {useApp} from '../context/AppContext';
import {themes,ThemeName,fontOptions} from '../theme/theme'; import {BUSINESS_TYPES} from '../data/sample';
export default function SettingsScreen({navigation}:any){const{tr,themeName,setThemeName,font,setFont,businessType,setBusinessType,theme,setUser}=useApp();
 const chip=(label:string,active:boolean,onPress:()=>void)=><Pressable key={label} onPress={onPress} style={{padding:10,borderRadius:999,backgroundColor:active?theme.primary:theme.card,borderWidth:1,borderColor:theme.border}}><Text style={{color:active?'#fff':theme.text}}>{label}</Text></Pressable>;
 return <Screen><H1>⚙️ {tr.settings}</H1>
 <Card><H2>{tr.language}</H2><LanguageSwitcher/></Card>
 <Card><H2>Theme</H2><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{(Object.keys(themes) as ThemeName[]).map(x=>chip(x,themeName===x,()=>setThemeName(x)))}</View></Card>
 <Card><H2>Font</H2><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{fontOptions.map(f=>chip(f,font===f,()=>setFont(f)))}</View><P>Load custom fonts with expo-font in production.</P></Card>
 <Card><H2>Business type</H2><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{BUSINESS_TYPES.map(b=>chip(b,businessType===b,()=>setBusinessType(b)))}</View></Card>
 <Btn title="Terms & Privacy" onPress={()=>navigation.navigate('Legal')}/>
 <Btn title={tr.logout} color={theme.danger} onPress={()=>{setUser(null);navigation.replace('Login');}}/>
 <P style={{textAlign:'center'}}>INAI • by Krish</P></Screen>;}
