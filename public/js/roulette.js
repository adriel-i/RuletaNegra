class RouletteWheel {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.prizes = [];
        this.currentRotation = 0;
        this.isSpinning = false;
        this.spinDuration = 4000; // 4 segundos
        this.spinDeceleration = 0.95;
        
        // Configuración visual
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
        this.radius = Math.min(this.centerX, this.centerY) - 20;
        
        // Colores por defecto estilo Gorra Negra
        this.defaultColors = [
            '#000000', '#111111', '#1A1A1A', '#2A2A2A',
            '#00B8D9', '#00E5FF', '#00ACC1', '#333333'
        ];
        
        // Iconos de tatuajes para premios
        this.tattooIcons = ['💀', '🌹', '🗡️', '🐉', '⚔️', '🎭', '🦅', '⚡'];
        
        // Cache de imágenes precargadas
        this.imageCache = new Map();
        
        this.init();
    }
    
    init() {
        // Ajustar canvas para alta densidad de píxeles
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
        
        // Recalcular centro y radio
        this.centerX = rect.width / 2;
        this.centerY = rect.height / 2;
        this.radius = Math.min(this.centerX, this.centerY) - 20;
        
        this.draw();
    }
    
    setPrizes(prizes) {
        this.prizes = prizes;
        this.draw();
    }
    
    draw() {
        // Limpiar canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.prizes.length === 0) {
            this.drawEmptyWheel();
            return;
        }
        
        const anglePerPrize = (2 * Math.PI) / this.prizes.length;
        
        // Dibujar cada sección
        this.prizes.forEach((prize, index) => {
            const startAngle = index * anglePerPrize + this.currentRotation;
            const endAngle = startAngle + anglePerPrize;
            
            // Dibujar sección
            this.ctx.beginPath();
            this.ctx.moveTo(this.centerX, this.centerY);
            this.ctx.arc(this.centerX, this.centerY, this.radius, startAngle, endAngle);
            this.ctx.closePath();
            
            // Color de la sección
            this.ctx.fillStyle = prize.color || this.defaultColors[index % this.defaultColors.length];
            this.ctx.fill();
            
            // Borde neón de la sección
            this.ctx.strokeStyle = '#00B8D9';
            this.ctx.lineWidth = 2;
            this.ctx.shadowColor = '#00B8D9';
            this.ctx.shadowBlur = 10;
            this.ctx.stroke();
            this.ctx.shadowBlur = 0;
            
            // Dibujar icono de tatuaje del premio
            this.drawTattooIcon(prize, startAngle, endAngle, anglePerPrize, index);
        });
        
        // Dibujar círculo central
        this.drawCenterCircle();
        
        // Dibujar borde exterior
        this.drawOuterBorder();
    }
    
    drawEmptyWheel() {
        // Dibujar ruleta vacía con mensaje
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#f0f0f0';
        this.ctx.fill();
        this.ctx.strokeStyle = '#ddd';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
        
        // Mensaje
        this.ctx.fillStyle = '#666';
        this.ctx.font = 'bold 16px Poppins';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('Cargando premios...', this.centerX, this.centerY);
        
        this.drawCenterCircle();
        this.drawOuterBorder();
    }
    
    drawText(text, startAngle, endAngle, anglePerPrize) {
        this.ctx.save();
        
        // Calcular ángulo medio del texto
        const textAngle = startAngle + anglePerPrize / 2;
        
        // Posicionar texto
        const textRadius = this.radius * 0.65;
        const x = this.centerX + Math.cos(textAngle) * textRadius;
        const y = this.centerY + Math.sin(textAngle) * textRadius;
        
        // Rotar texto para que quede derecho
        this.ctx.translate(x, y);
        this.ctx.rotate(textAngle + Math.PI / 2);
        
        // Configurar texto
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 14px Poppins';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        // Agregar sombra al texto para mejor legibilidad
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        this.ctx.shadowBlur = 4;
        this.ctx.shadowOffsetX = 1;
        this.ctx.shadowOffsetY = 1;
        
        // Truncar texto si es muy largo
        const maxLength = 15;
        const displayText = text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
        
        this.ctx.fillText(displayText, 0, 0);
        
        this.ctx.restore();
    }
    
    drawTattooIcon(prize, startAngle, endAngle, anglePerPrize, index) {
        // Calcular posición del icono
        const middleAngle = startAngle + anglePerPrize / 2;
        const iconRadius = this.radius * 0.7;
        const x = this.centerX + Math.cos(middleAngle) * iconRadius;
        const y = this.centerY + Math.sin(middleAngle) * iconRadius;
        
        this.ctx.save();
        this.ctx.translate(x, y);
        
        // Verificar si el premio tiene una imagen personalizada
        if (prize.icono) {
            // Forzar carga inmediata de la imagen
            this.preloadImage(prize.icono);
            
            // Dibujar imagen si está en cache
            if (this.imageCache.has(prize.icono)) {
                const img = this.imageCache.get(prize.icono);
                this.drawImageWithEffects(img);
            } else {
                // Usar emoji temporalmente mientras carga la imagen
                const icon = this.tattooIcons[index % this.tattooIcons.length];
                this.drawEmojiIcon(icon);
            }
        } else {
            // Usar icono de tatuaje según el índice
            const icon = this.tattooIcons[index % this.tattooIcons.length];
            this.drawEmojiIcon(icon);
        }
        
        this.ctx.restore();
    }
    
    preloadImage(imageData) {
        if (this.imageCache.has(imageData)) {
            return;
        }
        
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = () => {
            this.imageCache.set(imageData, img);
            // Redibujar la ruleta para mostrar la imagen cargada
            this.draw();
        };
        
        img.onerror = () => {
            console.warn('Error al cargar imagen, usando emoji fallback');
        };
        
        img.src = imageData;
    }
    
    async drawPrizeImage(imageData) {
        // Verificar si la imagen ya está en cache
        if (this.imageCache.has(imageData)) {
            const img = this.imageCache.get(imageData);
            this.drawImageWithEffects(img);
            return;
        }
        
        // Cargar y cachear la imagen
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        return new Promise((resolve) => {
            img.onload = () => {
                this.imageCache.set(imageData, img);
                this.drawImageWithEffects(img);
                resolve();
            };
            
            img.onerror = () => {
                console.warn('Error al cargar imagen, usando emoji fallback');
                const fallbackIcon = this.tattooIcons[0];
                this.drawEmojiIcon(fallbackIcon);
                resolve();
            };
            
            img.src = imageData;
        });
    }
    
    drawImageWithEffects(img) {
        // Dibujar imagen completa sin bordes
        this.ctx.save();
        
        // Dibujar imagen completa sin recortes ni bordes
        this.ctx.drawImage(img, -25, -25, 50, 50);
        
        this.ctx.restore();
    }
    
    drawEmojiIcon(icon) {
        // Configurar icono emoji
        this.ctx.fillStyle = '#00B8D9';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        // Agregar efecto neón al icono
        this.ctx.shadowColor = '#00B8D9';
        this.ctx.shadowBlur = 15;
        
        this.ctx.fillText(icon, 0, 0);
    }
    
    drawCenterCircle() {
        // Círculo central estilo Gorra Negra
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, 35, 0, 2 * Math.PI);
        
        // Gradiente oscuro con borde neón
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, 35
        );
        gradient.addColorStop(0, '#1A1A1A');
        gradient.addColorStop(1, '#000000');
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        
        // Borde neón
        this.ctx.strokeStyle = '#00B8D9';
        this.ctx.lineWidth = 3;
        this.ctx.shadowColor = '#00B8D9';
        this.ctx.shadowBlur = 20;
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
        
        // Punto central con efecto neón
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, 10, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#00B8D9';
        this.ctx.shadowColor = '#00B8D9';
        this.ctx.shadowBlur = 15;
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
    }
    
    drawOuterBorder() {
        // Borde exterior con efecto neón Gorra Negra
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius + 8, 0, 2 * Math.PI);
        
        // Gradiente para el borde
        const gradient = this.ctx.createLinearGradient(
            this.centerX - this.radius, this.centerY,
            this.centerX + this.radius, this.centerY
        );
        gradient.addColorStop(0, '#00B8D9');
        gradient.addColorStop(0.5, '#00E5FF');
        gradient.addColorStop(1, '#00B8D9');
        
        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = 4;
        this.ctx.shadowColor = '#00B8D9';
        this.ctx.shadowBlur = 20;
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
    }
    
    spin(targetPrizeIndex) {
        if (this.isSpinning) return Promise.reject(new Error('La ruleta ya está girando'));
        
        return new Promise((resolve) => {
            this.isSpinning = true;
            
            const anglePerPrize = (2 * Math.PI) / this.prizes.length;
            const targetAngle = targetPrizeIndex * anglePerPrize + anglePerPrize / 2;
            
            // Calcular rotación final (múltiples vueltas + ángulo objetivo)
            const fullRotations = 5; // 5 vueltas completas
            const finalRotation = fullRotations * 2 * Math.PI + (2 * Math.PI - targetAngle);
            
            // Animación de giro
            const startTime = Date.now();
            const startRotation = this.currentRotation;
            
            const animate = () => {
                const currentTime = Date.now();
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / this.spinDuration, 1);
                
                // Easing function para desaceleración suave
                const easeOut = 1 - Math.pow(1 - progress, 3);
                
                this.currentRotation = startRotation + (finalRotation * easeOut);
                this.draw();
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    this.isSpinning = false;
                    resolve(targetPrizeIndex);
                }
            };
            
            animate();
        });
    }
    
    // Método para obtener el premio en la posición actual (útil para debugging)
    getCurrentPrizeIndex() {
        if (this.prizes.length === 0) return -1;
        
        const anglePerPrize = (2 * Math.PI) / this.prizes.length;
        const normalizedRotation = ((this.currentRotation % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        const adjustedRotation = (2 * Math.PI - normalizedRotation + Math.PI / 2) % (2 * Math.PI);
        
        return Math.floor(adjustedRotation / anglePerPrize) % this.prizes.length;
    }
    
    // Resetear la ruleta
    reset() {
        this.currentRotation = 0;
        this.isSpinning = false;
        this.draw();
    }
    
    // Actualizar tamaño del canvas (responsive)
    resize() {
        this.init();
    }
}

// Exportar para uso global
window.RouletteWheel = RouletteWheel;
