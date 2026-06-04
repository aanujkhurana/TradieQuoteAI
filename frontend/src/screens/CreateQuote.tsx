import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { RootStackParamList } from '../../App';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateQuote'>;

const TRADE_TYPES = ['Plumbing', 'Electrical', 'Cleaning', 'Landscaping', 'Painting', 'Handyman'];

export function CreateQuote({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <ArrowLeft color={colors.light.textPrimary} size={24} onPress={() => navigation.goBack()} />
        <Text style={styles.title}>New Quote</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Customer Details</Text>
          <Input placeholder="Full name" style={styles.input} />
          <Input placeholder="Email" style={styles.input} keyboardType="email-address" />
          <Input placeholder="Phone" style={styles.input} keyboardType="phone-pad" />
          <Input placeholder="Address" style={styles.input} />
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Job Details</Text>
          <Input placeholder="Describe the job" style={styles.input} multiline numberOfLines={4} />
          <Text style={styles.label}>Trade Type</Text>
          <View style={styles.tradeGrid}>
            {TRADE_TYPES.map((trade) => (
              <View key={trade} style={styles.tradeChip}>
                <Text style={styles.tradeChipText}>{trade}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Button title="Generate Quote" onPress={() => {}} />
      </ScrollView>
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
    fontSize: 20,
    fontWeight: '600',
    color: colors.light.textPrimary,
  },
  content: {
    padding: 24,
    gap: 16,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.light.textPrimary,
    marginBottom: 4,
  },
  input: {
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.light.textSecondary,
    marginTop: 8,
  },
  tradeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tradeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.light.border,
    backgroundColor: colors.light.surface,
  },
  tradeChipText: {
    fontSize: 14,
    color: colors.light.textPrimary,
  },
});
