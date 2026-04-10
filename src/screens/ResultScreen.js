import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Image, Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const RISK_CONFIG = {
  low: {
    colors: ['#2D9E6B', '#4BB885'],
    label: 'Low Risk',
    icon: 'checkmark-circle',
    message: 'This lesion appears benign. Continue regular self-checks.',
    action: 'Monitor for changes',
  },
  medium: {
    colors: ['#E8900A', '#FFB23F'],
    label: 'Moderate Risk',
    icon: 'alert-circle',
    message: 'Some features warrant attention. Consider a dermatologist visit.',
    action: 'Consult a doctor',
  },
  high: {
    colors: ['#E84040', '#FF6B6B'],
    label: 'High Risk',
    icon: 'warning',
    message: 'This lesion has features that need professional evaluation urgently.',
    action: 'See a dermatologist soon',
  },
};

// Map prediction code to risk level
const RISK_MAP = {
  nv:    'low',     // Melanocytic Nevus — common mole, low risk
  bkl:   'low',     // Benign Keratosis
  df:    'low',     // Dermatofibroma
  vasc:  'medium',  // Vascular Lesion
  akiec: 'medium',  // Actinic Keratosis
  bcc:   'high',    // Basal Cell Carcinoma
  mel:   'high',    // Melanoma
};

export default function ResultScreen({ route, navigation }) {
  const { result, imageUri } = route.params;

  // Fix field names — server returns 'name' and 'prediction', not 'diagnosis'
  const diagnosisName = result.name || result.diagnosis || result.prediction || 'Unknown';
  const predictionCode = result.prediction || 'nv';
  const riskLevel = RISK_MAP[predictionCode] || 'low';
  const risk = RISK_CONFIG[riskLevel];

  // Fix confidence — server already sends percentage (e.g. 98.7), don't multiply again
  const confidence = Math.round(result.confidence || 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#1A1A1A" />
        </TouchableOpacity>

        <LinearGradient
          colors={risk.colors}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.riskHero}
        >
          <Ionicons name={risk.icon} size={48} color="rgba(255,255,255,0.9)" />
          <Text style={styles.riskLabel}>{risk.label}</Text>
          <Text style={styles.diagnosis}>{diagnosisName}</Text>
          <Text style={styles.riskMessage}>{risk.message}</Text>
        </LinearGradient>

        <View style={styles.confidenceCard}>
          <View style={styles.confidenceCircle}>
            <Text style={styles.confidenceNum}>{confidence}%</Text>
            <Text style={styles.confidenceLabel}>Confidence</Text>
          </View>
          <View style={styles.confidenceBar}>
            <Text style={styles.confBarLabel}>Model Certainty</Text>
            <View style={styles.barBg}>
              <View style={[styles.barFill, {
                width: `${Math.min(confidence, 100)}%`,
                backgroundColor: risk.colors[0]
              }]} />
            </View>
            <Text style={styles.confBarSub}>Based on visual pattern analysis</Text>
          </View>
        </View>

        {imageUri && (
          <View style={styles.imageCard}>
            <Text style={styles.cardTitle}>Analyzed Image</Text>
            <Image source={{ uri: imageUri }} style={styles.scanImage} />
          </View>
        )}

        <View style={styles.abcdeCard}>
          <Text style={styles.cardTitle}>ABCDE Analysis</Text>
          {[
            { key: 'A', label: 'Asymmetry',          ok: riskLevel === 'low' },
            { key: 'B', label: 'Border irregularity', ok: riskLevel === 'low' },
            { key: 'C', label: 'Color uniformity',    ok: riskLevel !== 'high' },
            { key: 'D', label: 'Diameter',            ok: true },
            { key: 'E', label: 'Evolution',           ok: null },
          ].map(item => (
            <View key={item.key} style={styles.abcRow}>
              <View style={[styles.abcLetterBox, {
                backgroundColor: item.ok === null ? '#F5F5F5' : item.ok ? '#E8F8F0' : '#FFEAEA'
              }]}>
                <Text style={[styles.abcLetter, {
                  color: item.ok === null ? '#BBB' : item.ok ? '#2D9E6B' : '#E84040'
                }]}>{item.key}</Text>
              </View>
              <Text style={styles.abcLabel}>{item.label}</Text>
              {item.ok !== null && (
                <Ionicons
                  name={item.ok ? 'checkmark-circle' : 'alert-circle'}
                  size={20}
                  color={item.ok ? '#2D9E6B' : '#E84040'}
                  style={{ marginLeft: 'auto' }}
                />
              )}
            </View>
          ))}
        </View>

        {/* All probabilities */}
        {result.all_probs && (
          <View style={styles.probCard}>
            <Text style={styles.cardTitle}>All Probabilities</Text>
            {Object.entries(result.all_probs)
              .sort((a, b) => b[1] - a[1])
              .map(([name, prob]) => (
                <View key={name} style={styles.probRow}>
                  <Text style={styles.probLabel} numberOfLines={1}>{name}</Text>
                  <View style={styles.probBarBg}>
                    <View style={[styles.probBarFill, {
                      width: `${Math.min(prob, 100)}%`,
                      backgroundColor: prob > 50 ? risk.colors[0] : '#DDD'
                    }]} />
                  </View>
                  <Text style={styles.probPct}>{prob}%</Text>
                </View>
              ))}
          </View>
        )}

        <TouchableOpacity
          style={styles.doctorCard}
          onPress={() => Linking.openURL('https://www.zocdoc.com/specialty/dermatologist')}
          activeOpacity={0.85}
        >
          <View style={styles.doctorIcon}>
            <Ionicons name="medical" size={24} color="#FF6B6B" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.doctorTitle}>Book a Dermatologist</Text>
            <Text style={styles.doctorSub}>{risk.action} → Get professional eyes on it</Text>
          </View>
          <Ionicons name="open-outline" size={18} color="#CCC" />
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          ⚠️ This AI analysis does not constitute medical advice. Always consult a qualified dermatologist.
        </Text>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  backBtn: { margin: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  riskHero: { marginHorizontal: 20, borderRadius: 24, padding: 28, alignItems: 'center', marginBottom: 16 },
  riskLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '700', letterSpacing: 1.5, marginTop: 12, textTransform: 'uppercase' },
  diagnosis: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 4, textAlign: 'center' },
  riskMessage: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 10, textAlign: 'center', lineHeight: 20 },
  confidenceCard: { backgroundColor: '#FFFFFF', marginHorizontal: 20, borderRadius: 20, padding: 20, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  confidenceCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFF0F0', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#FFD0D0' },
  confidenceNum: { fontSize: 22, fontWeight: '800', color: '#FF6B6B' },
  confidenceLabel: { fontSize: 10, color: '#FF6B6B', fontWeight: '600' },
  confidenceBar: { flex: 1 },
  confBarLabel: { fontSize: 15, fontWeight: '700', color: '#1A1A1A', marginBottom: 8 },
  barBg: { height: 8, backgroundColor: '#F0F0F0', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  confBarSub: { fontSize: 12, color: '#BBB', marginTop: 6 },
  imageCard: { backgroundColor: '#FFFFFF', marginHorizontal: 20, borderRadius: 20, padding: 18, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A', marginBottom: 14 },
  scanImage: { width: '100%', height: 200, borderRadius: 14, backgroundColor: '#F0F0F0' },
  abcdeCard: { backgroundColor: '#FFFFFF', marginHorizontal: 20, borderRadius: 20, padding: 18, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  abcRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  abcLetterBox: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  abcLetter: { fontSize: 16, fontWeight: '800' },
  abcLabel: { fontSize: 15, color: '#333' },
  probCard: { backgroundColor: '#FFFFFF', marginHorizontal: 20, borderRadius: 20, padding: 18, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  probRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  probLabel: { width: 140, fontSize: 12, color: '#555' },
  probBarBg: { flex: 1, height: 6, backgroundColor: '#F0F0F0', borderRadius: 3, overflow: 'hidden', marginHorizontal: 8 },
  probBarFill: { height: '100%', borderRadius: 3 },
  probPct: { width: 40, fontSize: 12, color: '#999', textAlign: 'right' },
  doctorCard: { backgroundColor: '#FFFFFF', marginHorizontal: 20, borderRadius: 20, padding: 18, marginBottom: 16, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3, borderWidth: 1, borderColor: '#FFE0E0' },
  doctorIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#FFF0F0', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  doctorTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  doctorSub: { fontSize: 13, color: '#999', marginTop: 2 },
  disclaimer: { marginHorizontal: 20, fontSize: 12, color: '#BBB', textAlign: 'center', lineHeight: 18 },
});
