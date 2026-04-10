import React from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHistory } from '../context/HistoryContext';
import { useNavigation } from '@react-navigation/native';

const RISK_COLORS = {
  low: { bg: '#E8F8F0', text: '#2D9E6B' },
  medium: { bg: '#FFF4E0', text: '#E8900A' },
  high: { bg: '#FFEAEA', text: '#E84040' },
};

export default function HistoryScreen() {
  const { scans } = useHistory();
  const navigation = useNavigation();

  const renderItem = ({ item }) => {
    const rc = RISK_COLORS[item.risk_level] || RISK_COLORS.low;
    const dateStr = new Date(item.date).toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric'
    });

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('Home', {
          screen: 'Result',
          params: { result: item, imageUri: item.imageUri }
        })}
        activeOpacity={0.8}
      >
        <View style={styles.cardLeft}>
          <View style={[styles.scanThumb, { backgroundColor: rc.bg }]}>
            <Ionicons name="scan" size={22} color={rc.text} />
          </View>
          <View style={{ marginLeft: 14 }}>
            <Text style={styles.diagnosis}>{item.diagnosis}</Text>
            <Text style={styles.date}>{dateStr}</Text>
            <Text style={styles.confidence}>
              {Math.round((item.confidence || 0) * 100)}% confidence
            </Text>
          </View>
        </View>
        <View style={[styles.badge, { backgroundColor: rc.bg }]}>
          <Text style={[styles.badgeText, { color: rc.text }]}>
            {item.risk_level?.toUpperCase()}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Scan History</Text>
      <Text style={styles.subtitle}>{scans.length} total scans</Text>

      {scans.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="time-outline" size={60} color="#DDD" />
          <Text style={styles.emptyText}>No scans yet</Text>
          <Text style={styles.emptySubtext}>Your scan history will appear here</Text>
        </View>
      ) : (
        <FlatList
          data={scans}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  title: { fontSize: 32, fontWeight: '800', color: '#1A1A1A', paddingHorizontal: 20, paddingTop: 10, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: '#BBB', paddingHorizontal: 20, marginBottom: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  scanThumb: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  diagnosis: { fontSize: 16, fontWeight: '600', color: '#1A1A1A', marginBottom: 3 },
  date: { fontSize: 13, color: '#AAA' },
  confidence: { fontSize: 12, color: '#BBB', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 20, fontWeight: '700', color: '#CCC', marginTop: 16 },
  emptySubtext: { fontSize: 14, color: '#DDD', marginTop: 6 },
});
