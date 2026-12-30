import React from 'react'; import {Screen,Card,H1,H2,P,AdBanner} from '../components/UI'; import {inr} from '../data/sample';
export default function ReportsScreen(){return <Screen><H1>📊 Reports & GST</H1><AdBanner/>
<Card><H2>This month</H2><P>Sales {inr(412000)} • Profit {inr(86400)} • GST collected {inr(12480)}</P></Card>
<Card><H2>Branches</H2><P>Main shop • Branch 2 (Business plan)</P></Card></Screen>;}
