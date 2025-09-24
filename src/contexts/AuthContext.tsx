import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { io, Socket } from 'socket.io-client';

interface User {
  idUsuario: number;
  email: string;
  nomUsuario: string;
  apeUsuario: string;
  idRol: number;
  idEmpresa: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  socket: Socket | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkStoredAuth();
  }, []);

  const checkStoredAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');

      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);

        // Conectar WebSocket
        connectSocket(storedToken);
      }
    } catch (error) {
      console.error('Error checking stored auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const connectSocket = (authToken: string, customBaseUrl?: string) => {
    // Usar URL personalizada si se proporciona, sino usar la lógica por defecto
    const WS_BASE_URL = customBaseUrl || (__DEV__
      ? 'http://10.0.2.2:5000' // Para emulador Android
      : 'http://localhost:5000'); // Para desarrollo web

    const newSocket = io(WS_BASE_URL, {
      auth: { token: authToken },
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket');
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from WebSocket');
    });

    setSocket(newSocket);
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    // Lista de IPs posibles para Expo (orden de prioridad)
    const possibleUrls = [
      'http://192.168.1.5:3000',   // IP real de la máquina (PUERTO 3000 - PRIORIDAD MÁXIMA)
      'http://10.0.2.2:3000',     // Emulador Android (puerto 3000)
      'http://192.168.1.100:3000', // IP local común (puerto 3000)
      'http://192.168.0.100:3000', // Otra IP local común (puerto 3000)
      'http://192.168.1.1:3000',   // Gateway común (puerto 3000)
      'http://localhost:3000',     // localhost puerto 3000
    ];

    console.log('🔍 IPs configuradas para login:', possibleUrls);

    for (const baseUrl of possibleUrls) {
      try {
        console.log(`Intentando conectar a: ${baseUrl}`);

        // Crear AbortController para timeout manual (5 segundos)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId); // Limpiar timeout si la petición fue exitosa

        if (response.ok) {
          const data = await response.json();
          if (data.token) {
            // Guardar la URL que funcionó para futuras conexiones
            await AsyncStorage.setItem('api_base_url', baseUrl);
            await AsyncStorage.setItem('ws_base_url', baseUrl);

            setToken(data.token);
            setUser(data.user);

            await AsyncStorage.setItem('token', data.token);
            await AsyncStorage.setItem('user', JSON.stringify(data.user));

            // Conectar WebSocket con la URL que funcionó
            connectSocket(data.token, baseUrl);

            return true;
          }
        }
      } catch (error: any) {
        console.log(`Error con ${baseUrl}:`, error.message);
        continue; // Intentar siguiente URL
      }
    }

    throw new Error('No se pudo conectar al servidor. Verifica que el backend esté ejecutándose.');
  };

  const logout = async () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }

    setUser(null);
    setToken(null);

    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  };

  const value: AuthContextType = {
    user,
    token,
    socket,
    login,
    logout,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};