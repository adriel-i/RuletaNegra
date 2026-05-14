// ===== VARIABLES GLOBALES =====
let roulette;
let prizes = [];
let hasParticipated = false;
let isSpinning = false;

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', async () => {
    // Ocultar loader
    setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
    }, 1000);
    
    // Inicializar ruleta
    roulette = new RouletteWheel('rouletteCanvas');
    
    // Cargar datos iniciales
    await Promise.all([
        loadPrizes(),
        checkParticipation(),
        loadStatistics()
    ]);
    
    // Configurar event listeners
    setupEventListeners();
    
    // Responsive
    window.addEventListener('resize', () => {
        roulette.resize();
    });
});

// ===== CONFIGURACIÓN DE EVENT LISTENERS =====
function setupEventListeners() {
    const spinButton = document.getElementById('spinButton');
    
    spinButton.addEventListener('click', handleSpin);
    
    // Cerrar modales con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
            closeAlreadyParticipatedModal();
            closeErrorModal();
        }
    });
    
    // Cerrar modales haciendo clic fuera
    ['resultModal', 'alreadyParticipatedModal', 'errorModal'].forEach(modalId => {
        const modal = document.getElementById(modalId);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
                closeAlreadyParticipatedModal();
                closeErrorModal();
            }
        });
    });
    
    // Modal close buttons - Result Modal
    const closeResultModalBtn = document.getElementById('closeResultModalBtn');
    if (closeResultModalBtn) {
        closeResultModalBtn.addEventListener('click', closeModal);
    }
    
    const closeResultModalBtn2 = document.getElementById('closeResultModalBtn2');
    if (closeResultModalBtn2) {
        closeResultModalBtn2.addEventListener('click', closeModal);
    }
    
    const downloadBtn = document.getElementById('downloadBtn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', downloadComprobante);
    }
    
    // Modal close buttons - Already Participated Modal
    const closeAlreadyParticipatedModalBtn = document.getElementById('closeAlreadyParticipatedModalBtn');
    if (closeAlreadyParticipatedModalBtn) {
        closeAlreadyParticipatedModalBtn.addEventListener('click', closeAlreadyParticipatedModal);
    }
    
    const closeAlreadyParticipatedModalBtn2 = document.getElementById('closeAlreadyParticipatedModalBtn2');
    if (closeAlreadyParticipatedModalBtn2) {
        closeAlreadyParticipatedModalBtn2.addEventListener('click', closeAlreadyParticipatedModal);
    }
    
    // Modal close buttons - Error Modal
    const closeErrorModalBtn = document.getElementById('closeErrorModalBtn');
    if (closeErrorModalBtn) {
        closeErrorModalBtn.addEventListener('click', closeErrorModal);
    }
    
    const closeErrorModalBtn2 = document.getElementById('closeErrorModalBtn2');
    if (closeErrorModalBtn2) {
        closeErrorModalBtn2.addEventListener('click', closeErrorModal);
    }
}

// ===== FUNCIONES API =====
async function loadPrizes() {
    try {
        const response = await fetch('/api/premios');
        const data = await response.json();
        
        if (data.success) {
            prizes = data.premios;
            roulette.setPrizes(prizes);
            renderPrizesList(prizes);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error al cargar premios:', error);
        showError('No se pudieron cargar los premios. Por favor, recarga la página.');
    }
}

async function checkParticipation() {
    try {
        // MODO PRUEBA: Deshabilitar verificación de localStorage
        // TODO: Re-habilitar para producción
        console.log('MODO PRUEBA: Ignorando localStorage');
        hasParticipated = false;
        return;
        
        // Verificar con el backend
        const response = await fetch('/api/verificar');
        const data = await response.json();
        
        if (data.success) {
            hasParticipated = data.yaParticipo;
            if (hasParticipated) {
                localStorage.setItem('ruleta_participado', 'true');
                updateUIForParticipated();
            }
        }
    } catch (error) {
        console.error('Error al verificar participación:', error);
    }
}

async function spinWheel() {
    if (isSpinning || hasParticipated) return;
    
    isSpinning = true;
    const spinButton = document.getElementById('spinButton');
    
    // Deshabilitar botón
    spinButton.disabled = true;
    spinButton.classList.add('spinning');
    spinButton.querySelector('.button-text').textContent = 'GIRANDO...';
    
    try {
        // Llamar a la API para girar
        const response = await fetch('/api/girar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.message);
        }
        
        // Encontrar el índice del premio ganado
        const prizeIndex = prizes.findIndex(p => p.id === data.premio.id);
        
        if (prizeIndex === -1) {
            throw new Error('Premio no encontrado en la lista');
        }
        
        // Girar la ruleta animadamente
        await roulette.spin(prizeIndex);
        
        // Guardar datos del premio para compartir
        window.currentPrizeData = {
            ...data.premio,
            codigoVerificacion: data.codigoVerificacion,
            fecha: data.fecha,
            participacionId: data.participacionId
        };
        
        // Mostrar resultado
        showPrizeResult(data.premio);
        
        // MODO PRUEBA: No bloquear después de girar
        // TODO: Re-habilitar para producción
        console.log('MODO PRUEBA: Permitiendo múltiples giros');
        hasParticipated = false;
        // localStorage.setItem('ruleta_participado', 'true'); // Deshabilitado para pruebas
        // updateUIForParticipated(); // Deshabilitado para pruebas
        
        // Restablecer botón de girar
        spinButton.disabled = false;
        spinButton.classList.remove('spinning');
        spinButton.querySelector('.button-text').textContent = 'GIRAR RULETA';
        
        // Actualizar estadísticas
        loadStatistics();
        
    } catch (error) {
        console.error('Error al girar la ruleta:', error);
        showError(error.message || 'Ha ocurrido un error al girar la ruleta. Por favor, inténtalo de nuevo.');
        
        // Rehabilitar botón en caso de error
        spinButton.disabled = false;
        spinButton.classList.remove('spinning');
        spinButton.querySelector('.button-text').textContent = 'GIRAR RULETA';
    } finally {
        isSpinning = false;
    }
}

async function loadStatistics() {
    try {
        const response = await fetch('/api/estadisticas');
        const data = await response.json();
        
        if (data.success) {
            const totalElement = document.getElementById('totalParticipantes');
            if (totalElement) {
                totalElement.textContent = data.estadisticas.totalParticipantes || '0';
            }
        }
    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
    }
}

// ===== MANEJADORES DE EVENTOS =====
async function handleSpin() {
    if (hasParticipated) {
        showAlreadyParticipatedModal();
        return;
    }
    
    if (isSpinning) return;
    
    await spinWheel();
}

// ===== FUNCIONES DE UI =====
function renderPrizesList(prizesList) {
    const container = document.getElementById('prizesContainer');
    container.innerHTML = '';
    
    prizesList.forEach(prize => {
        const prizeElement = document.createElement('div');
        prizeElement.className = 'prize-item';
        prizeElement.innerHTML = `
            <div class="prize-color" style="background-color: ${prize.color}"></div>
            <div class="prize-name">${prize.nombre}</div>
            <div class="prize-probability">${(prize.probabilidad * 100).toFixed(1)}% de probabilidad</div>
        `;
        container.appendChild(prizeElement);
    });
}

function updateUIForParticipated() {
    const spinButton = document.getElementById('spinButton');
    spinButton.disabled = true;
    spinButton.querySelector('.button-text').textContent = 'YA PARTICIPASTE';
    spinButton.querySelector('.button-icon').textContent = '✓';
}

function showPrizeResult(prize) {
    const modal = document.getElementById('resultModal');
    const prizeName = document.getElementById('prizeName');
    const prizeMessage = document.getElementById('prizeMessage');
    const prizeIcon = document.getElementById('prizeIcon');
    const verificationCode = document.getElementById('verificationCode');
    const codeDisplay = document.getElementById('codeDisplay');
    
    prizeName.textContent = prize.nombre;
    
    // Mostrar imagen del premio si existe
    if (prize.icono) {
        prizeIcon.innerHTML = `<img src="${prize.icono}" alt="${prize.nombre}" style="width: 60px; height: 60px; border-radius: 8px;">`;
    } else {
        prizeIcon.innerHTML = '🎁';
    }
    
    // Mensaje personalizado según el premio
    if (prize.nombre.toLowerCase().includes('intenta')) {
        prizeMessage.textContent = '¡No te desanimes! Sigue participando en nuestros próximos eventos.';
    } else if (prize.nombre.toLowerCase().includes('descuento')) {
        prizeMessage.textContent = '¡Felicidades! Has ganado un descuento especial.';
    } else {
        prizeMessage.textContent = '¡Felicidades! Has ganado un premio increíble.';
    }
    
    // Mostrar código de verificación si existe
    if (window.currentPrizeData && window.currentPrizeData.codigoVerificacion) {
        verificationCode.style.display = 'block';
        codeDisplay.textContent = window.currentPrizeData.codigoVerificacion;
    } else {
        verificationCode.style.display = 'none';
    }
    
    modal.classList.add('show');
}

function showAlreadyParticipatedModal() {
    document.getElementById('alreadyParticipatedModal').classList.add('show');
}

function showError(message) {
    const modal = document.getElementById('errorModal');
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    modal.classList.add('show');
}

// ===== FUNCIONES DE MODALES =====
function closeModal() {
    document.getElementById('resultModal').classList.remove('show');
}

function closeAlreadyParticipatedModal() {
    document.getElementById('alreadyParticipatedModal').classList.remove('show');
}

function closeErrorModal() {
    document.getElementById('errorModal').classList.remove('show');
}

// ===== FUNCIONES ADICIONALES =====
function generatePrizePDF(prizeData) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Configurar fuentes
    doc.setFont('helvetica');
    
    // Título
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 0);
    doc.text('CERTIFICADO DE PREMIO', 105, 30, { align: 'center' });
    
    // Subtítulo
    doc.setFontSize(16);
    doc.text('Ruleta Virtual de Premios', 105, 45, { align: 'center' });
    
    // Línea separadora
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.line(20, 55, 190, 55);
    
    // Información del premio
    doc.setFontSize(14);
    doc.text('PREMIO GANADO:', 20, 70);
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 200);
    doc.text(prizeData.nombre.toUpperCase(), 20, 80);
    
    // Fecha y hora
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    const fechaFormateada = new Date(prizeData.fecha).toLocaleString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    doc.text('FECHA Y HORA: ' + fechaFormateada, 20, 95);
    
    // Código de verificación
    doc.setFontSize(14);
    doc.text('CODIGO DE VERIFICACION:', 20, 110);
    doc.setFontSize(16);
    doc.setTextColor(200, 0, 0);
    doc.text(prizeData.codigoVerificacion, 20, 120);
    
    // ID de participación
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text('ID DE PARTICIPACION: #' + prizeData.participacionId, 20, 135);
    
    // Términos
    doc.setFontSize(10);
    doc.text('TERMINOS:', 20, 155);
    doc.text('• Este premio es valido unicamente si el codigo de verificacion', 20, 162);
    doc.text('  coincide con nuestros registros.', 20, 169);
    doc.text('• La verificacion puede ser realizada por el administrador.', 20, 176);
    doc.text('• Premios falsificados o con codigos invalidos no seran', 20, 183);
    doc.text('  reconocidos.', 20, 190);
    
    // Pie de página
    doc.line(20, 200, 190, 200);
    doc.setFontSize(8);
    doc.text('Generado el: ' + new Date().toLocaleString('es-ES'), 20, 208);
    doc.text('Sistema: Ruleta Virtual de Premios v1.0', 20, 215);
    doc.text('Gorra Negra Tatuajes - Estudio Premium de Tatuajes', 105, 222, { align: 'center' });
    
    // Descargar PDF
    doc.save(`CERTIFICADO_PREMIO_${prizeData.codigoVerificacion}.pdf`);
}

function downloadComprobante() {
    if (!window.currentPrizeData) {
        alert('No hay datos del premio disponibles para descargar.');
        return;
    }
    
    // Generar PDF descargable
    generatePrizePDF(window.currentPrizeData);
}

function generatePrizeDocument(prizeData) {
    const fechaFormateada = new Date(prizeData.fecha).toLocaleString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Crear contenido del documento
    const documentContent = `
═══════════════════════════════════════════════════════════════════════
                        🎰 RULETA VIRTUAL DE PREMIOS 🎰
                              CERTIFICADO DE PREMIO
═══════════════════════════════════════════════════════════════════════

🎁 PREMIO GANADO: ${prizeData.nombre.toUpperCase()}
📅 FECHA Y HORA: ${fechaFormateada}
🆔 CÓDIGO DE VERIFICACIÓN: ${prizeData.codigoVerificacion}
🎫 ID DE PARTICIPACIÓN: #${prizeData.participacionId}

═══════════════════════════════════════════════════════════════════════
                              INFORMACIÓN DE VERIFICACIÓN

Este certificado es válido y puede ser verificado en el panel 
administrativo de Ruleta Virtual de Premios utilizando el 
código de verificación único mostrado arriba.

🔐 CÓDIGO ÚNICO: ${prizeData.codigoVerificacion}
🌐 VERIFICAR EN: ${window.location.origin}/admin

═══════════════════════════════════════════════════════════════════════
                                TÉRMINOS

• Este premio es válido únicamente si el código de verificación 
  coincide con nuestros registros.
• La verificación puede ser realizada por el administrador 
  del sistema.
• Premios falsificados o con códigos inválidos no serán 
  reconocidos.
• Este certificado no tiene valor monetario directo.

═══════════════════════════════════════════════════════════════════════
                              ¡FELICIDADES! 🎉

Gracias por participar en la Ruleta Virtual de Premios.
Tu premio ha sido registrado en nuestro sistema.

═══════════════════════════════════════════════════════════════════════
    Generado el: ${new Date().toLocaleString('es-ES')}
    Sistema: Ruleta Virtual de Premios v1.0
═══════════════════════════════════════════════════════════════════════
`;
    
    // Crear blob y descargar
    const blob = new Blob([documentContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `CERTIFICADO_PREMIO_${prizeData.codigoVerificacion}.txt`;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
    
    // También ofrecer compartir por redes sociales
    const shareText = `¡Gané ${prizeData.nombre} en la Ruleta Virtual! 🎰🎁 Código: ${prizeData.codigoVerificacion}`;
    
    if (navigator.share) {
        navigator.share({
            title: '¡Gané en la Ruleta Virtual!',
            text: shareText,
            url: window.location.href
        }).catch(err => console.log('Error al compartir:', err));
    }
    
    // Mostrar mensaje de éxito
    alert('✅ Certificado de premio descargado exitosamente.\n\n📄 Archivo: CERTIFICADO_PREMIO_' + prizeData.codigoVerificacion + '.txt\n\n🔐 Código de verificación: ' + prizeData.codigoVerificacion + '\n\n¡No pierdas este código, es tu garantía de autenticidad!');
}

// ===== UTILIDADES =====
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// ===== DETECCIÓN DE DISPOSITIVO =====
function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// ===== OPTIMIZACIONES =====
// Prevenir zoom en iOS
document.addEventListener('gesturestart', function(e) {
    e.preventDefault();
});

// Prevenir scroll horizontal
document.addEventListener('touchmove', function(e) {
    if (e.scale !== 1) {
        e.preventDefault();
    }
}, { passive: false });

// ===== SERVICE WORKER (opcional para PWA) =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Aquí se podría registrar un service worker para PWA
        // navigator.serviceWorker.register('/sw.js');
    });
}

// ===== ANALÍTICA (opcional) =====

// Exportar funciones para uso global
window.app = {
    spinWheel,
    checkParticipation,
    loadStatistics,
    shareResult: null,
    downloadComprobante,
    closeModal,
    closeAlreadyParticipatedModal,
    closeErrorModal
};
