import type { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from './routes';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['dukan-hisab://'],
  config: {
    initialRouteName: 'Tabs',
    screens: {
      Tabs: {
        initialRouteName: 'Home',
        screens: {
          Home: '',
          Bill: 'billing',
          Stock: {
            path: 'stock',
            parse: { filter: (value) => value === 'low' || value === 'expiring' ? value : undefined },
          },
          Khata: 'khata',
          Profit: 'profit',
        },
      },
      ProductForm: 'stock/item/:id?',
      CustomerForm: 'khata/customer/edit/:id?',
      CustomerDetail: 'khata/customer/:id',
      Suppliers: 'suppliers',
      SupplierForm: 'suppliers/edit/:id?',
      SupplierDetail: 'suppliers/detail/:id',
      PurchaseForm: 'purchases/new/:supplierId?',
      OrderList: 'order-list',
      Settings: 'settings',
      Scanner: 'scanner',
    },
  },
};
