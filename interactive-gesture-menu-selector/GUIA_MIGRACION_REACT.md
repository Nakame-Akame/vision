# 🚀 GUÍA COMPLETA: Migración de Fase 1 a Fase 2 (React Native)

## Tabla de Contenidos
1. [Introducción](#introducción)
2. [Stack Tecnológico Fase 2](#stack-tecnológico-fase-2)
3. [Comparativa Fase 1 vs Fase 2](#comparativa-fase-1-vs-fase-2)
4. [Paso a Paso: Creación del Proyecto](#paso-a-paso-creación-del-proyecto)
5. [Implementación de Componentes](#implementación-de-componentes)
6. [Migración de Lógica](#migración-de-lógica)
7. [Testing en Dispositivos Reales](#testing-en-dispositivos-reales)
8. [Publicación en Stores](#publicación-en-stores)
9. [Troubleshooting Común](#troubleshooting-común)

---

## 📱 Introducción

### ¿Por Qué Migrar a React Native?

| Aspecto | Ventaja |
|--------|---------|
| **Código Compartido** | Una sola base de código para iOS y Android |
| **Performance** | Acceso a APIs nativas, mejor rendimiento |
| **Instalación** | Usuarios pueden instalar como app nativa |
| **GPU Acceleration** | TensorFlow Lite usa GPU nativa |
| **Push Notifications** | Integración con servicios push |
| **Offline Support** | Funciona completamente offline |

---

## 🛠️ Stack Tecnológico Fase 2

### Frontend Framework
```
React Native (v0.72+)
├─ JavaScript/TypeScript
├─ Hooks (useState, useEffect, useCallback)
├─ Context API para state management
└─ Expo CLI para desarrollo
```

### Cámara
```
Expo Camera v13+
├─ Acceso a cámara frontal
├─ Control de permisos
├─ Predicción de frame en tiempo real
└─ Soporte para iOS y Android
```

### Visión por Computadora
```
TensorFlow Lite (tfjs-react-native)
├─ Modelos compilados (.tflite)
├─ GPU acceleration (Metal en iOS, OpenGL en Android)
├─ ~50x más rápido que TensorFlow.js
└─ Modelos portados desde PoseNet
```

### Storage y Estado
```
AsyncStorage (caché local)
├─ Guardar preferencias
├─ Guardar resultados
└─ Persistencia entre sesiones
```

### Testing
```
Jest + React Native Testing Library
├─ Unit tests
├─ Component tests
└─ Integration tests
```

---

## 📊 Comparativa Fase 1 vs Fase 2

### Arquitectura

```
FASE 1 (Web)                          FASE 2 (React Native)
═════════════════════════════════════════════════════════════

HTML5 + CSS3                          React Native Views
     ↓                                      ↓
JavaScript                            TypeScript/JSX
     ↓                                      ↓
TensorFlow.js                          TensorFlow Lite
     ↓                                      ↓
getUserMedia API                       expo-camera
     ↓                                      ↓
Canvas 2D                              Reanimated + Canvas
     ↓                                      ↓
Navegador Web                          iOS/Android App
(30-50 FPS)                            (60-120 FPS)
```

### Performance Comparison

| Métrica | Fase 1 (Web) | Fase 2 (React Native) |
|---------|------------|----------------------|
| **Startup Time** | 3-5s (descargar modelo) | 1-2s (modelo pre-compilado) |
| **Inference Time** | 30-50ms (CPU) | 5-10ms (GPU Lite) |
| **FPS** | 20-25 FPS | 60+ FPS |
| **Memory** | 200-300MB | 100-150MB |
| **Model Size** | 10-15MB | 3-5MB (.tflite) |
| **Battery Drain** | Alto | Optimizado |

### Sintaxis Comparativa

```javascript
// FASE 1: Web API
const video = document.getElementById('video');
const poses = await posenet.estimateSinglePose(video);

// FASE 2: React Native
import { CameraView } from 'expo-camera';
const cameraRef = useRef(null);
const poses = await detectPose(cameraFrameData);
```

---

## 📝 Paso a Paso: Creación del Proyecto

### Paso 1: Instalar Expo CLI

```bash
# Instalación global
npm install -g expo-cli

# Verificar instalación
expo --version
# Debería mostrar: v5.x.x (o similar)
```

### Paso 2: Crear Proyecto Expo

```bash
# Crear proyecto
expo init GestureMenuRN
cd GestureMenuRN

# Elegir template: "blank"
# Seleccionar: JavaScript
```

### Paso 3: Instalar Dependencias Esenciales

```bash
# Dependencias principales
npm install \
  expo-camera \
  @tensorflow/tfjs-react-native \
  @react-native-community/async-storage

# Dependencias de UI
npm install \
  react-native-reanimated \
  react-native-gesture-handler

# Dependencias de desarrollo
npm install --save-dev \
  @types/react-native \
  typescript \
  jest
```

### Paso 4: Estructura de Carpetas

```
GestureMenuRN/
│
├── App.js                          # Punto de entrada
├── app.json                        # Configuración Expo
│
├── src/
│   ├── components/
│   │   ├── CameraComponent.js      # Cámara
│   │   ├── PoseCanvas.js           # Canvas de pose
│   │   ├── ProductCard.js          # Tarjeta de producto
│   │   ├── StatusBadge.js          # Badge de estado
│   │   └── DebugPanel.js           # Panel de depuración
│   │
│   ├── hooks/
│   │   ├── usePoseDetection.js     # Hook de pose
│   │   ├── useCameraPermission.js  # Permisos de cámara
│   │   └── useGestureLogic.js      # Lógica de gestos
│   │
│   ├── services/
│   │   ├── tensorflowService.js    # Inicializar TF Lite
│   │   ├── cameraService.js        # Manejo de cámara
│   │   └── storageService.js       # AsyncStorage
│   │
│   ├── utils/
│   │   ├── constants.js            # Constantes
│   │   ├── gestureDetection.js     # Lógica de gestos
│   │   └── helpers.js              # Funciones auxiliares
│   │
│   ├── styles/
│   │   ├── colors.js               # Paleta de colores
│   │   ├── theme.js                # Tema global
│   │   └── spacing.js              # Espaciado
│   │
│   └── screens/
│       ├── HomeScreen.js           # Pantalla principal
│       └── ResultsScreen.js        # Pantalla de resultados
│
├── models/
│   └── posenet.tflite              # Modelo compilado
│
└── package.json
```

### Paso 5: Configurar app.json

```json
{
  "expo": {
    "name": "Gesture Menu Selector",
    "slug": "gesture-menu-selector",
    "version": "1.0.0",
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTabletOnly": false,
      "infoPlist": {
        "NSCameraUsageDescription": "Esta app necesita acceso a tu cámara para detectar gestos",
        "NSLocationWhenInUseUsageDescription": "Opcional: para experiencias personalizadas"
      }
    },
    "android": {
      "permissions": [
        "CAMERA",
        "INTERNET"
      ]
    }
  }
}
```

---

## 🧩 Implementación de Componentes

### 1. Componente Principal (App.js)

```javascript
import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import * as tf from '@tensorflow/tfjs-react-native';
import HomeScreen from './src/screens/HomeScreen';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  const [tfReady, setTfReady] = useState(false);

  useEffect(() => {
    const initTensorFlow = async () => {
      try {
        // Cargar backend WebGL
        await tf.ready();
        setTfReady(true);
        console.log('✅ TensorFlow Lite listo');
      } catch (error) {
        console.error('❌ Error inicializando TF:', error);
      }
    };

    initTensorFlow();
  }, []);

  if (!tfReady) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        {/* Loading splash aquí */}
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      <HomeScreen />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
```

### 2. Hook: usePoseDetection

```javascript
// src/hooks/usePoseDetection.js
import { useEffect, useState, useRef } from 'react';
import * as tf from '@tensorflow/tfjs-react-native';
import tflite from 'react-native-tflite';

export const usePoseDetection = (cameraRef) => {
  const [poses, setPoses] = useState(null);
  const [loading, setLoading] = useState(true);
  const modelLoaded = useRef(false);
  const detectionInterval = useRef(null);

  useEffect(() => {
    const loadModel = async () => {
      try {
        // Cargar modelo PoseNet convertido a TFLite
        // El modelo debe estar en: assets/models/posenet.tflite
        await tflite.loadModel({
          model: 'posenet', // Referencia al modelo
          labels: ['keypoints'], // Labels si es clasificación
        });

        modelLoaded.current = true;
        setLoading(false);
        console.log('✅ Modelo PoseNet cargado');
      } catch (error) {
        console.error('❌ Error cargando modelo:', error);
        setLoading(false);
      }
    };

    loadModel();

    return () => {
      // Limpiar al desmontar
      if (detectionInterval.current) {
        clearInterval(detectionInterval.current);
      }
    };
  }, []);

  const startDetection = () => {
    if (!modelLoaded.current || !cameraRef.current) return;

    detectionInterval.current = setInterval(async () => {
      try {
        // Capturar frame actual de la cámara
        const frameData = await cameraRef.current.takePictureAsync({
          base64: true,
          quality: 0.7,
        });

        // Ejecutar inferencia
        const results = await tflite.runModelOnImage({
          path: frameData.uri,
          imageMean: 127.5,
          imageStd: 127.5,
          numResults: 2,
          threshold: 0.1,
        });

        // Procesar resultados
        setPoses(results);
      } catch (error) {
        console.warn('Inferencia error:', error);
      }
    }, 500); // Cada 500ms
  };

  const stopDetection = () => {
    if (detectionInterval.current) {
      clearInterval(detectionInterval.current);
    }
  };

  return {
    poses,
    loading,
    startDetection,
    stopDetection,
  };
};
```

### 3. Hook: useGestureLogic

```javascript
// src/hooks/useGestureLogic.js
import { useEffect, useState } from 'react';
import { CONFIDENCE_THRESHOLD } from '../utils/constants';

export const useGestureLogic = (poses) => {
  const [selection, setSelection] = useState(null);
  const [confidence, setConfidence] = useState(0);

  useEffect(() => {
    if (!poses || !poses.keypoints) {
      setSelection(null);
      return;
    }

    // Extraer puntos críticos
    const nose = poses.keypoints.find(kp => kp.name === 'nose');
    const leftWrist = poses.keypoints.find(kp => kp.name === 'leftWrist');
    const rightWrist = poses.keypoints.find(kp => kp.name === 'rightWrist');

    // Validar confianza
    const noseValid = nose && nose.score > CONFIDENCE_THRESHOLD;
    const leftValid = leftWrist && leftWrist.score > CONFIDENCE_THRESHOLD;
    const rightValid = rightWrist && rightWrist.score > CONFIDENCE_THRESHOLD;

    if (!noseValid) {
      setSelection(null);
      return;
    }

    // ⭐ MISMA LÓGICA QUE FASE 1
    let newSelection = null;

    if (leftValid && leftWrist.position.y < nose.position.y) {
      newSelection = 'laptop';
    } else if (rightValid && rightWrist.position.y < nose.position.y) {
      newSelection = 'phone';
    }

    // Calcular confianza promedio
    const avgConfidence =
      (nose.score + (leftWrist?.score || 0) + (rightWrist?.score || 0)) / 3;

    setSelection(newSelection);
    setConfidence(avgConfidence);
  }, [poses]);

  return { selection, confidence };
};
```

### 4. Componente: CameraComponent

```javascript
// src/components/CameraComponent.js
import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { CameraView } from 'expo-camera';
import * as Permissions from 'expo-permissions';

export default function CameraComponent({ onFrameCapture }) {
  const cameraRef = useRef(null);
  const [hasPermission, setHasPermission] = useState(null);

  useEffect(() => {
    const requestPermissions = async () => {
      const { status } = await Permissions.askAsync(Permissions.CAMERA);
      setHasPermission(status === 'granted');
      
      if (status !== 'granted') {
        console.warn('⚠️ Permiso de cámara denegado');
      }
    };

    requestPermissions();
  }, []);

  const handleFrameReceived = ({ nativeEvent }) => {
    if (onFrameCapture) {
      onFrameCapture(nativeEvent);
    }
  };

  if (hasPermission === null) {
    return <View style={styles.container} />;
  }

  if (hasPermission === false) {
    return <View style={styles.container} />;
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="front"
        onFrameReceived={handleFrameReceived}
        // Mirror: false (PoseNet maneja la corrección)
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
});
```

### 5. Componente: ProductCard

```javascript
// src/components/ProductCard.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  interpolateColor,
  useSharedValue,
} from 'react-native-reanimated';

export default function ProductCard({
  title,
  emoji,
  price,
  isSelected,
  product,
}) {
  const selectedValue = useSharedValue(0);

  React.useEffect(() => {
    selectedValue.value = withSpring(isSelected ? 1 : 0);
  }, [isSelected]);

  const animatedStyle = useAnimatedStyle(() => {
    const scale = 1 + selectedValue.value * 0.05;
    const backgroundColor = interpolateColor(
      selectedValue.value,
      [0, 1],
      ['#ffffff', product === 'laptop' ? '#667eea' : '#ff6b6b']
    );

    return {
      transform: [{ scale }],
      backgroundColor,
    };
  });

  return (
    <Animated.View style={[styles.card, animatedStyle]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.title, isSelected && styles.titleActive]}>
        {title}
      </Text>
      <Text style={styles.price}>${price}</Text>
      <Text style={styles.instruction}>
        {isSelected
          ? `✅ ${title} seleccionado`
          : product === 'laptop'
          ? 'Levanta tu mano izquierda'
          : 'Levanta tu mano derecha'}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 15,
    borderRadius: 20,
    padding: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  emoji: {
    fontSize: 60,
    marginBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 10,
  },
  titleActive: {
    color: '#fff',
  },
  price: {
    fontSize: 20,
    color: '#667eea',
    fontWeight: '600',
    marginBottom: 15,
  },
  instruction: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
```

---

## 🔄 Migración de Lógica

### Lógica Central (Idéntica)

```javascript
// src/utils/gestureDetection.js
export const CONFIDENCE_THRESHOLD = 0.5;

/**
 * Detecta selección de producto basada en coordenadas Y
 * IDÉNTICA A FASE 1
 */
export function processGestureSelection(keypoints) {
  const nose = findKeypoint(keypoints, 'nose');
  const leftWrist = findKeypoint(keypoints, 'leftWrist');
  const rightWrist = findKeypoint(keypoints, 'rightWrist');

  const noseDetected = nose && nose.score > CONFIDENCE_THRESHOLD;
  const leftWristDetected = leftWrist && leftWrist.score > CONFIDENCE_THRESHOLD;
  const rightWristDetected = rightWrist && rightWrist.score > CONFIDENCE_THRESHOLD;

  if (!noseDetected) {
    return { selection: null, confidence: 0 };
  }

  // ⭐ LÓGICA EXACTA DEL CÓDIGO WEB
  if (leftWristDetected && leftWrist.position.y < nose.position.y) {
    return {
      selection: 'laptop',
      confidence: (nose.score + leftWrist.score) / 2,
    };
  }

  if (rightWristDetected && rightWrist.position.y < nose.position.y) {
    return {
      selection: 'phone',
      confidence: (nose.score + rightWrist.score) / 2,
    };
  }

  return { selection: null, confidence: 0 };
}

function findKeypoint(keypoints, name) {
  return keypoints.find(kp => kp.name === name) || null;
}
```

### Pantalla Principal (HomeScreen)

```javascript
// src/screens/HomeScreen.js
import React, { useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import CameraComponent from '../components/CameraComponent';
import ProductCard from '../components/ProductCard';
import StatusBadge from '../components/StatusBadge';
import { usePoseDetection } from '../hooks/usePoseDetection';
import { useGestureLogic } from '../hooks/useGestureLogic';

export default function HomeScreen() {
  const cameraRef = useRef(null);
  const [poses, setPoses] = useState(null);
  const { selection, confidence } = useGestureLogic(poses);

  const handleFrameCapture = (frameData) => {
    // Procesar frame y detectar pose
    // (Implementación específica según cómo TFLite devuelve datos)
  };

  return (
    <View style={styles.container}>
      <StatusBadge selection={selection} confidence={confidence} />
      
      <View style={styles.cameraContainer}>
        <CameraComponent ref={cameraRef} onFrameCapture={handleFrameCapture} />
      </View>

      <View style={styles.productsContainer}>
        <ProductCard
          title="Comprar Laptop"
          emoji="💻"
          price={999}
          isSelected={selection === 'laptop'}
          product="laptop"
        />
        <ProductCard
          title="Comprar Celular"
          emoji="📱"
          price={599}
          isSelected={selection === 'phone'}
          product="phone"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  cameraContainer: {
    flex: 0.6,
    backgroundColor: '#000',
  },
  productsContainer: {
    flex: 0.4,
    flexDirection: 'row',
    backgroundColor: '#fff',
  },
});
```

---

## 🧪 Testing en Dispositivos Reales

### iOS

#### Requisitos
- Mac con Xcode instalado
- iPhone o iPad con iOS 13+
- Cuenta Apple Developer

#### Pasos

```bash
# 1. Instalar EAS CLI
npm install -g eas-cli

# 2. Configurar proyecto
eas build --platform ios --local

# 3. Ejecutar en simulador
npm run ios

# 4. O compilar para dispositivo real
eas build --platform ios --wait
```

### Android

#### Requisitos
- Android Studio
- Android SDK 21+
- Dispositivo Android o emulador

#### Pasos

```bash
# 1. Compilar APK para desarrollo
eas build --platform android --local

# 2. Ejecutar en emulador
npm run android

# 3. O instalar en dispositivo real via ADB
adb install -r app-release.apk
```

### Pruebas en Dispositivo Real

```javascript
// src/utils/debugHelpers.js
import { AsyncStorage } from 'react-native';

export const logGestureEvent = async (event) => {
  const log = {
    timestamp: new Date().toISOString(),
    ...event,
  };

  const existing = await AsyncStorage.getItem('gestureLogs');
  const logs = existing ? JSON.parse(existing) : [];
  
  logs.push(log);
  await AsyncStorage.setItem('gestureLogs', JSON.stringify(logs.slice(-100)));
};

export const exportLogs = async () => {
  const logs = await AsyncStorage.getItem('gestureLogs');
  return logs ? JSON.parse(logs) : [];
};
```

---

## 📦 Publicación en Stores

### Publicación en App Store (iOS)

```bash
# 1. Crear cuenta Apple Developer ($99/año)
# 2. Generar certificados y provisioning profiles
# 3. Configurar app.json para iOS

# 4. Compilar y publicar
eas build --platform ios --auto-submit
```

### Publicación en Google Play (Android)

```bash
# 1. Crear cuenta Google Play ($25 pago único)
# 2. Generar keystore
keytool -genkey -v -keystore app.keystore -alias app_key -keyalg RSA -keysize 2048 -validity 10000

# 3. Configurar app.json para Android
# 4. Compilar APK de lanzamiento
eas build --platform android --auto-submit
```

### Configuración Final (app.json)

```json
{
  "expo": {
    "plugins": [
      ["expo-build-properties", {
        "ios": {
          "useFrameworks": "static",
          "flipper": false
        }
      }]
    ],
    "ios": {
      "bundleIdentifier": "com.yourcompany.gesturemenu",
      "buildNumber": "1.0.0"
    },
    "android": {
      "package": "com.yourcompany.gesturemenu",
      "versionCode": 1
    }
  }
}
```

---

## 🐛 Troubleshooting Común

### Problema: "TensorFlow Lite no cargado"

```javascript
// Solución: Verificar caché de modelos
import { AsyncStorage } from 'react-native';

const clearModelCache = async () => {
  try {
    await AsyncStorage.removeItem('posenet_model');
    console.log('Cache limpiado');
  } catch (error) {
    console.error('Error limpiando cache:', error);
  }
};
```

### Problema: "Cámara devuelve frames negros"

```javascript
// Solución: Esperar permisos correctamente
useEffect(() => {
  const setupCamera = async () => {
    const { status } = await Permissions.askAsync(Permissions.CAMERA);
    if (status !== 'granted') {
      alert('Permiso de cámara requerido');
      return;
    }
    // Ahora seguro usar cámara
  };
  
  setupCamera();
}, []);
```

### Problema: "Performance baja en Android"

```javascript
// Solución: Reducir frecuencia de detección
const FRAME_SKIP = 2; // Procesar cada 2 frames

let frameCount = 0;
const handleFrame = (frameData) => {
  frameCount++;
  if (frameCount % FRAME_SKIP === 0) {
    detectPose(frameData);
    frameCount = 0;
  }
};
```

---

## ✅ Checklist de Migración

- [ ] Proyecto Expo creado
- [ ] Dependencias instaladas
- [ ] Modelo PoseNet convertido a TFLite
- [ ] Hook usePoseDetection implementado
- [ ] Hook useGestureLogic implementado
- [ ] Componentes UI convertidos
- [ ] Lógica de selección verificada
- [ ] Testing en iOS completado
- [ ] Testing en Android completado
- [ ] Performance benchmarks ejecutados
- [ ] Publicación en App Store iniciada
- [ ] Publicación en Google Play iniciada

---

**Última actualización:** 2026-06-10  
**Versión:** 1.0 Migración
