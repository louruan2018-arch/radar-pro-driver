import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar
} from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Text style={styles.title}>
        RADAR PRO DRIVER
      </Text>

      <Text style={styles.subtitle}>
        Seu trabalho, suas oportunidades.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Bem-vindo, motorista!
        </Text>
        <Text style={styles.description}>
          Encontre oportunidades e acompanhe
          sua rotina profissional.
        </Text>
      </View>

      <Text style={styles.footer}>
        Porto Seguro - Bahia
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#071426',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25
  },
  title: {
    color: '#00D9FF',
    fontSize: 27,
    fontWeight: 'bold'
  },
  subtitle: {
    color: '#FFFFFF',
    marginTop: 12,
    fontSize: 15
  },
  card: {
    backgroundColor: '#122B45',
    padding: 25,
    borderRadius: 15,
    marginTop: 40,
    width: '100%'
  },
  cardTitle: {
    color: '#00D9FF',
    fontSize: 20,
    fontWeight: 'bold'
  },
  description: {
    color: '#FFFFFF',
    marginTop: 12,
    fontSize: 15
  },
  footer: {
    color: '#FFFFFF',
    marginTop: 45
  }
});
