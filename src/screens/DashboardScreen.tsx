import React from 'react'; import {View,Text} from 'react-native';
import {Screen,Card,H1,H2,P,Btn,LanguageSwitcher,AdBanner} from '../components/UI';
import {useApp} from '../context/AppContext'; import {inr,SAMPLE_PRODUCTS,SAMPLE_KHATA} from '../data/sample';
export default function DashboardScreen({navigation}:any){
 const{tr,theme,plan,businessType}=useApp();
 const due=SAMPLE_KHATA.reduce((s,x)=>s+x.due,0);
 return <Screen><H1>INAI</H1><P>{tr.welcome} • {businessType} • {plan.toUpperCase()}</P><LanguageSwitcher/>
  <Card style={{backgroundColor:theme.primary}}><P style={{color:'#EDE9FE'}}>{tr.todaySales}</P><Text style={{color:'#fff',fontSize:36,fontWeight:'900'}}>{inr(18450)}</Text><P style={{color:'#EDE9FE'}}>128 bills • Profit {inr(3920)}</P></Card>
  <View style={{flexDirection:'row',gap:12}}>
   <Card style={{flex:1}}><H2>{tr.lowStock}</H2><P>{SAMPLE_PRODUCTS.filter(p=>p.stock<10).length} items</P></Card>
   <Card style={{flex:1}}><H2>{tr.due}</H2><P>{inr(due)}</P></Card>
  </View>
  <AdBanner/>
  <Btn title={'🎙️ '+tr.newBill} onPress={()=>navigation.navigate('Billing')}/>
  <Btn title="📦 Stock" color={theme.secondary} onPress={()=>navigation.navigate('Stock')}/>
  <Btn title="📒 Khata" color={theme.pink} onPress={()=>navigation.navigate('Khata')}/>
  <P style={{textAlign:'center',marginTop:10}}>by Krish</P></Screen>;
}
