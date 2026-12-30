export type Lang = 'tanglish'|'english'|'tamil'|'hindi';
export const LANGS:{id:Lang;label:string}[]=[
 {id:'tanglish',label:'Tanglish'},{id:'english',label:'English'},
 {id:'tamil',label:'தமிழ்'},{id:'hindi',label:'हिन्दी'}];
const en={home:'Home',billing:'Billing',stock:'Stock',khata:'Khata',more:'More',welcome:'Welcome to INAI',tagline:'Your business, visible, trusted, connected.',todaySales:"Today's sales",newBill:'New Bill',lowStock:'Low stock',due:'Due amount',plans:'Plans',settings:'Settings',language:'Language',login:'Login',logout:'Logout',network:'Network',passport:'Business Passport',admin:'Authority Panel',ads:'Ads',by:'by Krish'};
export const t:Record<Lang,typeof en>={
 english:en,
 tanglish:{...en,home:'Home',billing:'Billing',stock:'Stock',khata:'Khata',more:'More',welcome:'INAI ku welcome',tagline:'Unga business, visible, trusted, connected.',todaySales:'Innaikku sales',newBill:'Pudhu Bill',lowStock:'Stock kammi',due:'Baaki amount',plans:'Plans',settings:'Settings',language:'Language',login:'Login',logout:'Logout'},
 tamil:{...en,home:'முகப்பு',billing:'பில்',stock:'இருப்பு',khata:'கணக்கு',more:'மேலும்',welcome:'INAI-க்கு வரவேற்கிறோம்',tagline:'உங்கள் வணிகம், தெரியும், நம்பிக்கை, இணைப்பு.',todaySales:'இன்றைய விற்பனை',newBill:'புதிய பில்',lowStock:'குறைந்த இருப்பு',due:'நிலுவை தொகை',plans:'திட்டங்கள்',settings:'அமைப்புகள்',language:'மொழி',login:'உள்நுழை',logout:'வெளியேறு',network:'வலையமைப்பு',passport:'வணிக பாஸ்போர்ட்'},
 hindi:{...en,home:'होम',billing:'बिलिंग',stock:'स्टॉक',khata:'खाता',more:'और',welcome:'INAI में आपका स्वागत है',tagline:'आपका व्यवसाय, दृश्य, विश्वसनीय, जुड़ा हुआ।',todaySales:'आज की बिक्री',newBill:'नया बिल',lowStock:'कम स्टॉक',due:'बकाया राशि',plans:'प्लान',settings:'सेटिंग्स',language:'भाषा',login:'लॉगिन',logout:'लॉगआउट',network:'नेटवर्क',passport:'बिज़नेस पासपोर्ट'}
};
