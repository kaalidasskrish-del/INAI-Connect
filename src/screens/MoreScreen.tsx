import React from 'react'; import {Screen,Card,H1,H2,P,Btn,LanguageSwitcher,AdBanner} from '../components/UI'; import {useApp} from '../context/AppContext';
export default function MoreScreen({navigation}:any){const{tr,theme}=useApp();
 const go=(s:string)=>navigation.navigate(s);
 return <Screen><H1>✨ {tr.more}</H1><LanguageSwitcher/><AdBanner/>
 {[['🤝 Network','Network'],['🛂 Business Passport','Passport'],['💎 Plans ₹149 / ₹399','Plans'],['👑 Authority Panel','Admin'],['⚙️ Settings','Settings'],['📄 Terms & Privacy','Legal'],['📊 Reports & GST','Reports'],['🎁 Loyalty & Delivery','Loyalty']].map(([label,s])=>
 <Btn key={s} title={label} color={theme.card2} onPress={()=>go(s)}/>)}
 <P style={{textAlign:'center',marginTop:12}}>by Krish</P></Screen>;}
