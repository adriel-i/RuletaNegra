const crypto = require('crypto');

/**
 * Genera un código de verificación único y seguro
 * @returns {string} Código de 8 caracteres alfanumérico
 */
function generarCodigoVerificacion() {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codigo = '';
    
    // Generar código de 8 caracteres
    for (let i = 0; i < 8; i++) {
        const randomIndex = crypto.randomInt(0, caracteres.length);
        codigo += caracteres[randomIndex];
    }
    
    // Agregar timestamp hash para mayor unicidad
    const timestamp = Date.now().toString();
    const hash = crypto.createHash('sha256')
        .update(codigo + timestamp)
        .digest('hex')
        .substring(0, 4)
        .toUpperCase();
    
    return codigo + hash;
}

/**
 * Genera un código QR para el premio
 * @param {string} codigoVerificacion - Código de verificación
 * @param {string} premioNombre - Nombre del premio
 * @param {string} fecha - Fecha del premio
 * @returns {string} Texto para generar código QR
 */
function generarTextoQR(codigoVerificacion, premioNombre, fecha) {
    return `RULETA VIRTUAL - PREMIO VERIFICADO\n` +
           `Código: ${codigoVerificacion}\n` +
           `Premio: ${premioNombre}\n` +
           `Fecha: ${fecha}\n` +
           `Verificar en: ${process.env.WEBSITE_URL || 'http://localhost:3000/verify'}`;
}

module.exports = {
    generarCodigoVerificacion,
    generarTextoQR
};
