import React from 'react'; import {Screen,Card,H1,H2,P,Btn} from '../components/UI'; import {useApp} from '../context/AppContext'; import {inr} from '../data/sample';
export default function AdminScreen(){const{isAdmin,ads,setAds}=useApp();
 if(!isAdmin) return <Screen><H1>🔐 Authority</H1><P>Only Krish (authority) can access this panel. Use Demo login as Krish.</P></Screen>;
 const imp=ads.reduce((s,a)=>s+a.impressions,0),clk=ads.reduce((s,a)=>s+a.clicks,0);
 return <Screen><H1>👑 Authority Panel</H1><P>Users, plans, ads and earnings — owner view.</P>
 <Card><H2>Ads earnings (demo)</H2><P>Impressions {imp} • Clicks {clk} • CTR {imp?((clk/imp)*100).toFixed(1):0}%</P><P>Direct ad revenue potential {inr(ads.filter(a=>a.active).reduce((s,a)=>s+a.pricePerMonth,0))}/month</P></Card>
 {ads.map(a=><Card key={a.id}><H2>{a.title}</H2><P>{a.sponsor} • {inr(a.pricePerMonth)}/month • {a.active?'Active':'Paused'}</P>
 <Btn title={a.active?'Pause ad':'Activate ad'} onPress={()=>setAds((xs:any)=>xs.map((x:any)=>x.id===a.id?{...x,active:!x.active}:x))}/></Card>)}
 <Card><H2>Subscriptions</H2><P>Free / Pro ₹149 / Business ₹399 — connect Razorpay for live billing.</P></Card>
 </Screen>;}
