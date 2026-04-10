import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { analyzeImage } from '../services/api';
import { useHistory } from '../context/HistoryContext';

export default function ScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState('choose');
  const [capturedImage, setCapturedImage] = useState(null);
  const cameraRef = useRef(null);
  const { addScan } = useHistory();

  const takePicture = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
    await processImage(photo.uri);  // ✅ just pass URI
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      await processImage(result.assets[0].uri);  // ✅ just pass URI
    }
  };

  const processImage = async (uri) => {
    setCapturedImage(uri);
    setMode('loading');
    try {
      const result = await analyzeImage(uri);  // ✅ URI goes to api.js → server
      const scanRecord = {
        ...result,
        imageUri: uri,
        date: new Date().toISOString().split('T')[0],
      };
      addScan(scanRecord);
      navigation.navigate('Result', { result: scanRecord, imageUri: uri });
      setMode('choose');
    } catch (err) {
      Alert.alert(
        'Connection Error',
        `Could not reach ML server.\n\n1. Is server.py running?\n2. Same WiFi?\n3. IP correct in api.js?\n\nError: ${err.message}`
      );
      setMode('choose');
    }
  };

  if (mode === 'loading') {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        {capturedImage && <Image source={{ uri: capturedImage }} style={styles.loadingImage} />}
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#FF6B6B" />
            <Text style={styles.loadingTitle}>Analyzing your scan</Text>
            <Text style={styles.loadingDesc}>AI is examining the lesion...</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (mode === 'camera') {
    if (!permission?.granted) {
      return (
        <SafeAreaView style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={60} color="#CCC" />
          <Text style={styles.permissionText}>Camera access needed</Text>
          <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
            <Text style={styles.permissionBtnText}>Allow Camera</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }
    return (
      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} ref={cameraRef} facing="back">
          <SafeAreaView style={styles.cameraOverlay}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setMode('choose')}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <View style={styles.cameraFrame}>
              <View style={styles.frameCornerTL} />
              <View style={styles.frameCornerTR} />
              <View style={styles.frameCornerBL} />
              <View style={styles.frameCornerBR} />
            </View>
            <Text style={styles.cameraHint}>Center the lesion in the frame</Text>
            <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
              <View style={styles.captureBtnInner} />
            </TouchableOpacity>
          </SafeAreaView>
        </CameraView>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>New Scan</Text>
      <Text style={styles.subtitle}>Capture or upload a skin lesion photo</Text>

      <View style={styles.optionContainer}>
        <TouchableOpacity style={styles.option} onPress={() => setMode('camera')} activeOpacity={0.85}>
          <View style={[styles.optionIcon, { backgroundColor: '#FFF0F0' }]}>
            <Ionicons name="camera" size={40} color="#FF6B6B" />
          </View>
          <Text style={styles.optionTitle}>Use Camera</Text>
          <Text style={styles.optionDesc}>Take a photo right now</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option} onPress={pickFromGallery} activeOpacity={0.85}>
          <View style={[styles.optionIcon, { backgroundColor: '#EEF4FF' }]}>
            <Ionicons name="images" size={40} color="#4A7FFF" />
          </View>
          <Text style={styles.optionTitle}>From Gallery</Text>
          <Text style={styles.optionDesc}>Choose an existing photo</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>📸 For best results</Text>
        {[
          'Use good lighting, preferably natural',
          'Keep the camera steady — no blur',
          'Fill the frame with just the lesion',
          'Clean the area before photographing',
        ].map((tip, i) => (
          <View key={i} style={styles.tipRow}>
            <View style={styles.tipDot} />
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.disclaimer}>
        ⚠️ For informational purposes only. Does not replace medical advice.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8', padding: 20 },
  title: { fontSize: 32, fontWeight: '800', color: '#1A1A1A', marginBottom: 6, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: '#999', marginBottom: 28 },
  optionContainer: { flexDirection: 'row', gap: 14, marginBottom: 24 },
  option: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },
  optionIcon: { width: 70, height: 70, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  optionTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 4 },
  optionDesc: { fontSize: 13, color: '#999', textAlign: 'center' },
  tipsCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  tipsTitle: { fontSize: 15, fontWeight: '700', color: '#1A1A1A', marginBottom: 12 },
  tipRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  tipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FF6B6B', marginRight: 10 },
  tipText: { fontSize: 13, color: '#555' },
  disclaimer: { fontSize: 12, color: '#BBB', textAlign: 'center', lineHeight: 18 },
  cameraContainer: { flex: 1 },
  camera: { flex: 1 },
  cameraOverlay: { flex: 1, justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { alignSelf: 'flex-start', backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, padding: 8 },
  cameraFrame: { width: 250, height: 250, position: 'relative' },
  frameCornerTL: { position: 'absolute', top: 0, left: 0, width: 30, height: 30, borderTopWidth: 3, borderLeftWidth: 3, borderColor: '#FF6B6B', borderTopLeftRadius: 8 },
  frameCornerTR: { position: 'absolute', top: 0, right: 0, width: 30, height: 30, borderTopWidth: 3, borderRightWidth: 3, borderColor: '#FF6B6B', borderTopRightRadius: 8 },
  frameCornerBL: { position: 'absolute', bottom: 0, left: 0, width: 30, height: 30, borderBottomWidth: 3, borderLeftWidth: 3, borderColor: '#FF6B6B', borderBottomLeftRadius: 8 },
  frameCornerBR: { position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderBottomWidth: 3, borderRightWidth: 3, borderColor: '#FF6B6B', borderBottomRightRadius: 8 },
  cameraHint: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: '500', backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  captureBtn: { width: 76, height: 76, borderRadius: 38, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#FFFFFF', marginBottom: 20 },
  captureBtnInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFFFFF' },
  loadingContainer: { flex: 1, backgroundColor: '#000' },
  loadingImage: { ...StyleSheet.absoluteFillObject, opacity: 0.4 },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  loadingCard: { backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 24, padding: 36, alignItems: 'center', width: 240 },
  loadingTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A', marginTop: 16 },
  loadingDesc: { fontSize: 14, color: '#999', marginTop: 6 },
  permissionContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, backgroundColor: '#F8F8F8' },
  permissionText: { fontSize: 18, color: '#555', marginTop: 16, marginBottom: 24 },
  permissionBtn: { backgroundColor: '#FF6B6B', paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14 },
  permissionBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
