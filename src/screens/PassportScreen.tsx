import React from 'react'; import {Screen,Card,H1,H2,P,Btn} from '../components/UI'; import {useApp} from '../context/AppContext';
export default function PassportScreen(){const{tr,theme}=useApp();return <Screen><H1>🛂 {tr.passport}</H1>
<Card style={{backgroundColor:theme.primary}}><H2>Krish Stores</H2><P style={{color:'#fff'}}>Verified demo identity • Trust 91/100 • GST-ready records</P></Card>
<Card><H2>For banks & suppliers</H2><P>Sales history, khata discipline, stock health and repayment record — shareable only with your permission.</P></Card>
<Btn title="Share passport (demo)" onPress={()=>{}}/></Screen>;}
