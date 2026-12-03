import { NavigatorScreenParams, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type TabParamList = { Home: undefined; Bill: undefined; Stock: { filter?: 'low' | 'expiring' } | undefined; Khata: undefined; Profit: undefined };

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Scanner: undefined;
  ProductForm: { id?: string; barcode?: string } | undefined;
  CustomerForm: { id?: string } | undefined;
  CustomerDetail: { id: string };
  Suppliers: undefined;
  SupplierForm: { id?: string } | undefined;
  SupplierDetail: { id: string };
  PurchaseForm: { supplierId?: string } | undefined;
  OrderList: undefined;
  Settings: undefined;
};

export type Nav = NativeStackNavigationProp<RootStackParamList>;
export const useNav = () => useNavigation<Nav>();
