import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Alert, Dimensions, Platform } from 'react-native';
import { Text, Card, Surface, Button, useTheme, Appbar, FAB, Portal, Dialog, Paragraph } from 'react-native-paper';
import MapView, { Marker, UrlTile, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useCustomTheme } from '../contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  timestamp: number;
}

const DashboardScreen: React.FC = () => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [locationSubscription, setLocationSubscription] = useState<Location.LocationSubscription | null>(null);
  const mapRef = useRef<MapView>(null);
  const { user, token, socket, logout } = useAuth();
  const theme = useTheme();
  const { themeType, toggleTheme } = useCustomTheme();

  useEffect(() => {
    requestLocationPermission();
    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (socket && isTracking && location) {
      // Enviar ubicación al servidor cada vez que cambia
      socket.emit('conductor:ubicacion', {
        idConductor: user?.idUsuario,
        ubicacion: {
          latitud: location.latitude,
          longitud: location.longitude,
          precision: location.accuracy,
          timestamp: location.timestamp,
        },
      });
    }
  }, [location, isTracking, socket, user]);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permiso de ubicación requerido',
          'Esta aplicación necesita acceso a tu ubicación para funcionar correctamente.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Obtener ubicación inicial
      await getCurrentLocation();
    } catch (error) {
      console.error('Error requesting location permission:', error);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const locationData = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newLocation: LocationData = {
        latitude: locationData.coords.latitude,
        longitude: locationData.coords.longitude,
        accuracy: locationData.coords.accuracy,
        timestamp: locationData.timestamp,
      };

      setLocation(newLocation);

      // Centrar mapa en la ubicación
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: newLocation.latitude,
          longitude: newLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    } catch (error) {
      console.error('Error getting current location:', error);
      Alert.alert('Error', 'No se pudo obtener la ubicación actual');
    }
  };

  const startTracking = async () => {
    try {
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Actualizar cada 5 segundos
          distanceInterval: 10, // O cada 10 metros
        },
        (locationData) => {
          const newLocation: LocationData = {
            latitude: locationData.coords.latitude,
            longitude: locationData.coords.longitude,
            accuracy: locationData.coords.accuracy,
            timestamp: locationData.timestamp,
          };

          setLocation(newLocation);
        }
      );

      setLocationSubscription(subscription);
      setIsTracking(true);
      Alert.alert('Éxito', 'Seguimiento de ubicación activado');
    } catch (error) {
      console.error('Error starting location tracking:', error);
      Alert.alert('Error', 'No se pudo iniciar el seguimiento de ubicación');
    }
  };

  const stopTracking = () => {
    if (locationSubscription) {
      locationSubscription.remove();
      setLocationSubscription(null);
    }
    setIsTracking(false);
    Alert.alert('Seguimiento detenido', 'El envío de ubicación ha sido detenido');
  };

  const handleLogout = () => {
    setShowDialog(true);
  };

  const confirmLogout = () => {
    setShowDialog(false);
    if (isTracking) {
      stopTracking();
    }
    logout();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.primary }}>
        <Appbar.Content
          title={`Bienvenido, ${user?.nomUsuario}`}
          subtitle="Conductor - TransSync"
        />
        <Appbar.Action icon={themeType === 'dark' ? 'weather-sunny' : 'weather-night'} onPress={toggleTheme} />
        <Appbar.Action icon="logout" onPress={handleLogout} />
      </Appbar.Header>

      <View style={styles.content}>
        <Card style={styles.statusCard}>
          <Card.Content>
            <View style={styles.statusRow}>
              <Text style={[styles.statusLabel, { color: theme.colors.onSurface }]}>Estado:</Text>
              <Text style={[styles.statusValue, {
                color: isTracking ? theme.colors.primary : theme.colors.error
              }]}>
                {isTracking ? 'Transmitiendo ubicación' : 'Sin transmitir'}
              </Text>
            </View>

            {location && (
              <View style={styles.locationInfo}>
                <Text style={[styles.locationText, { color: theme.colors.onSurfaceVariant }]}>
                  Lat: {location.latitude.toFixed(6)}
                </Text>
                <Text style={[styles.locationText, { color: theme.colors.onSurfaceVariant }]}>
                  Lng: {location.longitude.toFixed(6)}
                </Text>
                {location.accuracy && (
                  <Text style={[styles.locationText, { color: theme.colors.onSurfaceVariant }]}>
                    Precisión: {location.accuracy.toFixed(1)}m
                  </Text>
                )}
              </View>
            )}
          </Card.Content>
        </Card>

        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            showsUserLocation={true}
            showsMyLocationButton={true}
            initialRegion={{
              latitude: location?.latitude || 4.6097, // Bogotá por defecto
              longitude: location?.longitude || -74.0817,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
          >
            <UrlTile
              urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              maximumZ={19}
              flipY={false}
            />
            {location && (
              <Marker
                coordinate={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                }}
                title="Tu ubicación actual"
                description={`Precisión: ${location.accuracy?.toFixed(1) || 'N/A'} metros`}
              />
            )}
          </MapView>
        </View>

        <View style={styles.buttonContainer}>
          {!isTracking ? (
            <Button
              mode="contained"
              onPress={startTracking}
              style={styles.actionButton}
              contentStyle={styles.buttonContent}
              icon="play"
            >
              Iniciar Transmisión
            </Button>
          ) : (
            <Button
              mode="contained"
              onPress={stopTracking}
              style={[styles.actionButton, { backgroundColor: theme.colors.error }]}
              contentStyle={styles.buttonContent}
              icon="stop"
            >
              Detener Transmisión
            </Button>
          )}

          <Button
            mode="outlined"
            onPress={getCurrentLocation}
            style={styles.secondaryButton}
            icon="crosshairs-gps"
          >
            Actualizar Ubicación
          </Button>
        </View>
      </View>

      <Portal>
        <Dialog visible={showDialog} onDismiss={() => setShowDialog(false)}>
          <Dialog.Title>Cerrar Sesión</Dialog.Title>
          <Dialog.Content>
            <Paragraph>
              ¿Está seguro que desea cerrar sesión? Si está transmitiendo ubicación, se detendrá automáticamente.
            </Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDialog(false)}>Cancelar</Button>
            <Button onPress={confirmLogout}>Cerrar Sesión</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statusCard: {
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginRight: 8,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  locationInfo: {
    marginTop: 8,
  },
  locationText: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
  mapContainer: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  buttonContainer: {
    gap: 12,
  },
  actionButton: {
    borderRadius: 8,
  },
  secondaryButton: {
    borderRadius: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
});

export default DashboardScreen;