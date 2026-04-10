import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHistory } from '../context/HistoryContext';

const MenuItem = ({ icon, label, color = '#555', danger }) => (
  <TouchableOpacity style={styles.menuItem}>
    <View style={[styles.menuIcon, { backgroundColor: danger ? '#FFEAEA' : '#F5F5F5' }]}>
      <Ionicons name={icon} size={20} color={danger ? '#E84040' : color} />
    </View>
    <Text style={[styles.menuLabel, danger && { color: '#E84040' }]}>{label}</Text>
    <Ionicons name="chevron-forward" size={16} color="#DDD" style={{ marginLeft: 'auto' }} />
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const { scans } = useHistory();

  const stats = {
    total: scans.length,
    low: scans.filter(s => s.risk_level === 'low').length,
    medium: scans.filter(s => s.risk_level === 'medium').length,
    high: scans.filter(s => s.risk_level === 'high').length,
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Profile</Text>

        <View style={styles.profileSection}>
          <View style={styles.avatarLarge}>
            <Ionicons name="person" size={40} color="#FF6B6B" />
          </View>
          <Text style={styles.profileName}>My Profile</Text>
          <Text style={styles.profileEmail}>SkinScan User</Text>
        </View>

        <View style={styles.statsCard}>
          {[
            { label: 'Total', value: stats.total, color: '#4A7FFF' },
            { label: 'Healthy', value: stats.low, color: '#2D9E6B' },
            { label: 'Watch', value: stats.medium, color: '#E8900A' },
            { label: 'Urgent', value: stats.high, color: '#E84040' },
          ].map(s => (
            <View key={s.label} style={styles.statItem}>
              <Text style={[styles.statNum, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.menuGroup}>
          <Text style={styles.menuGroupTitle}>Settings</Text>
          <MenuItem icon="notifications-outline" label="Scan Reminders" />
          <MenuItem icon="shield-checkmark-outline" label="Privacy & Data" />
          <MenuItem icon="wifi-outline" label="Server Connection" color="#4A7FFF" />
          <MenuItem icon="information-circle-outline" label="About SkinScan" />
        </View>

        <View style={styles.menuGroup}>
          <Text style={styles.menuGroupTitle}>Support</Text>
          <MenuItem icon="help-circle-outline" label="How to scan correctly" />
          <MenuItem icon="medical-outline" label="Find a dermatologist" />
          <MenuItem icon="mail-outline" label="Contact Support" />
        </View>

        <View style={styles.menuGroup}>
          <MenuItem icon="trash-outline" label="Delete all data" danger />
        </View>

        <Text style={styles.version}>SkinScan v1.0.0</Text>
        <Text style={styles.disclaimer}>Not a substitute for professional medical advice.</Text>
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  title: { fontSize: 32, fontWeight: '800', color: '#1A1A1A', paddingHorizontal: 20, paddingTop: 10, letterSpacing: -0.5 },
  profileSection: { alignItems: 'center', paddingVertical: 24 },
  avatarLarge: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#FFF0F0', justifyContent: 'center', alignItems: 'center', marginBottom: 14, borderWidth: 3, borderColor: '#FFD0D0' },
  profileName: { fontSize: 22, fontWeight: '700', color: '#1A1A1A' },
  profileEmail: { fontSize: 14, color: '#AAA', marginTop: 4 },
  statsCard: { flexDirection: 'row', marginHorizontal: 20, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  statLabel: { fontSize: 11, color: '#AAA', marginTop: 4, fontWeight: '500' },
  menuGroup: { marginHorizontal: 20, marginBottom: 12 },
  menuGroupTitle: { fontSize: 13, color: '#BBB', fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8, marginLeft: 4 },
  menuItem: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 2, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 6, elevation: 1 },
  menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  menuLabel: { fontSize: 15, fontWeight: '500', color: '#1A1A1A' },
  version: { textAlign: 'center', fontSize: 12, color: '#CCC', marginTop: 20 },
  disclaimer: { textAlign: 'center', fontSize: 11, color: '#DDD', marginTop: 4 },
});
