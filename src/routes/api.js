const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const { generarCodigoVerificacion, generarTextoQR } = require('../utils/codigoGenerator');
require('dotenv').config();

const router = express.Router();
const dbPath = process.env.DB_PATH || './src/database/ruleta.db';

// Función para obtener conexión a la base de datos
function getDB() {
    return new sqlite3.Database(dbPath);
}

// Función para obtener la IP real del cliente
const getClientIP = (req) => {
    // Verificar headers de proxy primero
    const forwarded = req.get('X-Forwarded-For');
    if (forwarded) {
        // X-Forwarded-For puede tener múltiples IPs, la primera es la del cliente real
        return forwarded.split(',')[0].trim();
    }
    
    const realIP = req.get('X-Real-IP');
    if (realIP) {
        return realIP;
    }
    
    // Fallback a IP directa
    let ip = req.ip || req.connection.remoteAddress || 'unknown';
    
    // Convertir IPv6 localhost a IPv4
    if (ip === '::1' || ip === '::ffff:127.0.0.1') {
        ip = '127.0.0.1';
    }
    
    // Remover prefijo IPv6 si existe
    if (ip.startsWith('::ffff:')) {
        ip = ip.substring(7);
    }
    
    return ip;
};

// Middleware para obtener fingerprint del cliente
const getFingerprint = (req) => {
    const userAgent = req.get('User-Agent') || '';
    const acceptLanguage = req.get('Accept-Language') || '';
    const acceptEncoding = req.get('Accept-Encoding') || '';
    const ip = getClientIP(req);
    
    // Crear fingerprint básico
    const fingerprint = crypto.createHash('sha256')
        .update(userAgent + acceptLanguage + acceptEncoding + ip)
        .digest('hex');
    
    return fingerprint;
};

// GET /api/premios - Obtener lista de premios
router.get('/premios', (req, res) => {
    const db = getDB();
    
    db.all("SELECT id, nombre, probabilidad, color, icono FROM premios WHERE activo = 1 ORDER BY probabilidad DESC", (err, rows) => {
        if (err) {
            console.error('Error al obtener premios:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al obtener premios'
            });
        }
        
                
        res.json({
            success: true,
            premios: rows
        });
        
        db.close();
    });
});

// GET /api/verificar - Verificar si el usuario ya participó
router.get('/verificar', (req, res) => {
    // MODO PRUEBA: Siempre permitir participación
    // TODO: Re-habilitar verificación para producción
    console.log('MODO PRUEBA: Permitiendo participación ilimitada');
    
    res.json({
        success: true,
        yaParticipo: false,
        message: 'Puedes participar (modo prueba)'
    });
});

// POST /api/girar - Girar la ruleta
router.post('/girar', (req, res) => {
    const db = getDB();
    const ip = getClientIP(req);
    const fingerprint = getFingerprint(req);
    const cookieId = req.cookies[process.env.COOKIE_NAME] || null;
    
    // MODO PRUEBA: Deshabilitar verificación de participación previa
    // TODO: Re-habilitar para producción
    console.log('MODO PRUEBA: Permitiendo múltiples giros para testing');
    
    // Obtener premios activos
    db.all("SELECT id, nombre, probabilidad FROM premios WHERE activo = 1", (err, premios) => {
        if (err) {
            console.error('Error al obtener premios:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al obtener premios'
            });
        }
        
        if (premios.length === 0) {
            return res.status(500).json({
                success: false,
                message: 'No hay premios disponibles'
            });
        }
        
        // Calcular premio ganado basado en probabilidades
        const random = Math.random();
        let acumulado = 0;
        let premioGanado = null;
        
        // Validar y normalizar probabilidades si es necesario
        const totalProbabilidad = premios.reduce((sum, premio) => sum + premio.probabilidad, 0);
        
        if (totalProbabilidad > 1.0) {
            console.warn(`Advertencia: La suma de probabilidades (${(totalProbabilidad * 100).toFixed(1)}%) excede 100%. Normalizando...`);
            // Normalizar probabilidades
            premios.forEach(premio => {
                premio.probabilidadNormalizada = premio.probabilidad / totalProbabilidad;
            });
        }
        
        for (const premio of premios) {
            const probabilidad = premio.probabilidadNormalizada || premio.probabilidad;
            acumulado += probabilidad;
            if (random <= acumulado) {
                premioGanado = premio;
                break;
            }
        }
        
        if (!premioGanado) {
            premioGanado = premios[premios.length - 1]; // Último premio como fallback
        }
        
        // Generar nuevo cookie ID si no existe
        const newCookieId = cookieId || uuidv4();
        
        // Generar código de verificación único
        const codigoVerificacion = generarCodigoVerificacion();
        
        // Guardar participación con código de verificación
        const insertQuery = "INSERT INTO participantes (ip_address, fingerprint, cookie_id, premio_ganado_id, premio_nombre, user_agent, codigo_verificacion, fecha_hora) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))";
        const userAgent = req.get('User-Agent') || '';
        
        db.run(insertQuery, [ip, fingerprint, newCookieId, premioGanado.id, premioGanado.nombre, userAgent, codigoVerificacion], function(err) {
            if (err) {
                console.error('Error al guardar participación:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error al guardar participación'
                });
            }
            
            // Establecer cookie
            res.cookie(process.env.COOKIE_NAME, newCookieId, {
                maxAge: parseInt(process.env.COOKIE_MAX_AGE) || 86400000, // 24 horas
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict'
            });
            
            res.json({
                success: true,
                premio: {
                    id: premioGanado.id,
                    nombre: premioGanado.nombre,
                    color: null // Se puede obtener de la tabla premios si se necesita
                },
                participacionId: this.lastID,
                codigoVerificacion: codigoVerificacion,
                fecha: new Date().toISOString()
            });
            
            db.close();
        });
    });
});

// GET /api/estadisticas - Obtener estadísticas públicas
router.get('/estadisticas', (req, res) => {
    const db = getDB();
    
    const stats = {};
    
    // Total de participantes
    db.get("SELECT COUNT(*) as total FROM participantes", (err, row) => {
        if (err) {
            console.error('Error al obtener estadísticas:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas'
            });
        }
        
        stats.totalParticipantes = row.total;
        
        // Premios entregados
        db.all(`
            SELECT p.nombre, COUNT(*) as cantidad 
            FROM participantes pa 
            JOIN premios p ON pa.premio_ganado_id = p.id 
            GROUP BY p.id, p.nombre 
            ORDER BY cantidad DESC
        `, (err, rows) => {
            if (err) {
                console.error('Error al obtener premios entregados:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error al obtener estadísticas'
                });
            }
            
            stats.premiosEntregados = rows;
            
            res.json({
                success: true,
                estadisticas: stats
            });
            
            db.close();
        });
    });
});

module.exports = router;
