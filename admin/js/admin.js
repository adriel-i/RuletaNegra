// ===== VARIABLES GLOBALES =====
let isAuthenticated = false;
let participants = [];
let prizes = [];
let statistics = {};

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', () => {
    // Verificar si ya está autenticado (localStorage)
    const authStatus = localStorage.getItem('admin_authenticated');
    if (authStatus === 'true') {
        showDashboard();
    }
    
    // Configurar event listeners
    setupEventListeners();
});

// ===== CONFIGURACIÓN DE EVENT LISTENERS =====
function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Logout button
    const logoutButton = document.getElementById('logoutButton');
    if (logoutButton) {
        logoutButton.addEventListener('click', handleLogout);
    }
    
    // Tab navigation
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });
    
    // Prize form
    const prizeForm = document.getElementById('prizeForm');
    if (prizeForm) {
        prizeForm.addEventListener('submit', handlePrizeSubmit);
    }
    
    // Action buttons
    setupActionButtons();
    
    // Modal close handlers
    setupModalHandlers();
}

function setupActionButtons() {
    // Refresh participants
    const refreshBtn = document.getElementById('refreshParticipants');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadParticipants);
    }
    
    // Export participants
    const exportBtn = document.getElementById('exportParticipants');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportParticipants);
    }
    
    // Reset participants
    const resetBtn = document.getElementById('resetParticipants');
    if (resetBtn) {
        resetBtn.addEventListener('click', confirmResetParticipants);
    }
    
    // Add prize
    const addPrizeBtn = document.getElementById('addPrize');
    if (addPrizeBtn) {
        addPrizeBtn.addEventListener('click', () => openPrizeModal());
    }
    
    // Probability input real-time update
    const probabilityInput = document.getElementById('prizeProbability');
    if (probabilityInput) {
        probabilityInput.addEventListener('input', updateProbabilityDisplay);
    }
    
    // Icon upload functionality
    const uploadIconBtn = document.getElementById('uploadIconBtn');
    const removeIconBtn = document.getElementById('removeIconBtn');
    const prizeIcon = document.getElementById('prizeIcon');
    
    if (uploadIconBtn) {
        uploadIconBtn.addEventListener('click', () => prizeIcon.click());
    }
    
    if (removeIconBtn) {
        removeIconBtn.addEventListener('click', removeIconPreview);
    }
    
    if (prizeIcon) {
        prizeIcon.addEventListener('change', handleIconUpload);
    }
    
    // Settings buttons
    const changePasswordBtn = document.getElementById('changePasswordBtn');
    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', changeAdminPassword);
    }
    
    const loadStatsBtn = document.getElementById('loadStatsBtn');
    if (loadStatsBtn) {
        loadStatsBtn.addEventListener('click', loadDetailedStats);
    }
    
    const resetSystemBtn = document.getElementById('resetSystemBtn');
    if (resetSystemBtn) {
        resetSystemBtn.addEventListener('click', confirmResetAll);
    }
}

// ===== ICON UPLOAD FUNCTIONS =====
function handleIconUpload(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const iconPreview = document.getElementById('iconPreview');
            iconPreview.innerHTML = `<img src="${e.target.result}" alt="Icon preview">`;
            
            // Show remove button
            const removeIconBtn = document.getElementById('removeIconBtn');
            removeIconBtn.style.display = 'flex';
            
            // Store the image data
            iconPreview.dataset.iconData = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function removeIconPreview() {
    const iconPreview = document.getElementById('iconPreview');
    const prizeIcon = document.getElementById('prizeIcon');
    const removeIconBtn = document.getElementById('removeIconBtn');
    
    // Reset preview
    iconPreview.innerHTML = '<span class="icon-placeholder">📷</span>';
    delete iconPreview.dataset.iconData;
    
    // Reset file input
    prizeIcon.value = '';
    
    // Hide remove button
    removeIconBtn.style.display = 'none';
}

function getIconData() {
    const iconPreview = document.getElementById('iconPreview');
    return iconPreview.dataset.iconData || null;
}

function setupModalHandlers() {
    // Close modals with Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closePrizeModal();
            closeConfirmModal();
        }
    });
    
    // Close modals clicking outside
    ['prizeModal', 'confirmModal'].forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closePrizeModal();
                    closeConfirmModal();
                }
            });
        }
    });
    
    // Modal close buttons
    const closePrizeModalBtn = document.getElementById('closePrizeModalBtn');
    if (closePrizeModalBtn) {
        closePrizeModalBtn.addEventListener('click', closePrizeModal);
    }
    
    const cancelPrizeModalBtn = document.getElementById('cancelPrizeModalBtn');
    if (cancelPrizeModalBtn) {
        cancelPrizeModalBtn.addEventListener('click', closePrizeModal);
    }
    
    const closeConfirmModalBtn = document.getElementById('closeConfirmModalBtn');
    if (closeConfirmModalBtn) {
        closeConfirmModalBtn.addEventListener('click', closeConfirmModal);
    }
    
    const cancelConfirmModalBtn = document.getElementById('cancelConfirmModalBtn');
    if (cancelConfirmModalBtn) {
        cancelConfirmModalBtn.addEventListener('click', closeConfirmModal);
    }
}

// ===== AUTENTICACIÓN =====
async function handleLogin(e) {
    e.preventDefault();
    
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    
    try {
        const response = await fetch('/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            isAuthenticated = true;
            localStorage.setItem('admin_authenticated', 'true');
            showDashboard();
        } else {
            errorDiv.style.display = 'block';
            setTimeout(() => {
                errorDiv.style.display = 'none';
            }, 3000);
        }
    } catch (error) {
        console.error('Login error:', error);
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 3000);
    }
}

function handleLogout() {
    isAuthenticated = false;
    localStorage.removeItem('admin_authenticated');
    showLoginScreen();
}

function showLoginScreen() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    
    // Cargar datos iniciales
    loadAllData();
}

// ===== CARGA DE DATOS =====
async function loadAllData() {
    await Promise.all([
        loadParticipants(),
        loadPrizes(),
        loadStatistics()
    ]);
}

async function loadParticipants() {
    try {
        const response = await fetch('/admin/participantes');
        const data = await response.json();
        
        if (data.success) {
            participants = data.participantes;
            renderParticipantsTable(participants);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading participants:', error);
        showMessage('Error al cargar participantes', 'error');
    }
}

async function loadPrizes() {
    try {
        const response = await fetch('/admin/premios');
        const data = await response.json();
        
        if (data.success) {
            prizes = data.premios;
            renderPrizesTable(prizes);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading prizes:', error);
        showMessage('Error al cargar premios', 'error');
    }
}

async function loadStatistics() {
    try {
        const response = await fetch('/admin/estadisticas');
        const data = await response.json();
        
        if (data.success) {
            statistics = data.estadisticas;
            updateStatisticsDisplay(statistics);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
        showMessage('Error al cargar estadísticas', 'error');
    }
}

// ===== RENDERIZADO DE TABLAS =====
function renderParticipantsTable(participantsList) {
    const tbody = document.getElementById('participantsTableBody');
    tbody.innerHTML = '';
    
    if (participantsList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">No hay participantes registrados</td></tr>';
        return;
    }
    
    participantsList.forEach((participant, index) => {
        const row = document.createElement('tr');
        
        // Crear celdas individualmente
        const idCell = document.createElement('td');
        idCell.textContent = participant.id;
        row.appendChild(idCell);
        
        const ipCell = document.createElement('td');
        ipCell.textContent = participant.ip_address;
        row.appendChild(ipCell);
        
        const prizeCell = document.createElement('td');
        prizeCell.textContent = participant.premio_nombre || 'N/A';
        row.appendChild(prizeCell);
        
        const dateCell = document.createElement('td');
        dateCell.textContent = formatDateTime(participant.fecha_hora);
        row.appendChild(dateCell);
        
        const codeCell = document.createElement('td');
        if (participant.codigo_verificacion) {
            const codeSpan = document.createElement('span');
            codeSpan.style.fontFamily = 'monospace';
            codeSpan.style.fontWeight = 'bold';
            codeSpan.style.backgroundColor = 'rgba(0, 184, 217, 0.2)';
            codeSpan.style.color = '#00B8D9';
            codeSpan.style.border = '1px solid rgba(0, 184, 217, 0.4)';
            codeSpan.style.padding = '2px 6px';
            codeSpan.style.borderRadius = '4px';
            codeSpan.textContent = participant.codigo_verificacion;
            codeCell.appendChild(codeSpan);
            
            // Botón para copiar código
            const copyBtn = document.createElement('button');
            copyBtn.className = 'btn-secondary';
            copyBtn.style.marginLeft = '5px';
            copyBtn.style.padding = '2px 6px';
            copyBtn.style.fontSize = '11px';
            copyBtn.textContent = '📋';
            copyBtn.title = 'Copiar código';
            copyBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(participant.codigo_verificacion).then(() => {
                    showMessage('Código copiado al portapapeles', 'success');
                });
            });
            codeCell.appendChild(copyBtn);
        } else {
            codeCell.textContent = 'N/A';
        }
        row.appendChild(codeCell);
        
        const statusCell = document.createElement('td');
        const statusBadge = document.createElement('span');
        statusBadge.className = `status-badge ${participant.verificado ? 'verified' : 'pending'}`;
        statusBadge.textContent = participant.verificado ? '✅ Verificado' : '⏳ Pendiente';
        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);
        
        const actionsCell = document.createElement('td');
        const verifyBtn = document.createElement('button');
        verifyBtn.className = 'btn-primary';
        verifyBtn.style.padding = '4px 8px';
        verifyBtn.style.fontSize = '12px';
        verifyBtn.textContent = participant.verificado ? '👁️ Ver Detalles' : '✅ Verificar';
        verifyBtn.addEventListener('click', () => verifyParticipant(participant));
        actionsCell.appendChild(verifyBtn);
        row.appendChild(actionsCell);
        
        tbody.appendChild(row);
    });
}

function renderPrizesTable(prizesList) {
    const tbody = document.getElementById('prizesTableBody');
    tbody.innerHTML = '';
    
    if (prizesList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">No hay premios configurados</td></tr>';
        return;
    }
    
    prizesList.forEach(prize => {
        const row = document.createElement('tr');
        
        // Crear celdas individualmente para evitar inline handlers
        const idCell = document.createElement('td');
        idCell.textContent = prize.id;
        row.appendChild(idCell);
        
        const nameCell = document.createElement('td');
        nameCell.textContent = prize.nombre;
        row.appendChild(nameCell);
        
        const probCell = document.createElement('td');
        probCell.textContent = `${(prize.probabilidad * 100).toFixed(1)}%`;
        row.appendChild(probCell);
        
        const colorCell = document.createElement('td');
        const colorPreview = document.createElement('span');
        colorPreview.className = 'color-preview';
        colorPreview.style.backgroundColor = prize.color;
        colorCell.appendChild(colorPreview);
        colorCell.appendChild(document.createTextNode(` ${prize.color}`));
        row.appendChild(colorCell);
        
        const statusCell = document.createElement('td');
        const statusBadge = document.createElement('span');
        statusBadge.className = `status-badge ${prize.activo ? 'active' : 'inactive'}`;
        statusBadge.textContent = prize.activo ? 'Activo' : 'Inactivo';
        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);
        
        const actionsCell = document.createElement('td');
        actionsCell.className = 'table-actions';
        
        // Botón Editar
        const editBtn = document.createElement('button');
        editBtn.className = 'btn-edit';
        editBtn.textContent = 'Editar';
        editBtn.addEventListener('click', () => editPrize(prize.id));
        actionsCell.appendChild(editBtn);
        
        // Botón Toggle
        const toggleBtn = document.createElement('button');
        toggleBtn.className = `btn-toggle ${prize.activo ? '' : 'inactive'}`;
        toggleBtn.textContent = prize.activo ? 'Desactivar' : 'Activar';
        toggleBtn.addEventListener('click', () => togglePrize(prize.id));
        actionsCell.appendChild(toggleBtn);
        
        // Botón Eliminar
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.textContent = 'Eliminar';
        deleteBtn.addEventListener('click', () => deletePrize(prize.id));
        actionsCell.appendChild(deleteBtn);
        
        row.appendChild(actionsCell);
        tbody.appendChild(row);
    });
}

function updateStatisticsDisplay(stats) {
    // Total participantes
    const totalElement = document.getElementById('totalParticipants');
    if (totalElement) {
        totalElement.textContent = stats.totalParticipantes || '0';
    }
    
    // Total premios
    const prizesElement = document.getElementById('totalPrizes');
    if (prizesElement) {
        prizesElement.textContent = prizes.length || '0';
    }
    
    // IPs únicas
    const ipsElement = document.getElementById('uniqueIPs');
    if (ipsElement) {
        ipsElement.textContent = stats.ipsUnicas || '0';
    }
    
    // Tasa de conversión (simulada)
    const conversionElement = document.getElementById('conversionRate');
    if (conversionElement && stats.totalParticipantes > 0) {
        const rate = ((stats.totalParticipantes / (stats.ipsUnicas || 1)) * 100).toFixed(1);
        conversionElement.textContent = `${rate}%`;
    }
}

// ===== MANEJO DE PREMIOS =====
function openPrizeModal(prizeId = null) {
    const modal = document.getElementById('prizeModal');
    const title = document.getElementById('prizeModalTitle');
    const form = document.getElementById('prizeForm');
    
    if (prizeId) {
        // Editar premio existente
        const prize = prizes.find(p => p.id === prizeId);
        if (prize) {
            title.textContent = 'Editar Premio';
            document.getElementById('prizeId').value = prize.id;
            document.getElementById('prizeName').value = prize.nombre;
            document.getElementById('prizeProbability').value = prize.probabilidad;
            document.getElementById('prizeColor').value = prize.color;
            
            // Mostrar icono existente si hay
            if (prize.icono) {
                const iconPreview = document.getElementById('iconPreview');
                iconPreview.innerHTML = `<img src="${prize.icono}" alt="Icon preview">`;
                iconPreview.dataset.iconData = prize.icono;
                
                const removeIconBtn = document.getElementById('removeIconBtn');
                removeIconBtn.style.display = 'flex';
            } else {
                removeIconPreview();
            }
            
            // Actualizar display de probabilidad
            updateProbabilityDisplay(prize.probabilidad);
        }
    } else {
        // Nuevo premio
        title.textContent = 'Agregar Premio';
        form.reset();
        document.getElementById('prizeId').value = '';
        // Actualizar display de probabilidad
        updateProbabilityDisplay(0);
    }
    
    modal.classList.add('show');
}

function closePrizeModal() {
    document.getElementById('prizeModal').classList.remove('show');
    // Limpiar preview del icono
    removeIconPreview();
}

function updateProbabilityDisplay(value) {
    const display = document.getElementById('probabilityDisplay');
    if (display) {
        const percentage = (value * 100).toFixed(1);
        display.textContent = `${percentage}%`;
    }
}

async function handlePrizeSubmit(e) {
    e.preventDefault();
    
    const prizeId = document.getElementById('prizeId').value;
    const prizeData = {
        nombre: document.getElementById('prizeName').value,
        probabilidad: parseFloat(document.getElementById('prizeProbability').value),
        color: document.getElementById('prizeColor').value,
        icono: getIconData()
    };
    
    try {
        let response;
        if (prizeId) {
            // Actualizar premio existente
            response = await fetch(`/admin/premios/${prizeId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Basic ' + btoa('admin:' + getAdminPassword())
                },
                body: JSON.stringify(prizeData)
            });
        } else {
            // Crear nuevo premio
            response = await fetch('/admin/premios', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Basic ' + btoa('admin:' + getAdminPassword())
                },
                body: JSON.stringify(prizeData)
            });
        }
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(prizeId ? 'Premio actualizado correctamente' : 'Premio creado correctamente', 'success');
            closePrizeModal();
            loadPrizes();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error saving prize:', error);
        showMessage('Error al guardar el premio: ' + error.message, 'error');
    }
}

async function editPrize(prizeId) {
    openPrizeModal(prizeId);
}

async function togglePrize(prizeId) {
    const prize = prizes.find(p => p.id === prizeId);
    if (!prize) return;
    
    try {
        const response = await fetch(`/admin/premios/${prizeId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Basic ' + btoa('admin:' + getAdminPassword())
            },
            body: JSON.stringify({
                ...prize,
                activo: !prize.activo
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(`Premio ${prize.activo ? 'desactivado' : 'activado'} correctamente`, 'success');
            loadPrizes();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error toggling prize:', error);
        showMessage('Error al cambiar estado del premio', 'error');
    }
}

async function deletePrize(prizeId) {
    const prize = prizes.find(p => p.id === prizeId);
    if (!prize) return;
    
    confirmAction(
        `¿Estás seguro de eliminar el premio "${prize.nombre}"? Esta acción no se puede deshacer.`,
        async () => {
            try {
                const response = await fetch(`/admin/premios/${prizeId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': 'Basic ' + btoa('admin:' + getAdminPassword())
                    }
                });
                
                const data = await response.json();
                
                if (data.success) {
                    showMessage('Premio eliminado correctamente', 'success');
                    loadPrizes();
                } else {
                    throw new Error(data.message);
                }
            } catch (error) {
                console.error('Error deleting prize:', error);
                showMessage('Error al eliminar el premio: ' + error.message, 'error');
            }
        }
    );
}

// ===== ACCIONES DE PARTICIPANTES =====
function exportParticipants() {
    if (participants.length === 0) {
        showMessage('No hay participantes para exportar', 'warning');
        return;
    }
    
    // Crear CSV
    const headers = ['ID', 'IP Address', 'Premio Ganado', 'Fecha y Hora', 'User Agent'];
    const csvContent = [
        headers.join(','),
        ...participants.map(p => [
            p.id,
            `"${p.ip_address}"`,
            `"${p.premio_nombre || 'N/A'}"`,
            `"${formatDateTime(p.fecha_hora)}"`,
            `"${(p.user_agent || 'N/A').replace(/"/g, '""')}"`
        ].join(','))
    ].join('\n');
    
    // Descargar archivo
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `participantes_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showMessage('Participantes exportados correctamente', 'success');
}

function confirmResetParticipants() {
    confirmAction(
        '¿Estás seguro de reiniciar todos los participantes? Esta acción eliminará permanentemente todos los registros de participación y no se puede deshacer.',
        async () => {
            try {
                const response = await fetch('/admin/participantes', {
                    method: 'DELETE',
                    headers: {
                        'Authorization': 'Basic ' + btoa('admin:' + getAdminPassword())
                    }
                });
                
                const data = await response.json();
                
                if (data.success) {
                    showMessage('Participantes reiniciados correctamente', 'success');
                    loadAllData();
                } else {
                    throw new Error(data.message);
                }
            } catch (error) {
                console.error('Error resetting participants:', error);
                showMessage('Error al reiniciar participantes: ' + error.message, 'error');
            }
        }
    );
}

// ===== CONFIGURACIÓN =====
async function changeAdminPassword() {
    const newPassword = document.getElementById('newPassword').value;
    if (!newPassword) {
        showMessage('Por favor, ingresa una nueva contraseña', 'warning');
        return;
    }
    
    if (newPassword.length < 6) {
        showMessage('La contraseña debe tener al menos 6 caracteres', 'warning');
        return;
    }
    
    // Pedir contraseña actual para verificar
    const currentPassword = prompt('Ingresa tu contraseña actual para confirmar el cambio:');
    if (!currentPassword) {
        showMessage('Operación cancelada', 'warning');
        return;
    }
    
    try {
        const response = await fetch('/admin/password', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Basic ' + btoa('admin:' + getAdminPassword())
            },
            body: JSON.stringify({
                currentPassword: currentPassword,
                newPassword: newPassword
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('Contraseña actualizada correctamente', 'success');
            document.getElementById('newPassword').value = '';
            // Actualizar la contraseña en memoria
            localStorage.removeItem('admin_authenticated');
            showLoginScreen();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error al cambiar contraseña:', error);
        showMessage('Error al cambiar contraseña: ' + error.message, 'error');
    }
}

async function loadDetailedStats() {
    await loadStatistics();
    showMessage('Estadísticas actualizadas', 'success');
}

function confirmResetAll() {
    confirmAction(
        '¿Estás seguro de reiniciar el sistema completo? Esta acción eliminará todos los datos (participantes, premios, etc.) y no se puede deshacer.',
        async () => {
            showMessage('Función de reinicio completo no implementada en esta versión', 'warning');
        }
    );
}

// ===== UTILIDADES =====
function switchTab(tabName) {
    // Actualizar botones
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Actualizar contenido
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}Tab`).classList.add('active');
}

function confirmAction(message, onConfirm) {
    const modal = document.getElementById('confirmModal');
    const messageElement = document.getElementById('confirmMessage');
    const confirmButton = document.getElementById('confirmButton');
    
    messageElement.textContent = message;
    
    // Remover event listeners anteriores
    const newConfirmButton = confirmButton.cloneNode(true);
    confirmButton.parentNode.replaceChild(newConfirmButton, confirmButton);
    
    // Agregar nuevo event listener
    newConfirmButton.addEventListener('click', () => {
        onConfirm();
        closeConfirmModal();
    });
    
    modal.classList.add('show');
}

function closeConfirmModal() {
    document.getElementById('confirmModal').classList.remove('show');
}

async function verifyParticipant(participant) {
    try {
        const response = await fetch('/admin/verificar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Basic ' + btoa('admin:' + getAdminPassword())
            },
            body: JSON.stringify({
                participacionId: participant.id,
                codigoVerificacion: participant.codigo_verificacion
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(`✅ Participante #${participant.id} verificado exitosamente`, 'success');
            
            // Actualizar la tabla para mostrar el nuevo estado
            loadParticipants();
            
            // Mostrar detalles del participante verificado
            showParticipantDetails(data.participante);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error al verificar participante:', error);
        showMessage('Error al verificar participante: ' + error.message, 'error');
    }
}

function showParticipantDetails(participant) {
    const details = `
📋 DETALLES DEL PARTICIPANTE VERIFICADO
═══════════════════════════════════════════════════════════════════════
🆔 ID: ${participant.id}
🎁 Premio: ${participant.premio_nombre}
📅 Fecha: ${formatDateTime(participant.fecha_hora)}
🌐 IP: ${participant.ip_address}
🔐 Código: ${participant.codigo_verificacion}
✅ Estado: VERIFICADO
═══════════════════════════════════════════════════════════════════════
    `;
    
    alert(details);
}

function showMessage(text, type = 'success') {
    const container = document.getElementById('messageContainer');
    const message = document.createElement('div');
    message.className = `message ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️'
    };
    
    message.innerHTML = `
        <span class="message-icon">${icons[type]}</span>
        <div class="message-content">
            <div class="message-text">${text}</div>
        </div>
    `;
    
    container.appendChild(message);
    
    // Auto-remover después de 5 segundos
    setTimeout(() => {
        message.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 300);
    }, 5000);
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function truncateString(str, maxLength) {
    if (str.length <= maxLength) return str;
    return str.substring(0, maxLength) + '...';
}

function getAdminPassword() {
    // En producción, esto debería manejarse de forma más segura
    return 'admin123'; // Debería coincidir con .env
}

// Exportar funciones para uso global
window.admin = {
    editPrize,
    togglePrize,
    deletePrize,
    changeAdminPassword,
    loadDetailedStats,
    confirmResetAll
};
