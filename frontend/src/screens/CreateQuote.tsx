import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { RootStackParamList } from '../../App';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';
import { api } from '../services/api';
import { validateQuoteForm, QuoteFormState } from '../utils/validateQuoteForm';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateQuote'>;

const TRADE_TYPES = ['Plumbing', 'Electrical', 'Cleaning', 'Landscaping', 'Painting', 'Handyman'];

export function CreateQuote({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  const [form, setForm] = useState<QuoteFormState>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    jobDescription: '',
    tradeType: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function updateField(field: keyof QuoteFormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear the inline error for this field as the user types
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit() {
    const validationErrors = validateQuoteForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const newQuote = await api.createQuote({
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone,
        customerAddress: form.customerAddress,
        jobDescription: form.jobDescription,
        tradeType: form.tradeType,
        scope: '',
        exclusions: '',
        warranty: '',
        pricing: '',
      });

      await api.generateAiContent(newQuote._id);

      navigation.navigate('ViewQuote', { id: newQuote._id });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <ArrowLeft color={colors.light.textPrimary} size={24} onPress={() => navigation.goBack()} />
        <Text style={styles.title}>New Quote</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {submitError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{submitError}</Text>
          </View>
        ) : null}

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Customer Details</Text>

          <Input
            placeholder="Full name"
            style={styles.input}
            value={form.customerName}
            onChangeText={(v) => updateField('customerName', v)}
          />
          {errors.customerName ? (
            <Text style={styles.fieldError}>{errors.customerName}</Text>
          ) : null}

          <Input
            placeholder="Email"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.customerEmail}
            onChangeText={(v) => updateField('customerEmail', v)}
          />
          {errors.customerEmail ? (
            <Text style={styles.fieldError}>{errors.customerEmail}</Text>
          ) : null}

          <Input
            placeholder="Phone"
            style={styles.input}
            keyboardType="phone-pad"
            value={form.customerPhone}
            onChangeText={(v) => updateField('customerPhone', v)}
          />
          {errors.customerPhone ? (
            <Text style={styles.fieldError}>{errors.customerPhone}</Text>
          ) : null}

          <Input
            placeholder="Address"
            style={styles.input}
            value={form.customerAddress}
            onChangeText={(v) => updateField('customerAddress', v)}
          />
          {errors.customerAddress ? (
            <Text style={styles.fieldError}>{errors.customerAddress}</Text>
          ) : null}
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Job Details</Text>

          <Input
            placeholder="Describe the job"
            style={styles.input}
            multiline
            numberOfLines={4}
            value={form.jobDescription}
            onChangeText={(v) => updateField('jobDescription', v)}
          />
          {errors.jobDescription ? (
            <Text style={styles.fieldError}>{errors.jobDescription}</Text>
          ) : null}

          <Text style={styles.label}>Trade Type</Text>
          <View style={styles.tradeGrid}>
            {TRADE_TYPES.map((trade) => {
              const isActive = form.tradeType === trade;
              return (
                <TouchableOpacity
                  key={trade}
                  style={[styles.tradeChip, isActive && styles.tradeChipActive]}
                  onPress={() => updateField('tradeType', trade)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tradeChipText, isActive && styles.tradeChipTextActive]}>
                    {trade}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {errors.tradeType ? (
            <Text style={styles.fieldError}>{errors.tradeType}</Text>
          ) : null}
        </Card>

        <Button title="Generate Quote" onPress={handleSubmit} loading={submitting} />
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
  errorBanner: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 14,
  },
  errorBannerText: {
    color: colors.light.danger,
    fontSize: 14,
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
    marginBottom: 0,
  },
  fieldError: {
    fontSize: 12,
    color: colors.light.danger,
    marginTop: -8,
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
  tradeChipActive: {
    backgroundColor: colors.light.primary,
    borderColor: colors.light.primary,
  },
  tradeChipText: {
    fontSize: 14,
    color: colors.light.textPrimary,
  },
  tradeChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
