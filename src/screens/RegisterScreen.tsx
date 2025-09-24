import React, { useState } from 'react';
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Text, Card, Surface, useTheme, RadioButton, HelperText } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';

const RegisterScreen: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    nomUsuario: '',
    apeUsuario: '',
    numDocUsuario: '',
    telUsuario: '',
    password: '',
    confirmPassword: '',
    rol: 'CONDUCTOR', // Default to CONDUCTOR
    // Campos adicionales para conductor
    tipLicConductor: 'B1',
    fecVenLicConductor: '',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const theme = useTheme();
  const navigation = useNavigation();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Validaciones básicas
    if (!formData.email) newErrors.email = 'Email es requerido';
    if (!formData.nomUsuario) newErrors.nomUsuario = 'Nombre es requerido';
    if (!formData.apeUsuario) newErrors.apeUsuario = 'Apellido es requerido';
    if (!formData.numDocUsuario) newErrors.numDocUsuario = 'Número de documento es requerido';
    if (!formData.telUsuario) newErrors.telUsuario = 'Teléfono es requerido';
    if (!formData.password) newErrors.password = 'Contraseña es requerida';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    // Validaciones específicas para conductor
    if (formData.rol === 'CONDUCTOR') {
      if (!formData.fecVenLicConductor) newErrors.fecVenLicConductor = 'Fecha de vencimiento de licencia es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const registerData = {
        email: formData.email,
        nomUsuario: formData.nomUsuario,
        apeUsuario: formData.apeUsuario,
        numDocUsuario: formData.numDocUsuario,
        telUsuario: formData.telUsuario,
        password: formData.password,
        rol: formData.rol,
        // Campos adicionales para conductor
        ...(formData.rol === 'CONDUCTOR' && {
          tipLicConductor: formData.tipLicConductor,
          fecVenLicConductor: formData.fecVenLicConductor,
        }),
      };

      // Lista de IPs posibles para Expo (orden de prioridad)
      const possibleUrls = [
        'http://192.168.1.5:3000',   // IP real de la máquina (PUERTO 3000 - PRIORIDAD MÁXIMA)
        'http://10.0.2.2:3000',     // Emulador Android (puerto 3000)
        'http://192.168.1.100:3000', // IP local común (puerto 3000)
        'http://192.168.0.100:3000', // Otra IP local común (puerto 3000)
        'http://192.168.1.1:3000',   // Gateway común (puerto 3000)
        'http://localhost:3000',     // localhost puerto 3000
      ];

      let response;
      let baseUrl;

      for (const url of possibleUrls) {
        try {
          console.log(`Intentando registro en: ${url}`);

          // Crear AbortController para timeout manual (5 segundos)
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);

          response = await fetch(`${url}/api/auth/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(registerData),
            signal: controller.signal,
          });

          clearTimeout(timeoutId); // Limpiar timeout si la petición fue exitosa

          if (response.ok) {
            baseUrl = url;
            break;
          }
        } catch (error: any) {
          console.log(`Error con ${url}:`, error.message);
          continue;
        }
      }

      if (!response || !response.ok) {
        throw new Error('No se pudo conectar al servidor de registro');
      }

      const data = await response.json();

      if (response.ok) {
        Alert.alert(
          'Registro exitoso',
          'Tu cuenta ha sido creada exitosamente. Ahora puedes iniciar sesión.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Error', data.message || 'Error al registrar usuario');
      }
    } catch (error) {
      Alert.alert('Error', 'Error de conexión. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Surface style={[styles.surface, { backgroundColor: theme.colors.surface }]} elevation={4}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.colors.primary }]}>Crear Cuenta</Text>
            <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
              Regístrate en TransSync
            </Text>
          </View>

          <Card style={styles.card}>
            <Card.Content>
              {/* Selector de rol */}
              <View style={styles.roleSelector}>
                <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Tipo de cuenta:</Text>
                <RadioButton.Group
                  onValueChange={value => updateFormData('rol', value)}
                  value={formData.rol}
                >
                  <View style={styles.radioOption}>
                    <RadioButton value="SUPERADMIN" />
                    <Text style={[styles.radioLabel, { color: theme.colors.onSurface }]}>Super Administrador</Text>
                  </View>
                  <View style={styles.radioOption}>
                    <RadioButton value="CONDUCTOR" />
                    <Text style={[styles.radioLabel, { color: theme.colors.onSurface }]}>Conductor</Text>
                  </View>
                </RadioButton.Group>
              </View>

              {/* Campos básicos */}
              <TextInput
                label="Email"
                value={formData.email}
                onChangeText={value => updateFormData('email', value)}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
                error={!!errors.email}
                theme={{ colors: { primary: theme.colors.primary } }}
              />
              <HelperText type="error" visible={!!errors.email}>
                {errors.email}
              </HelperText>

              <TextInput
                label="Nombre"
                value={formData.nomUsuario}
                onChangeText={value => updateFormData('nomUsuario', value)}
                mode="outlined"
                style={styles.input}
                error={!!errors.nomUsuario}
                theme={{ colors: { primary: theme.colors.primary } }}
              />
              <HelperText type="error" visible={!!errors.nomUsuario}>
                {errors.nomUsuario}
              </HelperText>

              <TextInput
                label="Apellido"
                value={formData.apeUsuario}
                onChangeText={value => updateFormData('apeUsuario', value)}
                mode="outlined"
                style={styles.input}
                error={!!errors.apeUsuario}
                theme={{ colors: { primary: theme.colors.primary } }}
              />
              <HelperText type="error" visible={!!errors.apeUsuario}>
                {errors.apeUsuario}
              </HelperText>

              <TextInput
                label="Número de documento"
                value={formData.numDocUsuario}
                onChangeText={value => updateFormData('numDocUsuario', value)}
                mode="outlined"
                keyboardType="numeric"
                style={styles.input}
                error={!!errors.numDocUsuario}
                theme={{ colors: { primary: theme.colors.primary } }}
              />
              <HelperText type="error" visible={!!errors.numDocUsuario}>
                {errors.numDocUsuario}
              </HelperText>

              <TextInput
                label="Teléfono"
                value={formData.telUsuario}
                onChangeText={value => updateFormData('telUsuario', value)}
                mode="outlined"
                keyboardType="phone-pad"
                style={styles.input}
                error={!!errors.telUsuario}
                theme={{ colors: { primary: theme.colors.primary } }}
              />
              <HelperText type="error" visible={!!errors.telUsuario}>
                {errors.telUsuario}
              </HelperText>

              {/* Campos específicos para conductor */}
              {formData.rol === 'CONDUCTOR' && (
                <>
                  <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Información de Conductor:</Text>

                  <TextInput
                    label="Tipo de licencia"
                    value={formData.tipLicConductor}
                    onChangeText={value => updateFormData('tipLicConductor', value)}
                    mode="outlined"
                    style={styles.input}
                    theme={{ colors: { primary: theme.colors.primary } }}
                  />

                  <TextInput
                    label="Fecha de vencimiento de licencia (YYYY-MM-DD)"
                    value={formData.fecVenLicConductor}
                    onChangeText={value => updateFormData('fecVenLicConductor', value)}
                    mode="outlined"
                    placeholder="2026-12-31"
                    style={styles.input}
                    error={!!errors.fecVenLicConductor}
                    theme={{ colors: { primary: theme.colors.primary } }}
                  />
                  <HelperText type="error" visible={!!errors.fecVenLicConductor}>
                    {errors.fecVenLicConductor}
                  </HelperText>
                </>
              )}

              <TextInput
                label="Contraseña"
                value={formData.password}
                onChangeText={value => updateFormData('password', value)}
                mode="outlined"
                secureTextEntry
                style={styles.input}
                error={!!errors.password}
                theme={{ colors: { primary: theme.colors.primary } }}
              />
              <HelperText type="error" visible={!!errors.password}>
                {errors.password}
              </HelperText>

              <TextInput
                label="Confirmar contraseña"
                value={formData.confirmPassword}
                onChangeText={value => updateFormData('confirmPassword', value)}
                mode="outlined"
                secureTextEntry
                style={styles.input}
                error={!!errors.confirmPassword}
                theme={{ colors: { primary: theme.colors.primary } }}
              />
              <HelperText type="error" visible={!!errors.confirmPassword}>
                {errors.confirmPassword}
              </HelperText>

              <Button
                mode="contained"
                onPress={handleRegister}
                loading={loading}
                disabled={loading}
                style={styles.registerButton}
                contentStyle={styles.registerButtonContent}
              >
                {loading ? 'Registrando...' : 'Crear Cuenta'}
              </Button>

              <Button
                mode="text"
                onPress={() => navigation.goBack()}
                style={styles.backButton}
              >
                ¿Ya tienes cuenta? Inicia sesión
              </Button>
            </Card.Content>
          </Card>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  surface: {
    borderRadius: 12,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.8,
  },
  card: {
    marginBottom: 20,
  },
  roleSelector: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioLabel: {
    fontSize: 16,
    marginLeft: 8,
  },
  input: {
    marginBottom: 4,
  },
  registerButton: {
    marginTop: 16,
    borderRadius: 8,
  },
  registerButtonContent: {
    paddingVertical: 8,
  },
  backButton: {
    marginTop: 12,
  },
});

export default RegisterScreen;