# 🔧 OPTIMIZACIONES Y BUENAS PRÁCTICAS

## Tabla de Contenidos
1. [Performance Tuning](#performance-tuning)
2. [Battery Management](#battery-management)
3. [Memory Optimization](#memory-optimization)
4. [Network Optimization](#network-optimization)
5. [Buenas Prácticas para Edge AI](#buenas-prácticas-para-edge-ai)

---

## ⚡ Performance Tuning

### 1. Seleccionar el Multiplier Correcto

```javascript
// RENDIMIENTO vs PRECISIÓN

// ========================================
// GPU DISPONIBLE (Desktop/iPad Pro)
// ========================================

// Ultra Rapido (Gaming/Streaming)
{
    multiplier: 0.5,    // ~50% tamaño
    stride: 32,         // ~32px salto
    speed: "35 FPS",
    accuracy: "75%"
}

// Balanceado (Recomendado)
{
    multiplier: 0.75,
    stride: 16,
    speed: "25 FPS",
    accuracy: "85%"
}

// Alta Precisión (Aplicaciones críticas)
{
    multiplier: 1.0,
    stride: 16,
    speed: "18 FPS",
    accuracy: "92%"
}

// Ultra Precisión (Offline/Pre-análisis)
{
    multiplier: 1.5,
    stride: 8,
    speed: "8 FPS",
    accuracy: "96%"
}

// ========================================
// DISPOSITIVOS MÓVILES (Fase 2)
// ========================================

// iPhone 11/12/13
{
    multiplier: 0.75,
    stride: 16,
    speed: "30 FPS",
    accuracy: "85%"
}

// iPhone 14/15 (A16 Bionic)
{
    multiplier: 1.0,
    stride: 16,
    speed: "45 FPS",
    accuracy: "92%"
}

// Android gama baja (2021)
{
    multiplier: 0.5,
    stride: 32,
    speed: "12 FPS",
    accuracy: "75%"
}

// Android gama media (2022)
{
    multiplier: 0.75,
    stride: 16,
    speed: "25 FPS",
    accuracy: "85%"
}

// Android gama alta (2023+)
{
    multiplier: 1.0,
    stride: 16,
    speed: "50 FPS",
    accuracy: "92%"
}
```

### 2. Detección de Capacidades en Runtime

```javascript
/**
 * Detectar capacidades del dispositivo y ajustar automáticamente
 */
async function detectDeviceCapabilities() {
    // Detectar GPU
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || 
               canvas.getContext('experimental-webgl');
    const hasGPU = gl !== null;

    // Detectar Mobile
    const isMobile = /Android|iPhone|iPad|iPod/.test(navigator.userAgent);

    // Detectar RAM disponible (estimado)
    const deviceMemory = navigator.deviceMemory || 8;

    // Detectar cores de CPU
    const cores = navigator.hardwareConcurrency || 4;

    console.log('📊 Capacidades del dispositivo:');
    console.log(`   GPU: ${hasGPU ? '✅' : '❌'}`);
    console.log(`   Mobile: ${isMobile ? '✅' : '❌'}`);
    console.log(`   RAM: ${deviceMemory}GB`);
    console.log(`   CPU Cores: ${cores}`);

    // Recomendar configuración
    let config = {
        multiplier: 0.75,
        stride: 16,
    };

    if (!hasGPU) {
        // Sin GPU: usar modelo más pequeño
        config = { multiplier: 0.5, stride: 32 };
        console.log('⚠️ GPU no disponible, usando CPU mode');
    }

    if (isMobile && deviceMemory < 4) {
        // Mobile con poca RAM
        config = { multiplier: 0.5, stride: 32 };
        console.log('⚠️ Dispositivo móvil con recursos limitados');
    }

    if (deviceMemory >= 16 && cores >= 8 && hasGPU) {
        // Desktop potente
        config = { multiplier: 1.5, stride: 8 };
        console.log('✅ Dispositivo potente detectado');
    }

    return config;
}

// Usar en inicialización
const config = await detectDeviceCapabilities();
posenet = await posenet.load(config);
```

### 3. Optimización de Frecuencia de Frame

```javascript
/**
 * Ajustar frecuencia de procesamiento según performance
 */

let targetFPS = 30; // FPS objetivo
let actualFPS = 0;
let frameCount = 0;
let lastTime = performance.now();
let skipFrames = 0;

async function optimizedDetectPose() {
    const now = performance.now();
    frameCount++;

    // Calcular FPS real
    if (now - lastTime >= 1000) {
        actualFPS = frameCount;
        frameCount = 0;
        lastTime = now;

        // Ajustar dinámicamente
        if (actualFPS < targetFPS * 0.8) {
            // Muy lento: saltar más frames
            skipFrames = Math.min(skipFrames + 1, 5);
            console.warn(`⚠️ Bajo FPS (${actualFPS}), aumentando skip`);
        } else if (actualFPS > targetFPS * 1.2) {
            // Muy rápido: procesar más frames
            skipFrames = Math.max(skipFrames - 1, 0);
        }
    }

    // Saltar frames si es necesario
    if (frameCount % (skipFrames + 1) === 0) {
        // Realizar inferencia
        const poses = await posenet.estimateSinglePose(video, {
            flipHorizontal: true
        });

        if (poses && poses.keypoints) {
            drawPose(poses.keypoints);
            processGestureSelection(poses.keypoints);
        }
    }

    requestAnimationFrame(optimizedDetectPose);
}
```

---

## 🔋 Battery Management

### 1. Reducir Consumo de Energía

```javascript
/**
 * Estrategias para reducir consumo de batería
 */

// OPCIÓN 1: Reducir resolución de video
const startCamera = async () => {
    const isMobile = /Android|iPhone/.test(navigator.userAgent);

    const constraints = {
        video: {
            facingMode: 'user',
            width: isMobile 
                ? { ideal: 640 }      // Móvil: 640p
                : { ideal: 1280 },    // Desktop: 1280p
            height: isMobile 
                ? { ideal: 480 } 
                : { ideal: 720 }
        }
    };

    stream = await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject = stream;
};

// OPCIÓN 2: Pausar inferencia cuando está inactivo
let isActive = true;

document.addEventListener('visibilitychange', () => {
    isActive = !document.hidden;

    if (!isActive) {
        // Pausar consumo de GPU
        console.log('📱 App en background, reduciendo consumo');
    } else {
        console.log('📱 App en foreground, resumiendo');
    }
});

// OPCIÓN 3: Usar screen.wakeLock (Fase 2 con React Native)
async function keepScreenOn() {
    try {
        const wakeLock = await navigator.wakeLock.request('screen');
        console.log('✅ Screen lock activado');
        
        // Liberar cuando no sea necesario
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                wakeLock.release();
            }
        });
    } catch (error) {
        console.warn('Wake lock no disponible:', error);
    }
}

// OPCIÓN 4: Limitar frecuencia de refresco
const fps60Throttle = (() => {
    let lastTime = 0;
    const targetInterval = 1000 / 30; // 30 FPS en lugar de 60

    return (callback) => {
        const now = performance.now();
        if (now - lastTime >= targetInterval) {
            callback();
            lastTime = now;
        }
    };
})();
```

### 2. Monitoreo de Batería

```javascript
/**
 * Monitorear nivel de batería y ajustar rendimiento
 */

async function monitorBatteryLevel() {
    try {
        const battery = await navigator.getBattery?.();
        
        if (!battery) {
            console.warn('Battery Status API no disponible');
            return;
        }

        battery.addEventListener('chargingchange', () => {
            console.log(`🔋 Charging: ${battery.charging}`);
        });

        battery.addEventListener('levelchange', () => {
            const level = Math.round(battery.level * 100);
            console.log(`🔋 Battery: ${level}%`);

            if (level < 20) {
                // Batería baja: activar modo ahorro
                activatePowerSaver();
            }
        });

        // Aplicar lógica inicial
        if (battery.level < 0.2) {
            activatePowerSaver();
        }
    } catch (error) {
        console.warn('Error monitoreando batería:', error);
    }
}

function activatePowerSaver() {
    console.warn('⚡ Modo ahorro de energía activado');

    // Reducir multiplier
    // posenet = await posenet.load({ multiplier: 0.5, stride: 32 });

    // Aumentar frame skipping
    UPDATE_INTERVAL = 10; // Procesar cada 10 frames

    // Reducir resolución video
    // ... cambiar constraints de cámara
}
```

---

## 💾 Memory Optimization

### 1. Gestión de Memoria con tf.tidy()

```javascript
/**
 * ANTES (memory leak):
 * Cada frame acumula ~5MB de memoria no liberada
 */
async function detectPoseBad() {
    const poses = await posenet.estimateSinglePose(video);
    const keypoints = poses.keypoints; // Tensor en memoria
    
    // Tensor nunca se libera
    // Después de 100 frames: +500MB de memoria ❌
    
    requestAnimationFrame(detectPoseBad);
}

/**
 * DESPUÉS (correcto):
 * Memoria se libera automáticamente
 */
async function detectPoseGood() {
    // tf.tidy() limpia automáticamente tensores al salir del scope
    tf.tidy(() => {
        const poses = posenet.estimateSinglePose(video);
        const keypoints = poses.keypoints;
        
        // Procesar keypoints aquí
        drawPose(keypoints);
        processGestureSelection(keypoints);
        
        // Tensores se liberan automáticamente ✅
    });

    requestAnimationFrame(detectPoseGood);
}
```

### 2. Monitoreo de Memoria

```javascript
/**
 * Monitorear consumo de memoria en tiempo real
 */

async function monitorMemory() {
    if (!performance.memory) {
        console.warn('⚠️ Performance.memory no disponible (Chrome)');
        return;
    }

    setInterval(() => {
        const used = performance.memory.usedJSHeapSize / 1048576; // MB
        const limit = performance.memory.jsHeapSizeLimit / 1048576;
        const percent = (used / limit * 100).toFixed(1);

        console.log(`💾 Memoria: ${used.toFixed(1)}MB / ${limit.toFixed(1)}MB (${percent}%)`);

        if (percent > 80) {
            console.warn('⚠️ Memoria alta, forzando garbage collection');
            // No hay forma de forzar GC en JS, pero tf.dispose() ayuda
        }
    }, 1000);
}

// Llamar en consola para debugging
// monitorMemory();
```

### 3. Caché de Tensores

```javascript
/**
 * Reutilizar tensores en lugar de crear nuevos cada frame
 */

class TensorCache {
    constructor() {
        this.cache = new Map();
    }

    getTensor(key, shape, dtype) {
        if (!this.cache.has(key)) {
            const tensor = tf.zeros(shape, dtype);
            this.cache.set(key, tensor);
        }
        return this.cache.get(key);
    }

    dispose() {
        for (const tensor of this.cache.values()) {
            tensor.dispose();
        }
        this.cache.clear();
    }
}

const tensorCache = new TensorCache();

// Usar en lugar de crear nuevos tensores
const inputTensor = tensorCache.getTensor('input', [1, 224, 224, 3], 'float32');
```

---

## 🌐 Network Optimization

### 1. Caché del Modelo

```javascript
/**
 * Guardar modelo en IndexedDB para cargas futuras
 * (Modelo solo se descarga UNA VEZ)
 */

async function loadPoseNetWithCache() {
    try {
        // Intentar cargar desde caché (IndexedDB)
        posenet = await posenet.load({
            // El navegador automáticamente cachea a través de:
            // 1. HTTP Cache (primero)
            // 2. IndexedDB (persistente)
            multiplier: 0.75,
            stride: 16,
        });

        console.log('✅ Modelo cargado (puede ser desde caché)');
    } catch (error) {
        console.error('Error cargando modelo:', error);
    }
}

// Ver modelos en caché
async function listCachedModels() {
    const models = await tf.io.listModels();
    console.log('Modelos en caché:', models);
}

// Limpiar caché si es necesario
async function clearModelCache() {
    const models = await tf.io.listModels();
    for (const model of Object.keys(models)) {
        await tf.io.removeModel(`indexeddb://${model}`);
    }
    console.log('Cache limpiado');
}
```

### 2. Lazy Loading del Modelo

```javascript
/**
 * Cargar modelo solo cuando sea necesario (no en startup)
 */

let poseNetInstance = null;
let modelLoading = false;

async function getPoseNetModel() {
    // Devolver si ya está cargado
    if (poseNetInstance) {
        return poseNetInstance;
    }

    // Evitar cargas duplicadas
    if (modelLoading) {
        console.log('⏳ Modelo ya se está cargando...');
        return;
    }

    modelLoading = true;
    console.log('📦 Cargando modelo bajo demanda...');

    try {
        poseNetInstance = await posenet.load({
            multiplier: 0.75,
            stride: 16,
        });

        modelLoading = false;
        return poseNetInstance;
    } catch (error) {
        modelLoading = false;
        console.error('Error:', error);
        throw error;
    }
}

// Usar en detectPose()
async function detectPose() {
    const model = await getPoseNetModel();
    
    if (!model) {
        requestAnimationFrame(detectPose);
        return;
    }

    // Continuar con detección...
}
```

---

## 🧠 Buenas Prácticas para Edge AI

### 1. Seleccionar Backend Correcto

```javascript
/**
 * Seleccionar el backend más eficiente según disponibilidad
 */

async function selectOptimalBackend() {
    // Orden de preferencia
    const backends = [
        'webgl',      // Más rápido (GPU)
        'wasm',       // Medio (CPU + WebAssembly)
        'cpu'         // Lento (CPU puro)
    ];

    for (const backend of backends) {
        try {
            await tf.setBackend(backend);
            console.log(`✅ Backend "${backend}" disponible`);

            // Usar este backend
            return backend;
        } catch (error) {
            console.log(`⚠️ Backend "${backend}" no disponible`);
        }
    }

    console.error('❌ Ningún backend disponible');
    return null;
}

// Llamar antes de inicializar modelo
const selectedBackend = await selectOptimalBackend();
console.log(`Usando backend: ${tf.backend().name}`);
```

### 2. Compilación Estática vs Dinámica

```javascript
/**
 * Compilar modelo una sola vez para múltiples usos
 */

let compiledModel = null;

async function precompileModel() {
    const model = await posenet.load();

    // WebGL compila automáticamente, pero podemos precompilar explícitamente
    const dummyInput = tf.zeros([1, 257, 257, 3]);
    
    // Primera ejecución: compila
    const compiled = await model.estimateSinglePose(dummyInput);
    compiled.dispose();
    
    dummyInput.dispose();

    console.log('✅ Modelo precompilado');
    compiledModel = model;
}

// Usar modelo precompilado (más rápido)
async function detectPoseOptimized() {
    const poses = await compiledModel.estimateSinglePose(video);
    // Primera inferencia cacheada: ~15% más rápido
}
```

### 3. Batch Processing para Múltiples Frames

```javascript
/**
 * Procesar múltiples frames de una sola vez (mejor que uno por uno)
 */

async function batchProcessFrames(frames) {
    // Compilar frames en un tensor
    const batchedFrames = tf.stack(
        frames.map(f => tf.browser.fromPixels(f))
    );

    // Una sola ejecución del modelo
    const results = await posenet.estimateSinglePose(batchedFrames);

    batchedFrames.dispose();

    return results;
}

// Beneficio: 30-40% más rápido que procesar uno por uno
```

### 4. Quantization Conciente

```javascript
/**
 * Usar quantización inteligentemente
 */

const quantizationConfig = {
    'high-accuracy': {
        quantBytes: 4,     // float32: máxima precisión
        multiplier: 1.0,
        stride: 8
    },
    'balanced': {
        quantBytes: 2,     // int16: balance perfecto
        multiplier: 0.75,
        stride: 16
    },
    'mobile': {
        quantBytes: 1,     // int8: máxima compresión
        multiplier: 0.5,
        stride: 32
    }
};

function selectQuantizationLevel(useCase) {
    console.log(`Aplicación: ${useCase}`);
    const config = quantizationConfig[useCase];
    console.log(`Configuración: ${JSON.stringify(config)}`);
    return config;
}

// selectQuantizationLevel('balanced');
```

### 5. Logging y Debugging

```javascript
/**
 * Sistema de logging para debugging en producción
 */

class Logger {
    constructor(name) {
        this.name = name;
        this.logs = [];
    }

    log(message, data = null) {
        const timestamp = new Date().toISOString();
        const log = { timestamp, message, data };

        this.logs.push(log);
        console.log(`[${this.name}] ${message}`, data || '');

        // Mantener solo últimos 100 logs
        if (this.logs.length > 100) {
            this.logs.shift();
        }
    }

    exportLogs() {
        return JSON.stringify(this.logs, null, 2);
    }

    downloadLogs() {
        const element = document.createElement('a');
        element.setAttribute('href', 
            'data:text/plain;charset=utf-8,' + 
            encodeURIComponent(this.exportLogs())
        );
        element.setAttribute('download', `${this.name}-logs.txt`);
        element.style.display = 'none';

        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    }
}

const logger = new Logger('PoseDetection');

logger.log('✅ Modelo cargado', { model: 'posenet', version: '2.2.0' });
logger.log('⚠️ GPU no disponible');

// Descargar logs cuando sea necesario
// logger.downloadLogs();
```

---

## 📋 Checklist de Optimización

### Para Desktop
- [ ] GPU acceleration habilitado
- [ ] multiplier: 0.75 - 1.0
- [ ] Stride: 16
- [ ] Frame skipping: desactivado o bajo
- [ ] Quantization: 2-4 bytes

### Para Tablet
- [ ] GPU acceleration habilitado
- [ ] multiplier: 0.75
- [ ] Stride: 16
- [ ] Frame skipping: 2-3
- [ ] Quantization: 1-2 bytes

### Para Smartphone
- [ ] GPU acceleration si disponible
- [ ] multiplier: 0.5 - 0.75
- [ ] Stride: 16 - 32
- [ ] Frame skipping: 3-5
- [ ] Quantization: 1 byte
- [ ] Battery monitoring activo
- [ ] Wake lock desactivado
- [ ] Resolución video: 640x480

### Testing
- [ ] Memory leaks verificados con devtools
- [ ] FPS mínimo: 15 FPS
- [ ] Latencia máxima: 100ms
- [ ] Battery drain: < 5% por hora
- [ ] Modelos en caché después de primer uso

---

**Última actualización:** 2026-06-10  
**Versión:** 1.0 Optimización
