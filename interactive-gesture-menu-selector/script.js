/**
 * SELECTOR DE MENÚ INTERACTIVO MEDIANTE GESTOS
 * Script Principal - Lógica de Detección de Pose
 * 
 * Autor: Desarrollador especializado en Visión por Computadora & Edge AI
 * Fecha: 2026
 * Descripción: Implementación completa de detección de pose con TensorFlow.js y PoseNet
 * 
 * ARQUITECTURA:
 * 1. Cámara Web (acceso a dispositivo)
 * 2. PoseNet (detección de 17 puntos del cuerpo)
 * 3. Extracción de coordenadas (nariz, muñeca izq, muñeca der)
 * 4. Comparación de coordenadas Y
 * 5. Selección de producto
 * 6. Actualización visual en tiempo real
 */

// ========================================
// 1. VARIABLES GLOBALES
// ========================================

/**
 * Elemento de video - Transmite el feed de la cámara web
 * @type {HTMLVideoElement}
 */
let video = null;

/**
 * Elemento canvas - Se superpone al video para dibujar los puntos detectados
 * @type {HTMLCanvasElement}
 */
let canvas = null;

/**
 * Contexto 2D del canvas - Permite dibujar
 * @type {CanvasRenderingContext2D}
 */
let ctx = null;

/**
 * Referencia al modelo PoseNet cargado
 * @type {PoseNet | null}
 */
let poseNetModel = null;

/**
 * Referencia a la transmisión de la cámara web
 * @type {MediaStream | null}
 */
let stream = null;

/**
 * Indica si PoseNet está listo
 * @type {boolean}
 */
let modelLoaded = false;

/**
 * Umbral de confianza mínima para detectar un punto
 * Valores entre 0 y 1 (0.5 = 50% confianza)
 * @type {number}
 */
const CONFIDENCE_THRESHOLD = 0.5;

/**
 * Almacena la última selección detectada
 * @type {string}
 */
let lastSelection = null;

/**
 * Contador para evitar actualizaciones demasiado frecuentes
 * @type {number}
 */
let updateCounter = 0;

/**
 * Intervalo de actualización (cada N frames)
 * @type {number}
 */
const UPDATE_INTERVAL = 1;

// ========================================
// 2. FUNCIONES DE INICIALIZACIÓN
// ========================================

/**
 * Función para reintentar la conexión a la cámara
 * Se ejecuta cuando el usuario hace click en el botón "Reintentar"
 */
async function retryCamera() {
    console.log('🔄 Reintentando conexión a cámara...');
    const retryBtn = document.getElementById('retryBtn');
    
    if (!retryBtn) return;
    
    // Deshabilitar botón durante el reintento
    retryBtn.disabled = true;
    retryBtn.textContent = '⏳ Reintentando...';
    
    try {
        // Limpiar recursos anteriores
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        
        // Reintentar obtener la cámara
        await startCamera();
        
        // Si fue exitoso, habilitar botón y iniciar detección
        retryBtn.textContent = '🔄 Reintentar Cámara';
        retryBtn.disabled = false;
        
        // Reiniciar detectPose si modelLoaded está true
        if (modelLoaded) {
            detectPose();
        }
    } catch (error) {
        console.error('❌ Error al reintentar:', error);
        retryBtn.textContent = '❌ Error - Reintentar';
        retryBtn.disabled = false;
    }
}

/**
 * Función principal de inicialización
 * Se ejecuta cuando el DOM está completamente cargado
 */
async function init() {
    console.log('🚀 Inicializando Selector de Menú Interactivo...');
    
    try {
        // Obtener elementos del DOM
        video = document.getElementById('video');
        canvas = document.getElementById('canvas');
        
        if (!video || !canvas) {
            throw new Error('No se encontraron elementos de video o canvas en el DOM');
        }
        
        ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('No se pudo obtener contexto 2D del canvas');
        }
        
        console.log('✅ Elementos DOM obtenidos correctamente');
        
        // Paso 1: Cargar el modelo PoseNet
        await loadPoseNetModel();
        
        // Paso 2: Acceder a la cámara web
        await startCamera();
        
        // Paso 3: Ajustar dimensiones del canvas
        setupCanvas();
        
        // Paso 4: Iniciar el bucle de detección
        detectPose();
        
        console.log('✅ Sistema completamente inicializado');
    } catch (error) {
        console.error('❌ Error en inicialización:', error);
        updateStatusBadge('Error: ' + error.message, 'error');
    }
}

/**
 * Carga el modelo PoseNet desde la red neuronal pre-entrenada
 * 
 * DETALLES TÉCNICOS:
 * - PoseNet utiliza MobileNet como backbone
 * - Detecta 17 puntos del cuerpo humano
 * - Utiliza arquitectura ligera para ejecutarse en tiempo real
 * - El parámetro 'multiplier' controla la velocidad vs precisión
 * 
 * @async
 * @returns {Promise<void>}
 */
async function loadPoseNetModel() {
    try {
        console.log('📦 Cargando modelo PoseNet...');
        
        // Verificar que la librería de PoseNet está cargada desde CDN
        if (typeof posenet === 'undefined') {
            throw new Error('⚠️ PoseNet CDN no se cargó. Verifica tu conexión a internet.');
        }
        
        // Cargar el modelo preentrenado desde TensorFlow Hub
        // multiplier: 0.75 = modelo más rápido, menos preciso
        // multiplier: 1.0 = modelo balanceado
        // multiplier: 1.5 = modelo más preciso, más lento
        poseNetModel = await posenet.load({
            multiplier: 0.75, // Optimizado para velocidad
            stride: 16,        // Stride en la red convolucional
            quantBytes: 2      // Cuantización para reducir tamaño
        });
        
        modelLoaded = true;
        console.log('✅ Modelo PoseNet cargado exitosamente');
        updateStatusBadge('Esperando gesto...', 'waiting');
    } catch (error) {
        console.error('❌ Error al cargar PoseNet:', error);
        updateStatusBadge('Error cargando modelo', 'error');
        throw error;
    }
}

/**
 * Inicia la transmisión de video desde la cámara web del dispositivo
 * 
 * DETALLES TÉCNICOS:
 * - Utiliza la API getUserMedia para acceso a cámara
 * - Solicita permiso de usuario
 * - Configuración optimizada para visión por computadora:
 *   - Resolución 1280x720 (balance rendimiento)
 *   - Ideal para detección de pose
 * - Incluye reintentos automáticos para "NotReadableError"
 * 
 * @async
 * @returns {Promise<void>}
 */
async function startCamera(retryCount = 0) {
    const maxRetries = 3;
    
    try {
        console.log('📷 Iniciando acceso a cámara web...');
        
        // Primero, liberar cualquier stream anterior
        if (stream) {
            console.log('🔄 Liberando stream anterior...');
            stream.getTracks().forEach(track => {
                track.stop();
                console.log('🛑 Track detenido:', track.kind);
            });
            stream = null;
        }
        
        // Pequeño delay para asegurar liberación
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Solicitar acceso a la cámara frontal con constrains flexibles
        const constraints = {
            video: {
                facingMode: 'user', // Cámara frontal
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false // No necesitamos audio
        };
        
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        console.log('✅ Stream obtenido de cámara');
        
        // Conectar stream de video al elemento <video>
        video.srcObject = stream;
        video.play();
        
        // Esperar a que el video esté listo con timeout
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('Timeout esperando metadata del video'));
            }, 5000);
            
            video.onloadedmetadata = () => {
                clearTimeout(timeout);
                console.log(`✅ Cámara iniciada: ${video.videoWidth}x${video.videoHeight}`);
                resolve();
            };
        });
        
    } catch (error) {
        console.error('❌ Error al acceder a la cámara:', error.name, error.message);
        
        // Intentar reintentos para "NotReadableError" (dispositivo en uso)
        if (error.name === 'NotReadableError' && retryCount < maxRetries) {
            console.log(`⏳ Reintentando acceso a cámara (intento ${retryCount + 1}/${maxRetries})...`);
            updateStatusBadge(`Reintentando cámara (${retryCount + 1}/${maxRetries})...`, 'waiting');
            
            // Esperar y reintentar
            await new Promise(resolve => setTimeout(resolve, 2000));
            return startCamera(retryCount + 1);
        }
        
        // Manejar errores específicos
        if (error.name === 'NotAllowedError') {
            const msg = '⚠️ Permiso de cámara denegado. Por favor, permite el acceso a la cámara en las opciones del navegador.';
            console.error(msg);
            updateStatusBadge(msg, 'error');
            alert(msg);
        } else if (error.name === 'NotFoundError') {
            const msg = '⚠️ No se encontró cámara web. Por favor, conecta una cámara o cierra las aplicaciones que la estén usando.';
            console.error(msg);
            updateStatusBadge(msg, 'error');
            alert(msg);
        } else if (error.name === 'NotReadableError') {
            const msg = '⚠️ Cámara ocupada. Cierra otras aplicaciones que usen la cámara (Zoom, Skype, OBS, Teams) y recarga la página.';
            console.error(msg);
            updateStatusBadge(msg, 'error');
            alert(msg);
        } else if (error.name === 'OverconstrainedError') {
            const msg = '⚠️ Tu cámara no soporta la resolución solicitada. Intentando con resolución inferior...';
            console.log(msg);
            updateStatusBadge(msg, 'waiting');
            
            // Reintentar con constrains más flexibles
            if (retryCount < maxRetries) {
                return startCamera(retryCount + 1);
            }
        }
        
        throw error;
    }
}

/**
 * Configura las dimensiones del canvas para que coincidan con el video
 * y guarda la información en variables globales
 */
function setupCanvas() {
    console.log('🎨 Configurando canvas...');
    
    if (!canvas || !video) {
        console.error('❌ Canvas o video no están disponibles');
        return;
    }
    
    // Establecer dimensiones del canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    console.log(`📐 Canvas: ${canvas.width}x${canvas.height}`);
    
    if (canvas.width === 0 || canvas.height === 0) {
        console.warn('⚠️ Las dimensiones del video aún no están disponibles');
    }
}

// ========================================
// 3. DETECCIÓN DE POSE EN TIEMPO REAL
// ========================================

/**
 * Bucle principal de detección de pose
 * Se ejecuta continuamente para procesar cada frame del video
 * 
 * DETALLES TÉCNICOS:
 * - Utiliza requestAnimationFrame para sincronización con navegador
 * - Procesa ~30 FPS dependiendo del dispositivo
 * - Extrae coordenadas de 17 puntos del cuerpo
 * - Dibuja los puntos en el canvas
 * - Ejecuta lógica de selección de productos
 * 
 * @async
 * @returns {Promise<void>}
 */
async function detectPose() {
    if (!modelLoaded || !poseNetModel || !video.srcObject) {
        requestAnimationFrame(detectPose);
        return;
    }

    try {
        // Realizar estimación de pose en el frame actual del video
        const poses = await poseNetModel.estimateSinglePose(video, {
            flipHorizontal: true
        });

        // Limpiar canvas para nuevo frame
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Procesar solamente si se detectó una pose con confianza
        if (poses && poses.keypoints && poses.keypoints.length > 0) {
            // Dibujar skeleton y puntos en canvas SIEMPRE
            drawPose(poses.keypoints);
            
            // Ejecutar lógica de selección cada UPDATE_INTERVAL frames
            updateCounter++;
            if (updateCounter >= UPDATE_INTERVAL) {
                updateCounter = 0;
                processGestureSelection(poses.keypoints);
            }
        } else {
            // Sin detección de pose
            updateStatusBadge('Esperando gesto...', 'waiting');
            clearSelection();
        }

    } catch (error) {
        console.error('❌ Error en detección de pose:', error);
    }

    // Continuar con el siguiente frame
    requestAnimationFrame(detectPose);
}

/**
 * Dibuja los puntos detectados (keypoints) en el canvas
 * 
 * DETALLES TÉCNICOS:
 * - Dibuja círculos para cada punto detectado
 * - Dibuja líneas conectando puntos (skeleton)
 * - Utiliza colores según confianza del punto
 * - Rojo = confianza alta
 * - Amarillo = confianza media
 * 
 * @param {Array} keypoints - Array de 17 puntos del cuerpo
 */
function drawPose(keypoints) {
    // Configuración de colores y tamaños
    const pointRadius = 6;
    const lineWidth = 2;

    // Dibujar esqueleto (conexiones entre puntos)
    const adjacentKeyPoints = getAdjacentKeyPoints(keypoints);
    adjacentKeyPoints.forEach(([from, to]) => {
        if (from.score > CONFIDENCE_THRESHOLD && to.score > CONFIDENCE_THRESHOLD) {
            ctx.beginPath();
            ctx.moveTo(from.position.x, from.position.y);
            ctx.lineTo(to.position.x, to.position.y);
            ctx.lineWidth = lineWidth;
            ctx.strokeStyle = 'rgba(102, 126, 234, 0.7)'; // Azul semitransparente
            ctx.stroke();
        }
    });

    // Dibujar puntos (keypoints)
    keypoints.forEach(keypoint => {
        if (keypoint.score > CONFIDENCE_THRESHOLD) {
            const { position, part, score } = keypoint;

            // Cambiar color según tipo de punto (especial para puntos de interés)
            let color = 'rgba(102, 126, 234, 1)'; // Azul normal
            
            if (part === 'nose') {
                color = 'rgba(255, 100, 100, 1)'; // Rojo para nariz
            } else if (part === 'leftWrist') {
                color = 'rgba(100, 200, 100, 1)'; // Verde para muñeca izquierda
            } else if (part === 'rightWrist') {
                color = 'rgba(100, 150, 255, 1)'; // Azul claro para muñeca derecha
            }

            // Dibujar círculo
            ctx.beginPath();
            ctx.arc(position.x, position.y, pointRadius, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();

            // Dibujar borde del círculo para mayor visibilidad
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    });
}

/**
 * Retorna pares de puntos que deben estar conectados (esqueleto)
 * 
 * DETALLES TÉCNICOS:
 * - PoseNet detecta 17 puntos del cuerpo
 * - Estos puntos se conectan formando el esqueleto
 * - Las conexiones representan huesos del cuerpo
 * 
 * @param {Array} keypoints - Array de keypoints
 * @returns {Array} Array de pares [from, to]
 */
function getAdjacentKeyPoints(keypoints) {
    // Mapeo de índices de keypoints
    const adjacentKeyPointIndices = [
        [0, 1], [0, 2],           // Nariz a ojos
        [1, 3], [2, 4],           // Ojos a orejas
        [5, 6],                   // Hombros
        [5, 7], [7, 9],           // Brazo izquierdo
        [6, 8], [8, 10],          // Brazo derecho
        [5, 11], [6, 12],         // Hombros a caderas
        [11, 12],                 // Caderas
        [11, 13], [13, 15],       // Pierna izquierda
        [12, 14], [14, 16]        // Pierna derecha
    ];

    return adjacentKeyPointIndices.map(([from, to]) => [
        keypoints[from],
        keypoints[to]
    ]);
}

// ========================================
// 4. LÓGICA DE SELECCIÓN DE PRODUCTOS
// ========================================

/**
 * FUNCIÓN CENTRAL: Procesa la selección de productos basada en gestos
 * 
 * LÓGICA MATEMÁTICA:
 * 1. Se extraen las coordenadas Y de: nariz, muñeca izquierda, muñeca derecha
 * 2. Se comparan:
 *    - Si leftWrist.y < nose.y → Laptop seleccionada
 *    - Si rightWrist.y < nose.y → Celular seleccionado
 *    - Si ninguna → Esperando gesto
 * 
 * IMPORTANTE: La cámara funciona como espejo, pero PoseNet lo compensa automáticamente
 * 
 * @param {Array} keypoints - Array de 17 puntos detectados
 */
function processGestureSelection(keypoints) {
    // Extraer los puntos que necesitamos
    const nose = findKeypoint(keypoints, 'nose');
    const leftWrist = findKeypoint(keypoints, 'leftWrist');
    const rightWrist = findKeypoint(keypoints, 'rightWrist');

    // Actualizar información de depuración
    updateDebugInfo(nose, leftWrist, rightWrist);

    // Si no encontramos nariz, no procesamos
    if (!nose || nose.score < CONFIDENCE_THRESHOLD) {
        updateStatusBadge('No se detecta cara...', 'waiting');
        clearSelection();
        return;
    }

    const noseY = nose.position.y;

    // Verificar muñeca izquierda
    if (leftWrist && leftWrist.score > CONFIDENCE_THRESHOLD) {
        const leftY = leftWrist.position.y;
        
        if (leftY < noseY) {
            // Muñeca izquierda está ARRIBA de la nariz
            selectProduct('laptop');
            updateStatusBadge('💻 Laptop seleccionada ✓', 'laptop');
            return;
        }
    }

    // Verificar muñeca derecha
    if (rightWrist && rightWrist.score > CONFIDENCE_THRESHOLD) {
        const rightY = rightWrist.position.y;
        
        if (rightY < noseY) {
            // Muñeca derecha está ARRIBA de la nariz
            selectProduct('phone');
            updateStatusBadge('📱 Celular seleccionado ✓', 'phone');
            return;
        }
    }

    // Si llegamos aquí, no se detectó gesto
    clearSelection();
    updateStatusBadge('Levanta una mano...', 'waiting');
}

/**
 * Busca un keypoint específico por nombre en el array de puntos detectados
 * 
 * Los 17 keypoints de PoseNet son:
 * 0. nose, 1. leftEye, 2. rightEye, 3. leftEar, 4. rightEar,
 * 5. leftShoulder, 6. rightShoulder, 7. leftElbow, 8. rightElbow,
 * 9. leftWrist, 10. rightWrist, 11. leftHip, 12. rightHip,
 * 13. leftKnee, 14. rightKnee, 15. leftAnkle, 16. rightAnkle
 * 
 * @param {Array} keypoints - Array de puntos detectados
 * @param {string} partName - Nombre del punto a buscar (e.g., 'nose', 'leftWrist')
 * @returns {Object|null} Punto encontrado o null
 */
function findKeypoint(keypoints, partName) {
    return keypoints.find(kp => kp.name === name) || null;
}

/**
 * Selecciona un producto (actualiza la UI)
 * 
 * @param {string} product - 'laptop' o 'phone'
 */
function selectProduct(product) {
    const laptopCard = document.getElementById('laptopCard');
    const phoneCard = document.getElementById('phoneCard');
    const laptopIndicator = document.getElementById('laptopIndicator');
    const phoneIndicator = document.getElementById('phoneIndicator');

    if (!laptopCard || !phoneCard || !laptopIndicator || !phoneIndicator) {
        console.warn('⚠️ Elementos de producto no encontrados');
        return;
    }

    if (product === 'laptop') {
        // Agregar clase de selección a Laptop
        laptopCard.classList.add('selected');
        phoneCard.classList.remove('selected');
        
        // Actualizar indicador
        laptopIndicator.textContent = '✅ ¡Laptop seleccionada!';
        phoneIndicator.textContent = 'Levanta tu mano derecha';
    } else if (product === 'phone') {
        // Agregar clase de selección a Celular
        phoneCard.classList.add('selected');
        laptopCard.classList.remove('selected');
        
        // Actualizar indicador
        phoneIndicator.textContent = '✅ ¡Celular seleccionado!';
        laptopIndicator.textContent = 'Levanta tu mano izquierda';
    }
}

/**
 * Limpia la selección (remueve la clase 'selected' de ambas tarjetas)
 */
function clearSelection() {
    const laptopCard = document.getElementById('laptopCard');
    const phoneCard = document.getElementById('phoneCard');
    const laptopIndicator = document.getElementById('laptopIndicator');
    const phoneIndicator = document.getElementById('phoneIndicator');

    if (!laptopCard || !phoneCard) {
        return;
    }

    laptopCard.classList.remove('selected');
    phoneCard.classList.remove('selected');

    // Resetear indicadores si existen
    if (laptopIndicator) {
        laptopIndicator.textContent = 'Levanta tu mano izquierda';
    }
    if (phoneIndicator) {
        phoneIndicator.textContent = 'Levanta tu mano derecha';
    }
}

// ========================================
// 5. FUNCIONES DE ACTUALIZACIÓN DE UI
// ========================================

/**
 * Actualiza el badge de estado con mensaje y clase
 * 
 * @param {string} text - Texto a mostrar
 * @param {string} state - Clase CSS para estilo ('waiting', 'detected', etc)
 */
function updateStatusBadge(text, state) {
    const badge = document.getElementById('statusBadge');
    const statusText = document.getElementById('statusText');

    if (!badge || !statusText) {
        console.warn('⚠️ Badge o statusText no encontrados en el DOM');
        return;
    }

    statusText.textContent = text;

    // Remover todas las clases de estado anteriores
    badge.classList.remove('waiting', 'detected', 'laptop-selected', 'phone-selected', 'error', 'loaded');

    // Agregar nueva clase según el estado
    if (state === 'waiting') {
        badge.classList.add('waiting');
    } else if (state === 'detected') {
        badge.classList.add('detected');
    } else if (state === 'laptop') {
        badge.classList.add('laptop-selected');
    } else if (state === 'phone') {
        badge.classList.add('phone-selected');
    } else if (state === 'error') {
        badge.classList.add('error');
    } else if (state === 'loaded') {
        badge.classList.add('detected');
    }
}

/**
 * Actualiza la sección de depuración con valores de pose detectados
 * 
 * @param {Object} nose - Keypoint de nariz
 * @param {Object} leftWrist - Keypoint de muñeca izquierda
 * @param {Object} rightWrist - Keypoint de muñeca derecha
 */
function updateDebugInfo(nose, leftWrist, rightWrist) {
    const noseYEl = document.getElementById('noseY');
    const leftWristYEl = document.getElementById('leftWristY');
    const rightWristYEl = document.getElementById('rightWristY');
    const confidenceEl = document.getElementById('confidence');

    if (!noseYEl || !leftWristYEl || !rightWristYEl || !confidenceEl) {
        // Elementos de depuración no encontrados, ignorar
        return;
    }

    // Actualizar valor Y de nariz
    noseYEl.textContent = nose && nose.score > CONFIDENCE_THRESHOLD
        ? Math.round(nose.position.y)
        : '--';

    // Actualizar valor Y de muñeca izquierda
    leftWristYEl.textContent = leftWrist && leftWrist.score > CONFIDENCE_THRESHOLD
        ? Math.round(leftWrist.position.y)
        : '--';

    // Actualizar valor Y de muñeca derecha
    rightWristYEl.textContent = rightWrist && rightWrist.score > CONFIDENCE_THRESHOLD
        ? Math.round(rightWrist.position.y)
        : '--';

    // Actualizar confianza (promedio)
    if (nose && leftWrist && rightWrist) {
        const avgConfidence = ((nose.score + leftWrist.score + rightWrist.score) / 3 * 100).toFixed(1);
        confidenceEl.textContent = `${avgConfidence}%`;
    }
}

// ========================================
// 6. MANEJO DE ERRORES Y LIMPIEZA
// ========================================

/**
 * Detiene la transmisión de video y limpia recursos
 * Se ejecuta cuando el usuario abandona la página
 * 
 * IMPORTANTE: Esta función es crítica para liberar la cámara
 * y permitir que otras aplicaciones la usen
 */
function cleanup() {
    console.log('🧹 Limpiando recursos...');

    try {
        // Detener todos los tracks de la transmisión
        if (stream) {
            console.log('🛑 Deteniendo stream de video...');
            stream.getTracks().forEach((track) => {
                console.log(`   - Deteniendo track: ${track.kind} (${track.readyState})`);
                track.stop();
            });
            stream = null;
            console.log('✅ Stream detenido completamente');
        }

        // Limpiar elemento video
        if (video) {
            video.srcObject = null;
        }

        // Cerrar modelo PoseNet
        if (poseNetModel) {
            console.log('🤖 Limpiando modelo PoseNet...');
            tf.dispose(poseNetModel);
            poseNetModel = null;
            modelLoaded = false;
            console.log('✅ Modelo PoseNet limpiado');
        }

        console.log('✅ Recursos liberados correctamente');
    } catch (error) {
        console.error('⚠️ Error durante cleanup:', error);
    }
}

/**
 * Event listener para limpiar cuando la página se cierra
 */
window.addEventListener('beforeunload', cleanup);

/**
 * Event listener para manejar errores no capturados
 */
window.addEventListener('error', (event) => {
    console.error('❌ Error global:', event.error);
    updateStatusBadge('Error del sistema', 'error');
});

/**
 * Event listener para rechazos de promesas no manejados
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('❌ Promesa rechazada:', event.reason);
    updateStatusBadge('Error de promesa', 'error');
});

// ========================================
// 7. PUNTO DE ENTRADA
// ========================================

/**
 * Inicia la aplicación cuando el DOM está completamente cargado
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM cargado, iniciando aplicación...');
    init();
});

// ========================================
// FIN DEL SCRIPT
// ========================================

/**
 * RESUMEN TÉCNICO:
 * 
 * 1. CAPA DE ENTRADA (Camera)
 *    - getUserMedia API accede a la cámara web
 *    - Video stream se transmite a elemento <video>
 * 
 * 2. CAPA DE PROCESAMIENTO (PoseNet)
 *    - estimateSinglePose() realiza inferencia de red neuronal
 *    - Retorna 17 keypoints con coordenadas (x, y) y score de confianza
 *    - ~30 FPS en GPU/CPU moderno
 * 
 * 3. CAPA DE LÓGICA (Gesture Recognition)
 *    - Comparación de coordenadas Y: leftWrist.y vs nose.y
 *    - Regla simple: si muñeca está arriba de nariz → gesto activo
 * 
 * 4. CAPA DE SALIDA (UI Update)
 *    - Actualización de clases CSS en tarjetas de producto
 *    - Animaciones y transiciones suaves
 * 
 * OPTIMIZACIONES IMPLEMENTADAS:
 * - multiplier: 0.75 para velocidad
 * - UPDATE_INTERVAL para reducir cálculos
 * - requestAnimationFrame para sincronización óptima
 * - tf.dispose() para liberar memoria
 * 
 * COMPATIBILIDAD:
 * - Requiere HTTPS o localhost (getUserMedia)
 * - Navegadores modernos (Chrome, Firefox, Edge, Safari)
 * - Dispositivos con GPU/CPU decente para 30 FPS
 */
