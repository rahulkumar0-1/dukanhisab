import React from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList, TabParamList, useNav } from './routes';
import { Ionicons } from '@expo/vector-icons';
import { C, HeaderBtn } from '../../shared/ui/components';
import { layout } from '../../shared/ui/theme';
import { useT } from '../../data/store';
import HomeScreen from '../../features/home/HomeScreen';
import BillScreen from '../../features/billing/BillScreen';
import StockScreen from '../../features/inventory/StockScreen';
import KhataScreen from '../../features/khata/KhataScreen';
import ProfitScreen from '../../features/reports/ProfitScreen';
import ProductFormScreen from '../../features/inventory/ProductFormScreen';
import ScannerScreen from '../../features/scanning/ScannerScreen';
import CustomerFormScreen from '../../features/khata/CustomerFormScreen';
import CustomerDetailScreen from '../../features/khata/CustomerDetailScreen';
import SuppliersScreen from '../../features/suppliers/SuppliersScreen';
import SupplierFormScreen from '../../features/suppliers/SupplierFormScreen';
import SupplierDetailScreen from '../../features/suppliers/SupplierDetailScreen';
import PurchaseFormScreen from '../../features/suppliers/PurchaseFormScreen';
import OrderListScreen from '../../features/suppliers/OrderListScreen';
import SettingsScreen from '../../features/settings/SettingsScreen';


const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const header = {
  headerStyle: { backgroundColor: C.surface },
  headerTintColor: C.text,
  headerTitleStyle: { fontWeight: '700' as const },
  headerShadowVisible: false,
};

const ICONS: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
  Home: 'home-outline',
  Bill: 'receipt-outline',
  Stock: 'cube-outline',
  Khata: 'book-outline',
  Profit: 'trending-up-outline',
};

function Tabs() {
  const t = useT();
  const nav = useNav();
  const { width } = useWindowDimensions();
  const sidebar = Platform.OS === 'web' && width >= layout.desktopBreakpoint;
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...header,
        tabBarPosition: sidebar ? 'left' : 'bottom',
        tabBarLabelPosition: sidebar ? 'beside-icon' : 'below-icon',
        tabBarActiveTintColor: sidebar ? C.onBrand : C.primary,
        tabBarInactiveTintColor: sidebar ? C.onBrandMuted : C.textMuted,
        tabBarActiveBackgroundColor: sidebar ? C.brandSelected : C.primarySubtle,
        tabBarStyle: sidebar
          ? { width: 208, backgroundColor: C.brandDark, borderRightWidth: 0, paddingHorizontal: 12, paddingTop: 24 }
          : { backgroundColor: C.surface, borderTopColor: C.border },
        tabBarItemStyle: sidebar
          ? { minHeight: 48, marginBottom: 6, borderRadius: 8 }
          : { marginHorizontal: 3, marginVertical: 4, borderRadius: 8 },
        tabBarLabelStyle: { fontSize: sidebar ? 14 : 12, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONS[route.name]} color={color} size={size} />,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: t('home'), headerTitle: t('todayTitle'), headerRight: () => <HeaderBtn label={t('settings')} onPress={() => nav.navigate('Settings')} /> }}
      />
      <Tab.Screen name="Bill" component={BillScreen} options={{ title: t('bill'), headerTitle: t('newBill') }} />
      <Tab.Screen name="Stock" component={StockScreen} options={{ title: t('stock'), headerRight: () => <HeaderBtn label={t('suppliers')} onPress={() => nav.navigate('Suppliers')} /> }} />
      <Tab.Screen name="Khata" component={KhataScreen} options={{ title: t('khata'), headerRight: () => <HeaderBtn label={'+ ' + t('add')} onPress={() => nav.navigate('CustomerForm')} /> }} />
      <Tab.Screen name="Profit" component={ProfitScreen} options={{ title: t('profit') }} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const t = useT();
  return (
    <Stack.Navigator screenOptions={header}>
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="Scanner" component={ScannerScreen} options={{ title: t('scan'), presentation: 'fullScreenModal', headerShown: false }} />
      <Stack.Screen name="ProductForm" component={ProductFormScreen} options={{ title: t('addItem') }} />
      <Stack.Screen name="CustomerForm" component={CustomerFormScreen} options={{ title: t('addCustomer') }} />
      <Stack.Screen name="CustomerDetail" component={CustomerDetailScreen} options={{ title: t('khata') }} />
      <Stack.Screen name="Suppliers" component={SuppliersScreen} options={{ title: t('suppliers') }} />
      <Stack.Screen name="SupplierForm" component={SupplierFormScreen} options={{ title: t('addSupplier') }} />
      <Stack.Screen name="SupplierDetail" component={SupplierDetailScreen} options={{ title: t('supplier') }} />
      <Stack.Screen name="PurchaseForm" component={PurchaseFormScreen} options={{ title: t('purchase') }} />
      <Stack.Screen name="OrderList" component={OrderListScreen} options={{ title: t('orderList') }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: t('settings') }} />
    </Stack.Navigator>
  );
}
