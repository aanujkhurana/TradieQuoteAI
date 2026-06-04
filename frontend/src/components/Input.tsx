import { TextInput, StyleSheet, TextInputProps } from 'react-native';

export function Input(props: TextInputProps) {
  return <TextInput style={styles.input} placeholderTextColor="#6B7280" {...props} />;
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
});
