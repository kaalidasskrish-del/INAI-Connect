import React from 'react'; import {Screen,Card,H1,H2,P,AdBanner} from '../components/UI';
import {SAMPLE_NETWORK} from '../data/sample'; import {useApp} from '../context/AppContext';
export default function NetworkScreen(){const{tr}=useApp();return <Screen><H1>🤝 {tr.network}</H1><P>Owner • Staff • Customer • Supplier • Bank — one trusted circle.</P><AdBanner/>
{SAMPLE_NETWORK.map(n=><Card key={n.id}><H2>{n.role}: {n.name}</H2><P>{n.city} • Trust score {n.trust}/100</P></Card>)}</Screen>;}
