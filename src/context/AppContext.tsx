import React,{createContext,useContext,useEffect,useMemo,useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Lang,t} from '../i18n/translations';
import {themes,ThemeName} from '../theme/theme';
import {PlanId,SAMPLE_ADS} from '../data/sample';
import {ApiUser,setToken as storeToken} from '../api/client';
type Ctx={apiUser:ApiUser|null;setApiUser:(u:ApiUser|null)=>void;token:string|null;setToken:(t:string|null)=>void;lang:Lang;setLang:(l:Lang)=>void;tr:typeof t.english;themeName:ThemeName;setThemeName:(x:ThemeName)=>void;theme:typeof themes.midnight;font:string;setFont:(f:string)=>void;plan:PlanId;setPlan:(p:PlanId)=>void;user:string|null;setUser:(u:string|null)=>void;isAdmin:boolean;ads:typeof SAMPLE_ADS;setAds:any;businessType:string;setBusinessType:(b:string)=>void};
const C=createContext<Ctx>(null as any);
export const useApp=()=>useContext(C);
export function AppProvider({children}:{children:React.ReactNode}){
 const [lang,setLangState]=useState<Lang>('tanglish');
 const [themeName,setThemeName]=useState<ThemeName>('midnight');
 const [font,setFont]=useState('System');
 const [plan,setPlan]=useState<PlanId>('free');
 const [user,setUser]=useState<string|null>(null);
 const [ads,setAds]=useState(SAMPLE_ADS);
 const [businessType,setBusinessType]=useState('Kirana / Grocery');
 const [apiUser,setApiUser]=useState<ApiUser|null>(null);
 const [token,setTokenState]=useState<string|null>(null);
 const setToken=(t:string|null)=>{setTokenState(t);storeToken(t);};
 useEffect(()=>{AsyncStorage.getItem('inai-lang').then(v=>{if(v) setLangState(v as Lang);});},[]);
 const setLang=(l:Lang)=>{setLangState(l);AsyncStorage.setItem('inai-lang',l);};
 const value=useMemo(()=>({apiUser,setApiUser,token,setToken,lang,setLang,tr:t[lang],themeName,setThemeName,theme:themes[themeName],font,setFont,plan,setPlan,user,setUser,isAdmin:user==='krish'||apiUser?.role==='admin',ads,setAds,businessType,setBusinessType}),[lang,themeName,font,plan,user,ads,businessType,apiUser,token]);
 return <C.Provider value={value}>{children}</C.Provider>;
}
