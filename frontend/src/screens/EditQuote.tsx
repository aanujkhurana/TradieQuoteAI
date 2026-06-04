import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { RootStackParamList } from '../../App';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'EditQuote'>;

export function EditQuote({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <ArrowLeft color={colors.light.textPrimary} size={24} onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Edit Quote</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Scope of Work</Text>
          <Input multiline numberOfLines={6} style={styles.input} placeholder="Describe the work..." />
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Exclusions</Text>
          <Input multiline numberOfLines={4} style={styles.input} placeholder="What's not included..." />
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Warranty</Text>
          <Input multiline numberOfLines={4} style={styles.input} placeholder="Warranty terms..." />
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing</Text>
          <Input multiline numberOfLines={3} style={styles.input} placeholder="Itemised pricing..." />
        </Card>

        <Button title="Save Changes" onPress={() => {}} />
        <Button title="Export PDF" variant="secondary" onPress={() => {}} />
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
});
