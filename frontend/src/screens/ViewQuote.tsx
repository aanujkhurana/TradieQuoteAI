import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, FileDown } from 'lucide-react-native';
import { RootStackParamList } from '../../App';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { StatusPill } from '../components/StatusPill';
import { colors } from '../utils/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'ViewQuote'>;

export function ViewQuote({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <ArrowLeft color={colors.light.textPrimary} size={24} onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Quote</Text>
        <FileDown color={colors.light.textSecondary} size={24} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statusRow}>
          <StatusPill status="draft" />
        </View>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Customer</Text>
          <Text style={styles.body}>John Smith</Text>
          <Text style={styles.body}>john@example.com</Text>
          <Text style={styles.body}>0400 000 000</Text>
          <Text style={styles.body}>123 Main St, Sydney NSW 2000</Text>
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Scope of Work</Text>
          <Text style={styles.body}>
            This section will contain the AI-generated scope of work once generated.
          </Text>
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Exclusions</Text>
          <Text style={styles.body}>AI-generated exclusions will appear here.</Text>
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Warranty</Text>
          <Text style={styles.body}>AI-generated warranty wording will appear here.</Text>
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing</Text>
          <Text style={styles.body}>Itemised pricing will appear here.</Text>
        </Card>

        <View style={styles.actions}>
          <Button title="Generate AI Content" onPress={() => {}} />
          <Button
            title="Edit Quote"
            variant="secondary"
            onPress={() => navigation.navigate('EditQuote', { id: '1' })}
          />
          <Button title="Export PDF" variant="secondary" onPress={() => {}} />
        </View>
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
  statusRow: {
    flexDirection: 'row',
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.light.textPrimary,
  },
  body: {
    fontSize: 14,
    color: colors.light.textSecondary,
    lineHeight: 20,
  },
  actions: {
    gap: 12,
    paddingTop: 8,
  },
});
