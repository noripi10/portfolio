import { ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { ContactForm } from '@/components/contactForm';

export default function ContactPage() {
  const { app } = useLocalSearchParams<{ app?: string }>();

  return (
    <ScrollView style={styles.container}>
      <ContactForm initialApp={app} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 8,
  },
});
