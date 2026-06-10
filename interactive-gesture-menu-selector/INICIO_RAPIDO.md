# 🎯 GUÍA RÁPIDA: Instalación y Ejecución en VS Code

## ⚡ Inicio Rápido (2 minutos)

### Opción 1: Live Server (Recomendado para Principiantes)

#### Paso 1: Instalar Live Server
1. Abre VS Code
2. Ve a **Extensiones** (Ctrl+Shift+X)
3. Busca **"Live Server"**
4. Click en **Install**

#### Paso 2: Ejecutar
1. Click derecho en `index.html`
2. Selecciona **"Open with Live Server"**
3. ✅ La aplicación se abrirá automáticamente en `http://localhost:5500`

#### Paso 3: Usar
1. Permite acceso a la cámara
2. Espera a que PoseNet se cargue
3. ¡Levanta tu mano para probar!

---

### Opción 2: Servidor HTTP (CLI)

```bash
# Abrir terminal integrada (Ctrl+`)

# Navegar a la carpeta
cd "C:\Users\ADMIN\Documents\Vision\interactive-gesture-menu-selector"

# OPCIÓN A: Python 3
python -m http.server 8000

# OPCIÓN B: Node.js (si tienes instalado)
npx http-server -p 8000

# Abrir en navegador
# http://localhost:8000
```

---

## 📋 Requisitos Previos

### Navegador Compatible
- ✅ Google Chrome 90+
- ✅ Microsoft Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+ (macOS/iOS)

### Hardware
- ✅ Cámara web
- ✅ Micrófono (opcional)
- ✅ Conexión a Internet (primera vez)

### Software
- ✅ VS Code instalado
- ✅ Navegador web moderno

---

## 🚀 Ejecución Paso a Paso

### 1. Abrir Proyecto en VS Code

```bash
# Terminal
cd "C:\Users\ADMIN\Documents\Vision"
code interactive-gesture-menu-selector

# O manualmente:
# - Abre VS Code
# - File → Open Folder
# - Navega a: C:\Users\ADMIN\Documents\Vision\interactive-gesture-menu-selector
```

### 2. Permitir Permisos de Cámara

Al abrir `index.html`, verás:
```
El sitio quiere acceder a tu cámara
[Permitir] [Rechazar]
```

✅ Haz click en **Permitir**

### 3. Esperar Carga del Modelo

Verás estas etapas:
```
1. "Inicializando..." (3-5 segundos)
2. "Modelo cargado" (cuando aparecen puntos)
3. "Esperando gesto..." (listo para usar)
```

### 4. Realizar Gestos

```
GESTO IZQUIERDO: Levanta mano izquierda
└─ Resultado: "Laptop seleccionada" ✅

GESTO DERECHO: Levanta mano derecha
└─ Resultado: "Celular seleccionado" ✅

SIN GESTO: Brazos abajo
└─ Resultado: "Esperando gesto..." ⏳
```

---

## 🔍 Ver Logs en Consola

### Abrir DevTools

```
Presiona: F12
O:        Ctrl+Shift+I
O:        Botón derecho → "Inspeccionar"
```

### Tab "Console"

Verás mensajes como:

```
✅ Sistema completamente inicializado
📦 Cargando modelo PoseNet...
✅ Modelo PoseNet cargado exitosamente
📷 Iniciando acceso a cámara web...
✅ Cámara iniciada: 1280x720
🎨 Configurando canvas...
📐 Canvas: 1280x720
```

### Valores en Tiempo Real

En la sección de depuración (parte inferior):
```
Nariz Y: 360
Muñeca Izq Y: 250 ← Arriba de la nariz (≈110px)
Muñeca Der Y: 380
Confianza: 89.5%
```

---

## 🎛️ Ajustes y Configuración

### Aumentar Precisión

En `script.js`, línea ~120, cambiar:

```javascript
// Actual (rapido)
multiplier: 0.75,

// Para máxima precisión
multiplier: 1.0,

// Para máxima velocidad
multiplier: 0.5,
```

### Cambiar Umbral de Confianza

En `script.js`, línea ~115:

```javascript
// Actual (50%)
const CONFIDENCE_THRESHOLD = 0.5;

// Más exigente (70%)
const CONFIDENCE_THRESHOLD = 0.7;

// Más tolerante (30%)
const CONFIDENCE_THRESHOLD = 0.3;
```

### Desactivar Panel de Depuración

En `index.html`, busca:

```html
<!-- Comentar esta sección -->
<!-- <section class="debug-section">
  ...
</section> -->
```

---

## 📱 Visualización Correcta

### Disposición Esperada

```
┌──────────────────────────────────────────┐
│  ENCABEZADO                              │
│  "🎮 Selector de Menú Interactivo"      │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│                                          │
│  [VIDEO DE CÁMARA CON PUNTOS]           │
│  (Puntos de pose detectados)            │
│                                          │
│  Badge: "Inicializando..." (esquina)    │
└──────────────────────────────────────────┘

┌─────────────────┬──────────────────────┐
│   💻 LAPTOP     │      📱 CELULAR      │
│   Comprar       │      Comprar         │
│   $999          │      $599            │
│                 │                      │
│  Status aquí    │  Status aquí         │
└─────────────────┴──────────────────────┘

┌──────────────────────────────────────────┐
│ INFORMACIÓN DE POSE                      │
│ Nariz Y: --                              │
│ Muñeca Izq Y: --                         │
│ Muñeca Der Y: --                         │
│ Confianza: --                            │
└──────────────────────────────────────────┘
```

---

## 🆘 Solución de Problemas

### "Página en blanco"

**Causa:** Archivo no se está sirviendo correctamente

**Solución:**
1. Verifica que estés en `http://localhost:5500` (o :8000)
2. Recarga la página (F5)
3. Abre DevTools (F12) y busca errores rojos
4. Revisa la consola para mensajes de error

### "Cámara no funciona"

**Causa:** Permiso denegado o sin cámara

**Solución:**
1. Verifica que permitiste la cámara
2. Si no aparece la solicitud, recarga (F5)
3. Verifica en configuración del navegador
4. Comprueba que la cámara funciona en otras apps

### "Pose no detecta nada"

**Causa:** Iluminación o posición

**Solución:**
- ✅ Asegúrate de estar bien iluminado
- ✅ Acércate ~50-100cm a la cámara
- ✅ Levanta el brazo claramente
- ✅ El cuello y cara deben ser visibles

### "Error: posenet is not defined"

**Causa:** CDN no cargó

**Solución:**
1. Verifica conexión a internet
2. Abre DevTools → Network
3. Busca archivos de TensorFlow
4. Si faltan, espera e intenta recargat (F5)

### "FPS muy bajo (<10)"

**Causa:** GPU no disponible

**Solución:**
```javascript
// En script.js, línea ~120, usa:
multiplier: 0.5,  // Más pequeño
stride: 32,       // Stride más grande

// Verifica en console si usa GPU:
// Si ves "GPU acceleration available: true" está bien
```

---

## 📊 Verificación de Funcionamiento

### Checklist

- [ ] ✅ Página carga sin errores
- [ ] ✅ Video de cámara visible
- [ ] ✅ Puntos rojos/verdes/azules en canvas
- [ ] ✅ Mensaje "Modelo cargado" aparece
- [ ] ✅ Levantando mano izquierda → Laptop se ilumina
- [ ] ✅ Levantando mano derecha → Celular se ilumina
- [ ] ✅ Console sin errores rojos
- [ ] ✅ Panel de depuración muestra valores Y

---

## 🎓 Ejemplos de Pruebas

### Prueba 1: Detección Básica

1. Siéntate frente a la cámara
2. Coloca ambos brazos abajo
3. Verifica que dice "Esperando gesto..."
4. ✅ Levanta brazo izquierdo
5. ✅ Verifica que dice "Laptop seleccionada"
6. ✅ Baja brazo
7. ✅ Levanta brazo derecho
8. ✅ Verifica que dice "Celular seleccionado"

### Prueba 2: Precisión

Abre DevTools (F12) y ve a Console:

```
1. Levanta mano izquierda
2. Busca en Debug Info: "Muñeca Izq Y: XXX"
3. Busca en Debug Info: "Nariz Y: YYY"
4. Verifica que XXX < YYY (muñeca arriba)
5. Confianza debe estar > 50% (vemos: Confianza: 85.2%)
```

### Prueba 3: Performance

Abre Console y copia:

```javascript
// Mostrar FPS
let frameCount = 0;
let lastTime = Date.now();

setInterval(() => {
  const now = Date.now();
  const fps = (frameCount / (now - lastTime)) * 1000;
  console.log(`FPS: ${fps.toFixed(1)}`);
  frameCount = 0;
  lastTime = now;
}, 1000);
```

Deberías ver: `FPS: 25-30` aproximadamente

---

## 🌐 Ejecutar en Otros Dispositivos

### Desde Otra Máquina en Misma Red

```bash
# En tu máquina (donde está el servidor)
ipconfig

# Busca "IPv4 Address" como: 192.168.1.100

# En otra máquina, abre navegador:
http://192.168.1.100:5500
# o
http://192.168.1.100:8000
```

### Requisitos
- ✅ Ambas máquinas en misma red WiFi
- ✅ Firewall permite el puerto (5500 o 8000)
- ✅ La otra máquina tiene cámara web

---

## 💾 Guardar Cambios

Si modificas el código:

1. Edita archivo (ej: `script.js`)
2. Presiona `Ctrl+S` para guardar
3. La página se recarga automáticamente en el navegador

---

## 🚪 Cerrar Correctamente

```
1. Cierra el navegador
2. Terminal: Ctrl+C para detener servidor
3. Ctrl+` para cerrar terminal en VS Code
```

---

## 📞 Próximos Pasos

### Si Todo Funciona ✅
- Experimenta con cambios en `script.js`
- Modifica colores en `style.css`
- Prueba diferentes valores de `multiplier`
- Lee los comentarios del código

### Si Quieres Mejorar
1. Consulta `ARQUITECTURA.md` para detalles técnicos
2. Lee `README.md` para optimizaciones
3. Prepárate para **Fase 2** (React Native)

### Para Migrar a React Native
- Sigue `GUIA_MIGRACION_REACT.md`
- Instala Expo CLI
- Adapta componentes a React Native

---

## 📞 Recursos Adicionales

### Documentación
- [TensorFlow.js](https://js.tensorflow.org/)
- [PoseNet](https://github.com/tensorflow/tfjs-models/tree/master/posenet)
- [MDN Web Docs](https://developer.mozilla.org/)
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

### Herramientas Útiles
- **DevTools:** F12
- **Chrome DevTools Performance:** F12 → Performance tab
- **Network Inspector:** F12 → Network tab

### Comunidades
- Stack Overflow
- GitHub Discussions
- TensorFlow Community

---

**¡Listo para comenzar! 🚀**

Cualquier pregunta, revisa los logs en consola (F12).

**Última actualización:** 2026-06-10
