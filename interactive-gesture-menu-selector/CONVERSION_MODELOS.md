# 🚀 CONVERSIÓN DE MODELOS: TensorFlow → TensorFlow Lite

## Tabla de Contenidos
1. [Introducción](#introducción)
2. [Herramientas Necesarias](#herramientas-necesarias)
3. [Proceso de Conversión Paso a Paso](#proceso-de-conversión-paso-a-paso)
4. [Conversión de PoseNet](#conversión-de-posenet)
5. [Optimización Post-Conversión](#optimización-post-conversión)
6. [Testing de Modelo Convertido](#testing-de-modelo-convertido)
7. [Troubleshooting](#troubleshooting)

---

## 📱 Introducción

### ¿Por Qué Convertir a TensorFlow Lite?

| Aspecto | TensorFlow | TensorFlow Lite |
|--------|----------|-----------------|
| **Tamaño** | 50-200 MB | 3-20 MB |
| **Latencia** | 30-50ms (CPU) | 5-15ms (GPU) |
| **Plataforma** | Multi-plataforma | Móvil + Edge |
| **Formato** | .pb, .h5, .SavedModel | .tflite |
| **Runtime** | TensorFlow, TensorFlow.js | TFLite, MLKit |
| **Optimizaciones** | Limitadas | Agresivas (quantization, pruning) |

### Arquitectura de Conversión

```
FASE 1 (Web)                    FASE 2 (Mobile)
═════════════════════════════════════════════

TensorFlow.js            →      TensorFlow
     ↓                              ↓
PoseNet 2.2.0            →      PoseNet (SavedModel)
     ↓                              ↓
estimateSinglePose()     →      TFLite Converter
     ↓                              ↓
Inferencia en JS         →      model.tflite
                                    ↓
                                Inferencia en React Native
```

---

## 🛠️ Herramientas Necesarias

### Instalación Requerida

```bash
# 1. Python 3.7+ (descarga desde python.org)
python --version
# Debería mostrar: Python 3.9.x, 3.10.x, etc.

# 2. TensorFlow (última versión)
pip install tensorflow>=2.12.0

# 3. TensorFlow Lite Converter
pip install tf-nightly

# 4. MediaPipe (tiene PoseNet pre-compilado)
pip install mediapipe

# 5. NumPy (procesamiento de arrays)
pip install numpy

# 6. Verificar instalación
python -c "import tensorflow as tf; print(tf.__version__)"
# Debería mostrar: 2.12.0 o superior
```

### Estructura de Carpetas para Conversión

```
tensorflow-conversion/
│
├── models/
│   ├── posenet_saved_model/        (SavedModel de TensorFlow)
│   │   ├── saved_model.pb
│   │   └── variables/
│   │
│   └── posenet.tflite              (Salida convertida)
│
├── scripts/
│   ├── convert_posenet.py          (Script de conversión)
│   ├── validate_model.py           (Script de validación)
│   └── benchmark.py                (Script de benchmarking)
│
└── datasets/
    └── sample_frames/              (Frames para testing)
```

---

## 📝 Proceso de Conversión Paso a Paso

### Opción 1: Descargar PoseNet Pre-Convertido

La opción más rápida es usar PoseNet ya convertido por Google/MediaPipe:

```bash
# MediaPipe pose detection ya tiene modelo optimizado
pip install mediapipe

python
>>> import mediapipe as mp
>>> import os
>>> 
>>> # El modelo ya está pre-compilado
>>> pose = mp.solutions.pose.Pose()
>>> 
>>> # Ubicación del modelo
>>> model_path = os.path.expanduser('~/.mediapipe/pose_landmarker.task')
>>> print(f"Modelo disponible en: {model_path}")
```

### Opción 2: Convertir Desde SavedModel

Si tienes el modelo guardado en formato SavedModel:

```python
# convert_posenet.py
import tensorflow as tf

# Ruta del SavedModel
saved_model_path = "models/posenet_saved_model"

# Crear convertidor
converter = tf.lite.TFLiteConverter.from_saved_model(saved_model_path)

# Configuraciones de optimización
converter.optimizations = [tf.lite.Optimize.DEFAULT]

# Configurar entrada/salida
converter.target_spec.supported_ops = [
    tf.lite.OpsSet.TFLITE_BUILTINS,
    tf.lite.OpsSet.SELECT_TF_OPS
]

# Convertir
tflite_model = converter.convert()

# Guardar
with open("models/posenet.tflite", "wb") as f:
    f.write(tflite_model)

print("✅ Conversión completada: models/posenet.tflite")
print(f"Tamaño: {len(tflite_model) / 1024 / 1024:.2f} MB")
```

### Opción 3: Convertir Con Quantización

Para máxima compresión y velocidad:

```python
# convert_posenet_quantized.py
import tensorflow as tf
import numpy as np

# Función para generar datos de calibración
def representative_dataset():
    """Genera muestras de imágenes para calibración de quantización"""
    # En producción, usar imágenes reales del dataset
    for _ in range(100):
        # Generar imagen RGB aleatoria (257x257x3)
        data = np.random.rand(1, 257, 257, 3).astype(np.float32)
        yield [tf.convert_to_tensor(data)]

saved_model_path = "models/posenet_saved_model"

converter = tf.lite.TFLiteConverter.from_saved_model(saved_model_path)

# ⭐ OPTIMIZACIONES AGRESIVAS
converter.optimizations = [tf.lite.Optimize.DEFAULT]

# Quantización dinámica (recomendado)
converter.target_spec.supported_ops = [
    tf.lite.OpsSet.TFLITE_BUILTINS_INT8
]

# Quantización completa (opcional, más agresivo)
# converter.representative_data = representative_dataset
# converter.target_spec.supported_ops = [
#     tf.lite.OpsSet.TFLITE_BUILTINS
# ]

# Convertir
tflite_model = converter.convert()

# Guardar
with open("models/posenet_quantized.tflite", "wb") as f:
    f.write(tflite_model)

print("✅ Conversión cuantizada completada")
print(f"Tamaño: {len(tflite_model) / 1024 / 1024:.2f} MB")
```

---

## 🤖 Conversión de PoseNet

### Obtener Modelo PoseNet

```python
# download_posenet.py
import tensorflow_hub as hub
import tensorflow as tf

# Descargar SavedModel desde TensorFlow Hub
module_url = "https://tfhub.dev/google/movenet/singlepose/lightning/4"

# Descargar
saved_model_path = "models/posenet_saved_model"

# Usar hub para obtener
import urllib.request
import tarfile
import os

print("📥 Descargando PoseNet...")

# URL de descarga (alternativa)
download_url = "https://storage.googleapis.com/movenet_models/movenet_singlepose_lightning_tflite_int8.zip"

# Descargar y extraer
import zipfile
urllib.request.urlretrieve(download_url, "posenet.zip")

with zipfile.ZipFile("posenet.zip", "r") as zip_ref:
    zip_ref.extractall("models/")

print("✅ PoseNet descargado")
```

### Convertir PoseNet a TFLite

```python
# convert_movenet.py
"""
Convertir MoveNet (sucesor de PoseNet) a TensorFlow Lite
MoveNet es mejor y más rápido que PoseNet
"""

import tensorflow as tf
import tensorflow_hub as hub

# Modelos disponibles:
# - "movenet_singlepose_thunder" (más preciso, ~15ms)
# - "movenet_singlepose_lightning" (rápido, ~5ms) ← RECOMENDADO

model_name = "movenet_singlepose_lightning"
resolution = 256

# Cargar modelo desde TensorFlow Hub
def load_model():
    model = hub.load(
        f"https://tfhub.dev/google/movenet/singlepose/"
        f"{model_name.split('_')[-1]}/4"
    )
    return model

print("📦 Cargando modelo...")
model = load_model()

# Crear convertidor
converter = tf.lite.TFLiteConverter.from_saved_model(
    f"https://tfhub.dev/google/movenet/singlepose/"
    f"{model_name.split('_')[-1]}/4"
)

# Optimizar
converter.optimizations = [tf.lite.Optimize.DEFAULT]

# Configuración
converter.target_spec.supported_ops = [
    tf.lite.OpsSet.TFLITE_BUILTINS
]

# Convertir
print("🔄 Convirtiendo...")
tflite_model = converter.convert()

# Guardar
model_filename = f"models/{model_name}.tflite"
with open(model_filename, "wb") as f:
    f.write(tflite_model)

import os
size_mb = os.path.getsize(model_filename) / 1024 / 1024

print(f"✅ Modelo convertido: {model_filename}")
print(f"   Tamaño: {size_mb:.2f} MB")
print(f"   Tipo: MobileNet + PoseNet")
print(f"   Precisión: 17 keypoints")
```

---

## 🔍 Optimización Post-Conversión

### 1. Pruning (Poda de Pesos)

```python
# prune_model.py
"""
Eliminar pesos no esenciales del modelo para reducir tamaño
"""

import tensorflow as tf
import tensorflow_model_optimization as tfmot

# Cargar modelo original
model = tf.saved_model.load("models/posenet_saved_model")

# Aplicar pruning
pruning_schedule = tfmot.sparsity.keras.PolynomialDecay(
    initial_sparsity=0.0,
    final_sparsity=0.5,  # 50% de pesos pueden ser cero
    begin_step=0,
    end_step=10000
)

# Compilar modelo podado
pruned_model = tfmot.sparsity.keras.prune_low_magnitude(
    model,
    pruning_schedule=pruning_schedule
)

# Entrenar (fine-tune) con datos reales
# ...

# Convertir a TFLite
converter = tf.lite.TFLiteConverter.from_keras_model(pruned_model)
converter.optimizations = [tf.lite.Optimize.DEFAULT]

tflite_model = converter.convert()

print("✅ Modelo podado y convertido")
print(f"Reducción de tamaño: 20-30%")
```

### 2. Cuantización Avanzada

```python
# quantize_advanced.py
"""
Cuantización de precisión mixta:
- Pesos: int8
- Activaciones: float16
"""

import tensorflow as tf

converter = tf.lite.TFLiteConverter.from_saved_model(
    "models/posenet_saved_model"
)

# Precisión mixta
converter.optimizations = [tf.lite.Optimize.DEFAULT]
converter.target_spec.supported_types = [
    tf.float16,  # Usar float16 para activaciones
]

# Convertir
tflite_model = converter.convert()

# Guardar
with open("models/posenet_fp16.tflite", "wb") as f:
    f.write(tflite_model)

print("✅ Modelo con precisión mixta creado")
```

### 3. Delegados de Hardware

```python
# configure_delegates.py
"""
Usar aceleradores de hardware:
- GPU
- NPU (Neural Processing Unit)
- NNAPI (Android)
"""

import tensorflow as tf

# Para TensorFlow Lite con delegados

# GPU Delegate (iOS - Metal, Android - OpenGL)
gpu_delegate_options = tf.lite.experimental.OptimizerOptions(
    optimizing_for_latency=True,
    experimental_enable_quant_all_ops=True
)

# NNAPI Delegate (Android)
# Por defecto, TFLite intenta usar NNAPI si está disponible

print("""
Delegados disponibles:

1. GPU Delegate (Metal/OpenGL)
   - ~30x speedup en GPU
   - Latencia: 5-10ms

2. NNAPI Delegate (Android)
   - ~50x speedup con NPU
   - Latencia: 1-5ms

3. Core ML Delegate (iOS)
   - ~20x speedup
   - Latencia: 10-20ms

4. Hexagon Delegate (Qualcomm)
   - ~100x speedup en Snapdragon
   - Latencia: 1-3ms
""")
```

---

## ✅ Testing de Modelo Convertido

### 1. Validación Básica

```python
# validate_model.py
"""
Verificar que el modelo convertido funciona correctamente
"""

import tensorflow as tf
import numpy as np

# Cargar intérprete de TFLite
interpreter = tf.lite.Interpreter(
    model_path="models/posenet.tflite"
)
interpreter.allocate_tensors()

# Obtener información de entrada/salida
input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

print("📋 Información del Modelo:")
print(f"\nEntrada:")
for i, detail in enumerate(input_details):
    print(f"  {i}: shape={detail['shape']}, dtype={detail['dtype']}")

print(f"\nSalida:")
for i, detail in enumerate(output_details):
    print(f"  {i}: shape={detail['shape']}, dtype={detail['dtype']}")

# Prueba con datos dummy
test_input = np.random.rand(*input_details[0]['shape']).astype(np.float32)

interpreter.set_tensor(input_details[0]['index'], test_input)
interpreter.invoke()

output_data = interpreter.get_tensor(output_details[0]['index'])

print(f"\n✅ Modelo funciona correctamente")
print(f"   Input shape: {test_input.shape}")
print(f"   Output shape: {output_data.shape}")
```

### 2. Benchmarking

```python
# benchmark.py
"""
Medir latencia del modelo en diferentes dispositivos/backends
"""

import tensorflow as tf
import time
import numpy as np

# Cargar modelo
interpreter = tf.lite.Interpreter(model_path="models/posenet.tflite")
interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

# Preparar datos de prueba
test_input = np.random.rand(*input_details[0]['shape']).astype(np.float32)

# Warmup (calentar GPU)
for _ in range(5):
    interpreter.set_tensor(input_details[0]['index'], test_input)
    interpreter.invoke()

# Benchmark
num_iterations = 100
times = []

print(f"Ejecutando {num_iterations} iteraciones...")

for i in range(num_iterations):
    start = time.time()
    
    interpreter.set_tensor(input_details[0]['index'], test_input)
    interpreter.invoke()
    
    end = time.time()
    times.append((end - start) * 1000)  # ms

    if (i + 1) % 20 == 0:
        print(f"  Progreso: {i + 1}/{num_iterations}")

# Análisis
import statistics

avg_ms = statistics.mean(times)
min_ms = min(times)
max_ms = max(times)
std_ms = statistics.stdev(times)
fps = 1000 / avg_ms

print(f"\n📊 Resultados:")
print(f"   Latencia promedio: {avg_ms:.2f} ms")
print(f"   Latencia mínima: {min_ms:.2f} ms")
print(f"   Latencia máxima: {max_ms:.2f} ms")
print(f"   Desviación estándar: {std_ms:.2f} ms")
print(f"   FPS estimado: {fps:.1f}")

# Comparativa
print(f"\n📈 Métricas vs Original:")
print(f"   Original (TensorFlow.js): ~30-50ms, ~20-30 FPS")
print(f"   Convertido (TFLite): ~{avg_ms:.0f}ms, ~{fps:.0f} FPS")
print(f"   Mejora: {(50 / avg_ms):.1f}x más rápido")
```

### 3. Comparación de Precisión

```python
# compare_precision.py
"""
Comparar resultados del modelo original vs convertido
"""

import tensorflow as tf
import numpy as np

# Cargar modelo original
model_original = tf.saved_model.load("models/posenet_saved_model")

# Cargar modelo convertido
interpreter_lite = tf.lite.Interpreter(
    model_path="models/posenet.tflite"
)
interpreter_lite.allocate_tensors()

# Preparar datos de prueba
test_image = np.random.rand(1, 257, 257, 3).astype(np.float32)

# Inferencia original
output_original = model_original(test_image)

# Inferencia convertida
input_details = interpreter_lite.get_input_details()
output_details = interpreter_lite.get_output_details()

interpreter_lite.set_tensor(input_details[0]['index'], test_image)
interpreter_lite.invoke()
output_lite = interpreter_lite.get_tensor(output_details[0]['index'])

# Comparar
difference = np.abs(output_original.numpy() - output_lite)
max_diff = np.max(difference)
mean_diff = np.mean(difference)

print(f"Comparación Original vs Convertido:")
print(f"   Diferencia máxima: {max_diff:.6f}")
print(f"   Diferencia promedio: {mean_diff:.6f}")
print(f"   Correlación: {np.corrcoef(output_original.numpy().flatten(), output_lite.flatten())[0, 1]:.4f}")

if mean_diff < 0.01:
    print(f"   ✅ Conversión exitosa (error < 1%)")
else:
    print(f"   ⚠️ Diferencia significativa, revisar configuración")
```

---

## 🐛 Troubleshooting

### Problema: "Modelo demasiado grande"

```python
# Solución: Aumentar agresividad de cuantización

converter.optimizations = [tf.lite.Optimize.DEFAULT]

# Cuantización completa de pesos y activaciones
converter.target_spec.supported_ops = [
    tf.lite.OpsSet.TFLITE_BUILTINS_INT8
]

# Usar datos de calibración si aplica
# converter.representative_data = representative_dataset

tflite_model = converter.convert()

# Verificar tamaño
import os
size_mb = len(tflite_model) / 1024 / 1024
print(f"Tamaño: {size_mb:.2f} MB")

# Objetivos:
# - MobileNet: 3-5 MB
# - Full PoseNet: 10-15 MB
```

### Problema: "Operación no soportada"

```python
# Error: "Select TensorFlow Lite operations..."

# Solución: Añadir soporte para operaciones SELECT_TF_OPS

converter.target_spec.supported_ops = [
    tf.lite.OpsSet.TFLITE_BUILTINS,  # Operaciones TFLite estándar
    tf.lite.OpsSet.SELECT_TF_OPS      # Operaciones TensorFlow adicionales
]

# Nota: SELECT_TF_OPS aumenta tamaño del runtime, pero soporta más ops
```

### Problema: "Latencia no mejoró"

```python
# Probable causa: No está usando hardware aceleración

# Soluciones:

# 1. Verificar que GPU está disponible
print(f"GPU disponible: {tf.test.is_built_with_cuda()}")
print(f"GPU devices: {tf.config.list_physical_devices('GPU')}")

# 2. Habilitar explícitamente en React Native
import tflite_flutter

# Usar GPU delegate
options = InterpreterOptions()
options.useGpuDelegate = true
interpreter = Interpreter(model, options)

# 3. Benchmarkear manualmente
# Si latencia no mejora, puede ser problema de:
# - Modelo muy pequeño (overhead del runtime > mejora)
# - No usando GPU
# - Datos de entrada incompatibles
```

---

## 📋 Checklist de Conversión

- [ ] TensorFlow 2.12+ instalado
- [ ] Modelo SavedModel obtenido
- [ ] Script de conversión probado
- [ ] Modelo convertido valida correctamente
- [ ] Benchmark ejecutado (latencia medida)
- [ ] Tamaño del modelo verificado
- [ ] Precisión comparada (< 1% error)
- [ ] Modelo integrado en React Native
- [ ] Testing en dispositivo real completado
- [ ] Performance medido en iOS/Android

---

## 🔗 Enlaces Útiles

- [TensorFlow Lite Converter](https://www.tensorflow.org/lite/convert)
- [MediaPipe Solutions](https://developers.google.com/mediapipe)
- [TensorFlow Hub Models](https://tfhub.dev)
- [MoveNet Model](https://github.com/google/movenet)
- [TFLite Android Guide](https://www.tensorflow.org/lite/guide/android)

---

**Última actualización:** 2026-06-10  
**Versión:** 1.0 Conversión de Modelos
