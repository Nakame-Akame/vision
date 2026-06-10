# 🏗️ ARQUITECTURA TÉCNICA - Selector de Menú Interactivo

## Tabla de Contenidos
1. [Stack Tecnológico](#stack-tecnológico)
2. [Componentes del Sistema](#componentes-del-sistema)
3. [Flujo de Datos](#flujo-de-datos)
4. [Detallado Técnico de PoseNet](#detallado-técnico-de-posenet)
5. [Optimizaciones de Rendimiento](#optimizaciones-de-rendimiento)
6. [Escalabilidad](#escalabilidad)

---

## 🔧 Stack Tecnológico

### Frontend
```
┌─────────────────────────────────────┐
│        HTML5 + CSS3                 │
│  - Estructura semántica             │
│  - Animaciones CSS3                 │
│  - Gradientes y efectos             │
│  - Media queries responsive         │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│      JavaScript (ES6+)              │
│  - Async/await                      │
│  - Arrow functions                  │
│  - Destructuring                    │
│  - Template literals                │
└─────────────────────────────────────┘
```

### Backend (Visión por Computadora)
```
┌─────────────────────────────────────┐
│     TensorFlow.js v4.18.0           │
│  - Runtime JS para modelos ML       │
│  - WebGL backend (GPU)              │
│  - WASM backend (CPU)               │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│      PoseNet 2.2.0                  │
│  - 17 keypoints del cuerpo          │
│  - MobileNet backbone               │
│  - Optimizado para tiempo real      │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│    getUserMedia API                 │
│  - Acceso a cámara web              │
│  - MediaStream                      │
│  - Permisos de usuario              │
└─────────────────────────────────────┘
```

---

## 📦 Componentes del Sistema

### 1. Capa de Captura (Camera Layer)

```javascript
┌──────────────────────────────────────┐
│   navigator.mediaDevices             │
│   .getUserMedia()                    │
└──────────────┬───────────────────────┘
               │
               ▼
      ┌────────────────┐
      │ MediaStream    │
      │ (audio + video)│
      └────────┬───────┘
               │
               ▼
    ┌──────────────────────┐
    │ <video> Element      │
    │ (HTML5)              │
    │ width: 1280px        │
    │ height: 720px        │
    └──────────┬───────────┘
               │
        Feed en tiempo real
```

**Especificaciones:**
- Resolución: 1280x720 (balance rendimiento/precisión)
- FPS: 30 (configuración de navegador)
- Formato: YUV420 (comprimido en hardware)
- Latencia: ~16-33ms (1/30 segundos)

### 2. Capa de Inferencia (ML Layer)

```javascript
┌─────────────────────────────────────────┐
│    Canvas Temporal (off-screen)         │
│    - Dibuja frame de video              │
│    - Se convierte a tensor              │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│    tf.browser.fromPixels()              │
│    - Convierte canvas → Tensor          │
│    - Shape: [height, width, 3]          │
│    - Dtype: uint8                       │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│    PoseNet.estimateSinglePose()         │
│    - Entrada: Tensor[720, 1280, 3]     │
│    - Convoluciones                      │
│    - Feature extraction                 │
│    - Salida: 17 keypoints               │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│    Keypoints Array                      │
│    {                                    │
│      part: 'nose'|'leftWrist'|...       │
│      position: {x: 640, y: 360}         │
│      score: 0.95                        │
│    }                                    │
└─────────────────────────────────────────┘
```

**Arquitectura Interna de PoseNet:**

```
┌──────────────────────────────────┐
│  Input: [H, W, 3] RGB Image      │
└──────────────┬───────────────────┘
               │
         ┌─────▼──────┐
         │ MobileNet  │
         │ Backbone   │
         │ 28 conv    │
         │ layers     │
         └─────┬──────┘
               │
      ┌────────▼────────┐
      │ Heatmaps        │
      │ (17 canales)    │
      │ [90, 160, 17]   │
      └────────┬────────┘
               │
      ┌────────▼─────────┐
      │ OffsetVectors    │
      │ (34 canales)     │
      │ [90, 160, 34]    │
      └────────┬─────────┘
               │
      ┌────────▼──────────────┐
      │ Decodificación        │
      │ (Part Affinity       │
      │  Scores)             │
      └────────┬──────────────┘
               │
      ┌────────▼────────────────┐
      │ 17 Keypoints            │
      │ + Score + Position      │
      └────────────────────────┘
```

### 3. Capa de Lógica (Processing Layer)

```javascript
ENTRADA: 17 Keypoints
         ↓
    ┌────────────────────┐
    │ Extracción de     │
    │ Puntos Críticos:  │
    │ - nose            │
    │ - leftWrist       │
    │ - rightWrist      │
    └────────┬───────────┘
             │
         ┌───▼───────────────────┐
         │ Validación de         │
         │ Confianza (score)     │
         │ > CONFIDENCE_THRESHOLD│
         └───┬───────────────────┘
             │
    ┌────────▼─────────────┐
    │ COMPARACIÓN Y:       │
    │ leftWrist.y < nose.y?│
    │ rightWrist.y < nose.y?
    └────────┬─────────────┘
             │
    ┌────────▼──────────────────────┐
    │ DECISIÓN:                      │
    │ - Laptop: LEFT WRIST UP        │
    │ - Celular: RIGHT WRIST UP      │
    │ - Nada: AMBAS ABAJO            │
    └────────┬──────────────────────┘
             │
         ┌───▼────────────┐
         │ Acción:        │
         │ updateUI()     │
         └────────────────┘
```

### 4. Capa de Presentación (UI Layer)

```css
┌─────────────────────────────────────┐
│  DOM Elements                       │
│  - #video (camera feed)             │
│  - #canvas (pose drawing)           │
│  - #laptopCard (product 1)          │
│  - #phoneCard (product 2)           │
│  - #statusBadge (status message)    │
└─────────────┬───────────────────────┘
              │
         ┌────▼─────────┐
         │ CSS Classes  │
         │ - .selected  │
         │ - .hover     │
         │ - .active    │
         └────┬─────────┘
              │
         ┌────▼────────────────────┐
         │ Animaciones CSS3        │
         │ - @keyframes            │
         │ - transitions (0.3s)    │
         │ - transforms            │
         └────┬────────────────────┘
              │
    ┌─────────▼──────────────────┐
    │ Canvas Drawing 2D          │
    │ - Puntos (circles)         │
    │ - Lineas (skeleton)        │
    │ - Colores según confianza  │
    └────────────────────────────┘
```

---

## 🔄 Flujo de Datos

### Ciclo Completo (1 Frame)

```
┌─────────────────────────────────────────────────────────┐
│ PASO 1: CAPTURA                                         │
│ └─ 30ms: Video frame disponible en <video>             │
└────────┬────────────────────────────────────────────────┘
         │
┌────────▼────────────────────────────────────────────────┐
│ PASO 2: REQUESTANIMATIONFRAME                           │
│ └─ Navegador espera al refresh (60Hz = 16.67ms)        │
└────────┬────────────────────────────────────────────────┘
         │
┌────────▼────────────────────────────────────────────────┐
│ PASO 3: INFERENCIA                                      │
│ └─ PoseNet.estimateSinglePose(video)                   │
│    └─ Tiempo típico: 30-50ms (CPU), 5-15ms (GPU)      │
└────────┬────────────────────────────────────────────────┘
         │
┌────────▼────────────────────────────────────────────────┐
│ PASO 4: EXTRACCIÓN                                      │
│ └─ findKeypoint(keypoints, 'nose')                      │
│ └─ Tiempo: <1ms                                         │
└────────┬────────────────────────────────────────────────┘
         │
┌────────▼────────────────────────────────────────────────┐
│ PASO 5: COMPARACIÓN                                     │
│ └─ if (leftWrist.y < nose.y) ...                        │
│ └─ Tiempo: <0.1ms                                       │
└────────┬────────────────────────────────────────────────┘
         │
┌────────▼────────────────────────────────────────────────┐
│ PASO 6: RENDERIZADO                                     │
│ └─ drawPose() - dibujar en canvas                       │
│ └─ selectProduct() - actualizar DOM                     │
│ └─ Tiempo: 2-5ms (depende de GPU)                       │
└────────┬────────────────────────────────────────────────┘
         │
┌────────▼────────────────────────────────────────────────┐
│ PASO 7: SIGUIENTE FRAME                                 │
│ └─ requestAnimationFrame(detectPose)                    │
│ └─ Total por ciclo: 40-70ms → 14-25 FPS                │
└─────────────────────────────────────────────────────────┘

LATENCIA TOTAL: ~50-80ms (perceptible pero aceptable)
```

### Timeline Típico

```
Time (ms)    Evento
─────────────────────────────────────────────────────
    0        Nuevo frame de video
    0-5      requestAnimationFrame disparado
    5        Comienza inferencia
   30-50     Inferencia completa (CPU)
   50-55     Extracción de puntos críticos
   55        Decisión de selección
   55-60     Actualización de UI/Canvas
   60        Siguiete requestAnimationFrame
────────────────────────────────────────────────────
Ciclo completo: 60-66ms ≈ 15-16 FPS (CPU)
```

---

## 🧠 Detallado Técnico de PoseNet

### Arquitectura de Red

```
MobileNet Architecture (PoseNet Backbone)
──────────────────────────────────────────

Entrada: 257x257x3 (RGB Image)
│
├─ Conv2D (3x3) + ReLU
│  └─ DepthwiseConv2D (más eficiente)
│     └─ BatchNormalization
│        └─ ReLU
│
├─ Bloque de residuos x 5
│  └─ Conv2D (1x1)
│     └─ DepthwiseConv2D (3x3, stride 2)
│        └─ Conv2D (1x1)
│           └─ Skipconnection
│
├─ GlobalAveragePooling2D
│
├─ Dense Layer (1000)  <- ImageNet classification
│
└─ PoseNet Head
   ├─ Heatmaps: 17 canales (uno por keypoint)
   └─ Offset vectors: 2x17 = 34 canales

Parámetros:
──────────
- multiplier: 0.5  → ~1.2M parámetros
- multiplier: 0.75 → ~2.7M parámetros
- multiplier: 1.0  → ~4.3M parámetros
- multiplier: 1.5  → ~9.7M parámetros
```

### Los 17 Keypoints

```
0:  nose               (nariz)
1:  leftEye            (ojo izquierdo)
2:  rightEye           (ojo derecho)
3:  leftEar            (oreja izquierda)
4:  rightEar           (oreja derecha)
5:  leftShoulder       (hombro izquierdo)
6:  rightShoulder      (hombro derecho)
7:  leftElbow          (codo izquierdo)
8:  rightElbow         (codo derecho)
9:  leftWrist          (muñeca izquierda)    ← CRÍTICA
10: rightWrist         (muñeca derecha)      ← CRÍTICA
11: leftHip            (cadera izquierda)
12: rightHip           (cadera derecha)
13: leftKnee           (rodilla izquierda)
14: rightKnee          (rodilla derecha)
15: leftAnkle          (tobillo izquierdo)
16: rightAnkle         (tobillo derecho)
```

### Score de Confianza

```javascript
// Score = sigmoid(logit) → valor entre 0 y 1
score: 0.87  // 87% de confianza

// Interpretación:
score > 0.9    → Muy alta confianza ✅✅✅
score > 0.7    → Alta confianza ✅✅
score > 0.5    → Confianza media ✅
score < 0.5    → Baja confianza ❌

// Se usa threshold:
const CONFIDENCE_THRESHOLD = 0.5;
if (keypoint.score > CONFIDENCE_THRESHOLD) {
    // Usar punto detectado
}
```

### Cálculo de Heatmap

```
Heatmap: mapa de activación bidimensional que indica
         dónde se cree que está cada keypoint

Ejemplo para "nariz":
┌──────────────────────────────────────┐
│ Valores más altos = más probable     │
│                                      │
│        ....................          │
│        ...999999999999...            │
│        ..999999999999999.            │
│        .9999999999999999.            │
│        .999●9999999999990.  ● = nariz│
│        .9999999999999999.            │
│        ...999999999999...            │
│        ....................          │
└──────────────────────────────────────┘

Decodificación (ArgMax):
└─ Encuentra pixel con valor máximo
└─ Esa es la posición predicha del keypoint
└─ Se refina con offset vectors
```

---

## ⚡ Optimizaciones de Rendimiento

### 1. Modelo Quantizado

```
Float32 (Original)
┌─────────────────────┐
│ valor: -0.1234567  │
│ bytes: 4 bytes      │ × 4.3M parámetros = 17.2 MB
│ 32 bits             │
└─────────────────────┘

INT8 Quantized
┌──────────────┐
│ valor: -31   │
│ bytes: 1 byte│ × 4.3M parámetros = 4.3 MB (75% smaller)
│ 8 bits       │
└──────────────┘

Tradeoff:
┌─────────────┬────────────────┬──────────────┐
│ Tipo        │ Tamaño         │ Precisión    │
├─────────────┼────────────────┼──────────────┤
│ float32     │ 17.2 MB        │ 100%         │
│ int16       │ 8.6 MB         │ 99%          │
│ int8        │ 4.3 MB         │ 97%          │
│ int4/binary │ 2.15 MB        │ 90%          │
└─────────────┴────────────────┴──────────────┘
```

### 2. Frame Skipping

```javascript
// Procesar cada 5 frames
updateCounter = 0;
UPDATE_INTERVAL = 5;

FRAME 1  └─ Capturado, NO procesado
FRAME 2  └─ Capturado, NO procesado
FRAME 3  └─ Capturado, NO procesado
FRAME 4  └─ Capturado, NO procesado
FRAME 5  └─ Capturado Y procesado ✅ (inferencia costosa)
FRAME 6  └─ Capturado, NO procesado
...
FRAME 10 └─ Capturado Y procesado ✅

Beneficio:
─────────
- Inferencias: 30 → 6 por segundo (80% menos)
- Latencia percibida: No cambia (UI se actualiza suave)
- FPS UI: Sigue siendo 30 (canvas se dibuja cada frame)
```

### 3. WebGL vs CPU

```
GPU (WebGL)               CPU (WASM)
────────────────────────────────────
30x speedup               1x (baseline)
High bandwidth            Limited bandwidth
Parallel processing       Sequential
~5-15ms per inference     ~30-50ms per inference
Requiere GPU              Funciona en cualquier CPU

Detección automática:
if (tf.backend() === 'webgl') {
    console.log('✅ GPU acceleration');
} else {
    console.log('⚠️ CPU mode (lento)');
}
```

### 4. Cacheo de Modelo

```javascript
// Primera ejecución: Descarga del servidor CDN
posenet = await posenet.load();
// (~10-30 MB descargado)

// El navegador cachea automáticamente en:
// 1. Cache de HTTP (30 días)
// 2. IndexedDB (más persistente)

// Posteriores ejecuciones: Carga instantánea desde caché
// Ahorra ~10 segundos por uso
```

---

## 📊 Escalabilidad

### Multi-Usuario (Streaming)

```
Escenario: Múltiples usuarios en tienda

USUARIO 1 → Cámara 1 → PoseNet 1 → Servidor
USUARIO 2 → Cámara 2 → PoseNet 2 → Servidor
USUARIO 3 → Cámara 3 → PoseNet 3 → Servidor

Arquitectura recomendada:
┌─────────────────────────────────────────┐
│ Cliente (Navegador/RN)                  │
│ - Detección local (GPU)                 │
│ - Envía solo resultado: "laptop"/"phone"│
│ - Carga: ~1KB por segundo               │
└─────────────┬───────────────────────────┘
              │ WebSocket (low-bandwidth)
              ▼
┌─────────────────────────────────────────┐
│ Servidor (Node.js / Python)             │
│ - Gestiona estado de usuarios           │
│ - Base de datos (preferencias)          │
│ - Analytics                             │
└─────────────────────────────────────────┘

Beneficio:
- Edge processing: Todo en dispositivo
- Bajo ancho de banda: Solo resultados
- Privacidad: Video nunca sale del dispositivo
- Escalable: 1000+ usuarios sin problemas
```

### Análisis de Escalabilidad

| Métrica | Dispositivo Móvil | Desktop | Servidor |
|---------|-----------------|---------|----------|
| Latencia | 50-100ms | 30-50ms | N/A |
| FPS | 15-20 | 25-30 | Batch |
| Memoria | 200-300MB | 400-500MB | 1-2GB |
| CPU | 40-60% | 20-30% | Distribuído |
| GPU | 70-90% (con aceleración) | 50-70% | TPU/GPU clusters |

---

## 🔐 Seguridad y Privacidad

### Privacy-First Design

```javascript
// El video NUNCA sale del dispositivo del usuario
┌────────────────────────┐
│ Usuario 1              │
│ ├─ Cámara local        │
│ ├─ Inferencia local    │
│ └─ Resultado: "laptop" │ ← SOLO esto se envía
└────────────────────────┘

Beneficios:
- ✅ GDPR compliant
- ✅ Sin almacenamiento de video
- ✅ Control total del usuario
- ✅ Funciona offline (después de caché inicial)
```

---

**Última actualización:** 2026-06-10  
**Versión:** 1.0 Técnico
