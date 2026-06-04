import { useState, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';

import { Button } from './Button';
import { colors } from '../utils/colors';

interface EmailGenerationModalProps {
  visible: boolean;
  email: string;
  loading: boolean;
  error: string | null;
  onClose: () => void;
}

export function EmailGenerationModal({
  visible,
  email,
  loading,
  error,
  onClose,
}: EmailGenerationModalProps) {
  const [copied, setCopied] = useState(false);
  const [errorDismissed, setErrorDismissed] = useState(false);

  const handleCopy = useCallback(async () => {
    await Clipboard.setStringAsync(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [email]);

  const handleClose = useCallback(() => {
    setCopied(false);
    setErrorDismissed(false);
    onClose();
  }, [onClose]);

  const showError = error !== null && !errorDismissed;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Generated Email</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton} accessibilityLabel="Close modal">
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Loading state */}
          {loading && (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={colors.light.primary} />
              <Text style={styles.loadingText}>Generating email…</Text>
            </View>
          )}

          {/* Error message */}
          {showError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity
                onPress={() => setErrorDismissed(true)}
                accessibilityLabel="Dismiss error"
              >
                <Text style={styles.dismissText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Email content */}
          {!loading && email.length > 0 && (
            <>
              <ScrollView style={styles.emailScroll} contentContainerStyle={styles.emailContent}>
                <Text style={styles.emailText} selectable>{email}</Text>
              </ScrollView>

              <View style={styles.copyContainer}>
                <Button title="Copy to Clipboard" onPress={handleCopy} />
                {copied && (
                  <Text style={styles.copiedText}>Copied</Text>
                )}
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.light.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingBottom: 32,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.light.textPrimary,
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 18,
    color: colors.light.textSecondary,
  },
  centered: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: colors.light.textSecondary,
  },
  errorBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: colors.light.danger,
  },
  dismissText: {
    fontSize: 14,
    color: colors.light.danger,
    marginLeft: 8,
  },
  emailScroll: {
    maxHeight: 300,
  },
  emailContent: {
    paddingVertical: 8,
  },
  emailText: {
    fontSize: 14,
    color: colors.light.textPrimary,
    lineHeight: 22,
  },
  copyContainer: {
    marginTop: 16,
    gap: 8,
  },
  copiedText: {
    textAlign: 'center',
    fontSize: 14,
    color: colors.light.success,
    fontWeight: '500',
  },
});
