import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, FileText } from 'lucide-react-native';
import { Card } from '../components/Card';
import { StatusPill } from '../components/StatusPill';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';
import { sortQuotesByDate } from '../utils/sortQuotes';
import { api } from '../services/api';
import { Quote } from '../types/quote';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

export function Dashboard({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listQuotes();
      setQuotes(sortQuotesByDate(data));
    } catch (err) {
      setError('Failed to load quotes. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchQuotes();
    }, [fetchQuotes]),
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Quotes</Text>
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('CreateQuote')}
        >
          <Plus color="#FFFFFF" size={24} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <View style={styles.retryButton}>
            <Button title="Retry" onPress={fetchQuotes} />
          </View>
        </View>
      ) : (
        <FlatList
          data={quotes}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate('ViewQuote', { id: item._id })}
            >
              <Card style={styles.quoteCard}>
                <View style={styles.quoteHeader}>
                  <FileText color="#2563EB" size={20} />
                  <StatusPill status={item.status} />
                </View>
                <Text style={styles.customerName}>{item.customerName}</Text>
                <Text style={styles.tradeType}>{item.tradeType}</Text>
              </Card>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No quotes yet</Text>
              <Text style={styles.emptySubtitle}>Tap + to create your first quote</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.light.textPrimary,
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 24,
    gap: 12,
  },
  quoteCard: {
    gap: 8,
  },
  quoteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customerName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.light.textPrimary,
  },
  tradeType: {
    fontSize: 14,
    color: colors.light.textSecondary,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: colors.light.danger,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    width: 160,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 120,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.light.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.light.textSecondary,
  },
});
