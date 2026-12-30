import React from 'react'; import {Alert} from 'react-native';
import {Screen,Card,H1,H2,P,Btn} from '../components/UI'; import {PLANS,inr} from '../data/sample'; import {useApp} from '../context/AppContext';
export default function PlansScreen(){const{plan,setPlan,tr}=useApp();return <Screen><H1>💎 {tr.plans}</H1><P>Free has ads. Pro & Business are ad-free. Real payment needs Razorpay keys in .env — no keys are included.</P>
{PLANS.map(p=><Card key={p.id}><H2>{p.name} — {p.monthly===0?'₹0':inr(p.monthly)+'/month'}</H2><P>{p.yearly?inr(p.yearly)+'/year':''}</P>
{p.features.map(f=><P key={f}>✓ {f}</P>)}
<Btn title={plan===p.id?'Current plan':'Choose '+p.name} onPress={()=>{setPlan(p.id);Alert.alert('Plan updated (demo)',p.name);}}/></Card>)}
</Screen>;}
