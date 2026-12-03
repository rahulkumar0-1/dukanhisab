import React, { useRef } from 'react';
import { Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../application/navigation/routes';
import { Btn, C } from '../../shared/ui/components';
import { deliverScan } from './scanBus';

export default function ScannerScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Scanner'>) {
  const [perm, request] = useCameraPermissions();
  const done = useRef(false);
  const insets = useSafeAreaInsets();

  if (!perm) return <View style={{ flex: 1, backgroundColor: C.cameraBackground }} />;

  if (!perm.granted)
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: C.background }}>
        <Text style={{ fontSize: 17, textAlign: 'center' }}>Dukan Hisab needs the camera to scan barcodes.</Text>
        <Btn title="Allow camera" onPress={request} />
        <Btn title="Back" kind="ghost" onPress={() => navigation.goBack()} />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: C.cameraBackground }}>
      <StatusBar style="light" />
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'] }}
        onBarcodeScanned={({ data }) => {
          if (done.current) return;
          done.current = true;
          navigation.goBack();
          // Let the previous screen come back into focus before it handles the code.
          setTimeout(() => deliverScan(data), 250);
        }}
      />
      <View pointerEvents="none" style={{ position: 'absolute', top: '35%', left: '12%', right: '12%', height: 140, borderWidth: 3, borderColor: C.onBrandMuted, borderRadius: 16 }} />
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 16 }}>
        <Text style={{ color: C.onBrand, textAlign: 'center', marginBottom: 10, fontSize: 15 }}>Point at the barcode on the pack</Text>
        <Btn title="Cancel" kind="ghost" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}
