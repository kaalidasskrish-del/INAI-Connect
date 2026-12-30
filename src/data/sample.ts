export type PlanId='free'|'pro'|'business';
export const PLANS=[
 {id:'free' as PlanId,name:'Free',monthly:0,yearly:0,features:['Voice billing (typed)','Stock & Khata','Ads shown','1 branch']},
 {id:'pro' as PlanId,name:'Pro',monthly:149,yearly:1499,features:['No ads','Unlimited bills','Reports & GST','Loyalty & delivery','Priority support']},
 {id:'business' as PlanId,name:'Business',monthly:399,yearly:3999,features:['Everything in Pro','Multi-branch','Staff roles','Supplier network','Bank passport priority']}
];
export const BUSINESS_TYPES=['Kirana / Grocery','Pharmacy','Restaurant / Cafe','Textiles','Electronics','Hardware','Salon','Services','Other'];
export const SAMPLE_PRODUCTS=[
 {id:'1',name:'Rice 1kg',price:65,stock:42,gst:0},{id:'2',name:'Milk 500ml',price:30,stock:8,gst:0},
 {id:'3',name:'Sugar 1kg',price:48,stock:25,gst:5},{id:'4',name:'Soap',price:35,stock:5,gst:18},
 {id:'5',name:'Tea Powder 250g',price:120,stock:18,gst:5}];
export const SAMPLE_KHATA=[
 {id:'1',name:'Murugan',due:1250,last:'2 days ago'},{id:'2',name:'Priya',due:430,last:'Today'},
 {id:'3',name:'Hotel Anand',due:5600,last:'1 week ago'}];
export const SAMPLE_NETWORK=[
 {id:'1',role:'Supplier',name:'Sri Lakshmi Distributors',trust:92,city:'Chennai'},
 {id:'2',role:'Customer',name:'Anitha R',trust:88,city:'Madurai'},
 {id:'3',role:'Bank',name:'Partner Bank (demo)',trust:95,city:'India'},
 {id:'4',role:'Staff',name:'Karthik — Cashier',trust:90,city:'Shop'}];
export const SAMPLE_ADS=[
 {id:'1',title:'Wholesale Rice Offer',sponsor:'Sri Lakshmi Distributors',cta:'View offer',pricePerMonth:999,impressions:1240,clicks:86,active:true},
 {id:'2',title:'Free Delivery Partner Trial',sponsor:'FastKart Demo',cta:'Try now',pricePerMonth:1499,impressions:980,clicks:54,active:true}];
export const inr=(n:number)=>'₹'+n.toLocaleString('en-IN');
