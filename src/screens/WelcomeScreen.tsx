import React, { useEffect } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { Text, useTheme, Surface } from 'react-native-paper';

const { width, height } = Dimensions.get('window');

interface WelcomeScreenProps {
  onAnimationComplete: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onAnimationComplete }) => {
  const theme = useTheme();
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.3);
  const slideAnim = new Animated.Value(height);

  useEffect(() => {
    // Animación de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 10,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Animación de salida después de 3 segundos
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -height,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onAnimationComplete();
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [onAnimationComplete]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.primary }]}>
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim },
              { translateY: slideAnim },
            ],
          },
        ]}
      >
        <Surface style={[styles.logoContainer, { backgroundColor: theme.colors.surface }]} elevation={4}>
          <View style={styles.logo}>
            <Text style={[styles.logoText, { color: theme.colors.primary }]}>🚛</Text>
          </View>
          <Text style={[styles.title, { color: theme.colors.onSurface }]}>TransSync</Text>
          <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
            Gestión Inteligente de Transporte
          </Text>
        </Surface>

        <View style={styles.features}>
          <Text style={[styles.featureText, { color: theme.colors.onPrimary }]}>
            ✓ Seguimiento GPS en tiempo real
          </Text>
          <Text style={[styles.featureText, { color: theme.colors.onPrimary }]}>
            ✓ Gestión completa de flota
          </Text>
          <Text style={[styles.featureText, { color: theme.colors.onPrimary }]}>
            ✓ Reportes automáticos
          </Text>
          <Text style={[styles.featureText, { color: theme.colors.onPrimary }]}>
            ✓ Comunicación bidireccional
          </Text>
        </View>

        <View style={styles.loadingContainer}>
          <View style={[styles.loadingBar, { backgroundColor: theme.colors.onPrimary }]} />
          <Text style={[styles.loadingText, { color: theme.colors.onPrimary }]}>
            Cargando...
          </Text>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    width: width * 0.9,
    maxWidth: 400,
  },
  logoContainer: {
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 40,
    width: '100%',
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoText: {
    fontSize: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.8,
  },
  features: {
    marginBottom: 40,
    alignItems: 'center',
  },
  featureText: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingBar: {
    width: 100,
    height: 4,
    borderRadius: 2,
    marginBottom: 16,
    opacity: 0.7,
  },
  loadingText: {
    fontSize: 14,
    opacity: 0.8,
  },
});

export default WelcomeScreen;