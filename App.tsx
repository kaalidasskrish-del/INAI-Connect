import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Text} from 'react-native';
import {AppProvider,useApp} from './src/context/AppContext';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import BillingScreen from './src/screens/BillingScreen';
import StockScreen from './src/screens/StockScreen';
import KhataScreen from './src/screens/KhataScreen';
import MoreScreen from './src/screens/MoreScreen';
import NetworkScreen from './src/screens/NetworkScreen';
import PassportScreen from './src/screens/PassportScreen';
import PlansScreen from './src/screens/PlansScreen';
import AdminScreen from './src/screens/AdminScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import LegalScreen from './src/screens/LegalScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import LoyaltyScreen from './src/screens/LoyaltyScreen';
const Stack=createNativeStackNavigator(); const Tab=createBottomTabNavigator();
function MainTabs(){
 const{tr,theme}=useApp();
 const icon=(e:string)=>({tabBarIcon:()=> <Text style={{fontSize:20}}>{e}</Text>});
 return <Tab.Navigator screenOptions={{headerShown:false,tabBarStyle:{backgroundColor:theme.card,borderTopColor:theme.border},tabBarActiveTintColor:theme.secondary,tabBarInactiveTintColor:theme.muted}}>
  <Tab.Screen name="Home" component={DashboardScreen} options={{title:tr.home,...icon('🏠')}}/>
  <Tab.Screen name="Billing" component={BillingScreen} options={{title:tr.billing,...icon('🎙️')}}/>
  <Tab.Screen name="Stock" component={StockScreen} options={{title:tr.stock,...icon('📦')}}/>
  <Tab.Screen name="Khata" component={KhataScreen} options={{title:tr.khata,...icon('📒')}}/>
  <Tab.Screen name="More" component={MoreScreen} options={{title:tr.more,...icon('✨')}}/>
 </Tab.Navigator>;
}
function Root(){
 const{theme}=useApp();
 return <NavigationContainer>
  <Stack.Navigator screenOptions={{headerStyle:{backgroundColor:theme.bg},headerTintColor:theme.text,contentStyle:{backgroundColor:theme.bg}}}>
   <Stack.Screen name="Login" component={LoginScreen} options={{headerShown:false}}/>
   <Stack.Screen name="Main" component={MainTabs} options={{headerShown:false}}/>
   <Stack.Screen name="Network" component={NetworkScreen}/>
   <Stack.Screen name="Passport" component={PassportScreen}/>
   <Stack.Screen name="Plans" component={PlansScreen}/>
   <Stack.Screen name="Admin" component={AdminScreen}/>
   <Stack.Screen name="Settings" component={SettingsScreen}/>
   <Stack.Screen name="Legal" component={LegalScreen}/>
   <Stack.Screen name="Reports" component={ReportsScreen}/>
   <Stack.Screen name="Loyalty" component={LoyaltyScreen}/>
  </Stack.Navigator>
 </NavigationContainer>;
}
export default function App(){return <AppProvider><Root/></AppProvider>;}
