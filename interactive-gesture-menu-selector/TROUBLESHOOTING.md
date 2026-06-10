# 🔧 Troubleshooting - Gestos No Se Detectan

## 🧪 Opción 1: Usar Debug en Tiempo Real (RECOMENDADO)

Esta es la mejor forma de ver exactamente qué está pasando:

### Pasos:
1. Abre: `http://localhost:5500/realtime-debug.html`
2. Click en **"▶ Iniciar"**
3. Espera a que la cámara se active
4. **Levanta tu mano IZQUIERDA** por encima de tu cabeza

### Qué Deberías Ver:
```
Panel Izquierdo (Video):
- Tu video en vivo con la cámara

Panel Derecho (Datos):
Status: ✅ GESTO DETECTADO
Gesto Detectado: 💻 LAPTOP

Muñeca Izq:
- Score: 85%
- Y: 150
- Arriba: ✅ SÍ

Nariz:
- Score: 95%
- Y: 200
```

### Si Ves Esto = FUNCIONA ✅

---

## 🐛 Si NO Funciona, Usa Este Diagnóstico

### Página 1: Test Simple de Estructura
```
http://localhost:5500/test-keypoints.html
```

**Sigue estos pasos:**
1. Click "Probar CDNs" → Debe mostrar ✅ en ambas
2. Click "Cargar PoseNet" → Debe mostrar ✅
3. Click "Obtener Cámara" → Debe mostrar la cámara
4. **Levanta tu mano** (cualquiera)
5. Click "Detectar Pose Ahora"

**Qué Buscar:**
- ¿Aparece "NARIZ encontrada"?
- ¿Aparece "MUÑECA IZQUIERDA encontrada" o "MUÑECA DERECHA encontrada"?
- Si SÍ = El problema es en la lógica de comparación
- Si NO = El problema es que PoseNet no detecta las manos

---

## 💡 Soluciones Según Lo Que Veas

### Caso 1: "NARIZ encontrada ✅" pero "MUÑECA NO encontrada ❌"
**Problema:** PoseNet no detecta las manos
**Solución:**
- Asegúrate de que la mano esté completamente visible en la cámara
- Levanta la mano MÁS ARRIBA (por encima de la cabeza)
- Mejora la iluminación
- Intenta acercarte a la cámara

### Caso 2: Ambas encontradas ✅ pero sigue sin seleccionar
**Problema:** La comparación Y está invertida
**Solución:**
- El problema es más profundo, necesitamos más debugging
- Copia exactamente qué valores ves en Y:
  - Nariz Y: ___
  - Muñeca Izq Y: ___
  - ¿Cuál es MAYOR? ¿Cuál es MENOR?

### Caso 3: Funciona en debug pero NO en la app principal
**Problema:** Problema de actualizaciones en la UI
**Solución:**
```
1. Abre F12 en index.html
2. Consola
3. Levanta la mano
4. ¿Qué logs ves?
```

---

## 🔍 Debug Manual en la Consola

Abre `index.html` con F12 y ejecuta esto en la consola:

```javascript
// Ver estructura de un keypoint
console.log('Probando findKeypoint...');
const nose = findKeypoint([{part: 'nose', position: {y: 100}, score: 0.9}], 'nose');
console.log(nose);

// Debería imprimir:
// {part: 'nose', position: {y: 100}, score: 0.9}
```

---

## 📝 Checklist de Debugging

- [ ] ¿Funciona en `realtime-debug.html`?
- [ ] ¿Se muestra el video?
- [ ] ¿Aparecen los valores de Y en tiempo real?
- [ ] ¿Cuando levanto la mano, cambia el "Arriba" a ✅?
- [ ] ¿El "Gesto Detectado" cambia a "💻 LAPTOP" o "📱 CELULAR"?

Si todas son SÍ = **El problema está en `index.html` o `style.css`**

Si alguna es NO = **El problema es en `script.js` de detección**

---

## 🎯 Próximo Paso

1. Abre: `http://localhost:5500/realtime-debug.html`
2. Cuéntame exactamente qué ves:
   - ¿Se inicia?
   - ¿Muestra la cámara?
   - ¿Qué pasa cuando levantas la mano?
   - ¿Qué valores ves en los paneles?

Eso me ayudará a identificar exactamente dónde está el problema.
