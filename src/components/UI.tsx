import React from 'react';
import {View,Text,Pressable,StyleSheet,ScrollView} from 'react-native';
import {useApp} from '../context/AppContext';
import {LANGS} from '../i18n/translations';
export function Screen({children}:{children:React.ReactNode}){
 const {theme}=useApp();
 return <ScrollView style={{flex:1,backgroundColor:theme.bg}} contentContainerStyle={{padding:20,paddingBottom:110}}>{children}</ScrollView>;
}
export function Card({children,style}:any){
 const {theme}=useApp();
 return <View style={[{backgroundColor:theme.card,borderColor:theme.border,borderWidth:1,borderRadius:20,padding:16,marginBottom:14},style]}>{children}</View>;
}
export function H1({children}:any){const{theme}=useApp();return <Text style={{color:theme.text,fontSize:28,fontWeight:'800',marginBottom:6}}>{children}</Text>;}
export function H2({children}:any){const{theme}=useApp();return <Text style={{color:theme.text,fontSize:19,fontWeight:'700',marginBottom:8}}>{children}</Text>;}
export function P({children,style}:any){const{theme}=useApp();return <Text style={[{color:theme.muted,fontSize:15,lineHeight:22},style]}>{children}</Text>;}
export function Btn({title,onPress,color}:any){
 const{theme}=useApp();
 return <Pressable onPress={onPress} style={{backgroundColor:color||theme.primary,borderRadius:14,paddingVertical:14,paddingHorizontal:16,alignItems:'center',marginVertical:6}}>
  <Text style={{color:'#fff',fontWeight:'700',fontSize:16}}>{title}</Text></Pressable>;
}
export function LanguageSwitcher(){
 const{lang,setLang,theme}=useApp();
 return <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginVertical:10}}>
  {LANGS.map(l=><Pressable key={l.id} onPress={()=>setLang(l.id)} style={{paddingHorizontal:12,paddingVertical:8,borderRadius:999,backgroundColor:lang===l.id?theme.primary:theme.card,borderWidth:1,borderColor:theme.border}}>
   <Text style={{color:lang===l.id?'#fff':theme.text,fontWeight:'600'}}>{l.label}</Text></Pressable>)}
 </View>;
}
export function AdBanner(){
 const{plan,ads,theme}=useApp();
 if(plan!=='free') return null;
 const ad=ads.find(a=>a.active); if(!ad) return null;
 return <Card style={{borderColor:theme.accent}}>
  <Text style={{color:theme.accent,fontWeight:'800',fontSize:12}}>SPONSORED • FREE PLAN</Text>
  <H2>{ad.title}</H2><P>{ad.sponsor} — {ad.cta}</P>
  <P style={{fontSize:12}}>Upgrade to Pro ₹149/month to remove ads.</P>
 </Card>;
}
export const styles=StyleSheet.create({row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},input:{borderWidth:1,borderRadius:14,padding:14,fontSize:16,marginVertical:6}});
