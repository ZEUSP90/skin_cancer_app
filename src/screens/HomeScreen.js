import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useHistory } from '../context/HistoryContext';

const RISK_COLORS = {
  low: { bg: '#E8F8F0', text: '#2D9E6B' },
  medium: { bg: '#FFF4E0', text: '#E8900A' },
  high: { bg: '#FFEAEA', text: '#E84040' },
};

export default function HomeScreen({ navigation }) {
  const { scans } = useHistory();
  const latestScan = scans[0];
  const lowCount = scans.filter(s => s.risk_level === 'low').length;
  const highCount = scans.filter(s => s.risk_level === 'high').length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning,</Text>
            <Text style={styles.name}>Welcome 👋</Text>
          </View>
          <View style={styles.avatar}>
            <Ionicons name="person" size={20} color="#FF6B6B" />
          </View>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Scan')} activeOpacity={0.9}>
          <LinearGradient
            colors={['#FF6B6B', '#FF8E8E', '#FFB3B3']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroContent}>
              <View>
                <Text style={styles.heroLabel}>SKIN HEALTH</Text>
                <Text style={styles.heroTitle}>Scan Today</Text>
                <Text style={styles.heroSub}>
                  Last scan: {latestScan
                    ? new Date(latestScan.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    : 'Never'}
                </Text>
              </View>
              <View style={styles.heroIconCircle}>
                <Ionicons name="scan" size={36} color="#FFFFFF" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: '#E8F8F0' }]}>
            <Text style={[styles.summaryNumber, { color: '#2D9E6B' }]}>{scans.length}</Text>
            <Text style={styles.summaryLabel}>Total Scans</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#EEF4FF' }]}>
            <Text style={[styles.summaryNumber, { color: '#4A7FFF' }]}>{lowCount}</Text>
            <Text style={styles.summaryLabel}>Healthy</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#FFEAEA' }]}>
            <Text style={[styles.summaryNumber, { color: '#E84040' }]}>{highCount}</Text>
            <Text style={styles.summaryLabel}>Review Needed</Text>
          </View>
        </View>

        {latestScan && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Latest Result</Text>
            <TouchableOpacity
              style={styles.latestCard}
              onPress={() => navigation.navigate('Result', { result: latestScan })}
            >
              <View style={styles.latestLeft}>
                <View style={[styles.riskDot, { backgroundColor: RISK_COLORS[latestScan.risk_level]?.text }]} />
                <View style={{ marginLeft: 12 }}>
                  <Text style={styles.latestDiagnosis}>{latestScan.diagnosis}</Text>
                  <Text style={styles.latestDate}>{new Date(latestScan.date).toLocaleDateString()}</Text>
                </View>
              </View>
              <View style={[styles.riskBadge, { backgroundColor: RISK_COLORS[latestScan.risk_level]?.bg }]}>
                <Text style={[styles.riskText, { color: RISK_COLORS[latestScan.risk_level]?.text }]}>
                  {latestScan.risk_level?.toUpperCase()}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ABCDE Self-Check</Text>
          {[
            { letter: 'A', label: 'Asymmetry', desc: 'One half unlike the other' },
            { letter: 'B', label: 'Border', desc: 'Irregular, ragged edges' },
            { letter: 'C', label: 'Color', desc: 'Variation in color' },
            { letter: 'D', label: 'Diameter', desc: 'Larger than 6mm' },
            { letter: 'E', label: 'Evolution', desc: 'Changing over time' },
          ].map(item => (
            <View key={item.letter} style={styles.abcdeRow}>
              <View style={styles.abcdeLetter}>
                <Text style={styles.abcdeLetterText}>{item.letter}</Text>
              </View>
              <View>
                <Text style={styles.abcdeLabel}>{item.label}</Text>
                <Text style={styles.abcdeDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.doctorCTA}>
          <Ionicons name="medical" size={22} color="#FFFFFF" />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.doctorTitle}>Talk to a Dermatologist</Text>
            <Text style={styles.doctorSub}>Book a consultation for expert review</Text>
          </View>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 16 },
  greeting: { fontSize: 14, color: '#999', fontWeight: '500' },
  name: { fontSize: 26, fontWeight: '700', color: '#1A1A1A', letterSpacing: -0.5 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF0F0', justifyContent: 'center', alignItems: 'center' },
  heroCard: { marginHorizontal: 20, borderRadius: 24, padding: 24, marginBottom: 16 },
  heroContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)', fontWeight: '700', letterSpacing: 1.5, marginBottom: 4 },
  heroTitle: { fontSize: 32, color: '#FFFFFF', fontWeight: '800', letterSpacing: -1 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  heroIconCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center' },
  summaryRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 16 },
  summaryCard: { flex: 1, borderRadius: 16, padding: 14 },
  summaryNumber: { fontSize: 28, fontWeight: '800', letterSpacing: -1 },
  summaryLabel: { fontSize: 11, color: '#666', marginTop: 2, fontWeight: '500' },
  section: { paddingHorizontal: 20, marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A1A', marginBottom: 10 },
  latestCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  latestLeft: { flexDirection: 'row', alignItems: 'center' },
  riskDot: { width: 12, height: 12, borderRadius: 6 },
  latestDiagnosis: { fontSize: 16, fontWeight: '600', color: '#1A1A1A' },
  latestDate: { fontSize: 13, color: '#999', marginTop: 2 },
  riskBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  riskText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  abcdeRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 },
  abcdeLetter: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFF0F0', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  abcdeLetterText: { fontSize: 18, fontWeight: '800', color: '#FF6B6B' },
  abcdeLabel: { fontSize: 15, fontWeight: '600', color: '#1A1A1A' },
  abcdeDesc: { fontSize: 13, color: '#999' },
  doctorCTA: { marginHorizontal: 20, backgroundColor: '#1A1A1A', borderRadius: 18, padding: 18, flexDirection: 'row', alignItems: 'center' },
  doctorTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  doctorSub: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
});
