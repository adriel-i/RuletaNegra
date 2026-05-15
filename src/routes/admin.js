const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const crypto = require('crypto');
const path = require('path');
require('dotenv').config();

const router = express.Router();
const dbPath = process.env.DB_PATH || './src/database/ruleta.db';

// Función para obtener conexión a la base de datos
function getDB() {
    return new sqlite3.Database(dbPath);
}

// Middleware de autenticación básica
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Basic ')) {
        res.setHeader('WWW-Authenticate', 'Basic realm="Admin Panel"');
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }
    
    const base64Credentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
    const [username, password] = credentials.split(':');
    
    // Autenticación simple (en producción usar sistema más robusto)
    if (username === 'admin' && password === process.env.ADMIN_PASSWORD) {
        next();
    } else {
        res.status(401).json({
            success: false,
            message: 'Invalid credentials'
        });
    }
};

// POST /admin/login - Login endpoint
router.post('/login', (req, res) => {
    const { password } = req.body;
    
    const db = getDB();
    
    // Verificar si hay contraseña personalizada en la base de datos
    db.get("SELECT password FROM admin_settings WHERE id = 1", (err, row) => {
        if (err) {
            console.error('Error al verificar contraseña:', err);
            // Fallback a contraseña por defecto
            if (password === process.env.ADMIN_PASSWORD) {
                res.json({
                    success: true,
                    message: 'Login successful'
                });
            } else {
                res.status(401).json({
                    success: false,
                    message: 'Invalid password'
                });
            }
            db.close();
            return;
        }
        
        const storedPassword = row ? row.password : process.env.ADMIN_PASSWORD;
        
        if (password === storedPassword) {
            res.json({
                success: true,
                message: 'Login successful'
            });
        } else {
            res.status(401).json({
                success: false,
                message: 'Invalid password'
            });
        }
        
        db.close();
    });
});

// PUT /admin/password - Cambiar contraseña del admin (protegido)
router.put('/password', authMiddleware, (req, res) => {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
        return res.status(400).json({
            success: false,
            message: 'Se requieren contraseña actual y nueva'
        });
    }
    
    if (newPassword.length < 6) {
        return res.status(400).json({
            success: false,
            message: 'La nueva contraseña debe tener al menos 6 caracteres'
        });
    }
    
    const db = getDB();
    
    // Verificar contraseña actual
    db.get("SELECT password FROM admin_settings WHERE id = 1", (err, row) => {
        if (err) {
            console.error('Error al verificar contraseña:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al verificar contraseña'
            });
        }
        
        const storedPassword = row ? row.password : process.env.ADMIN_PASSWORD;
        
        if (currentPassword !== storedPassword) {
            db.close();
            return res.status(401).json({
                success: false,
                message: 'La contraseña actual es incorrecta'
            });
        }
        
        // Actualizar contraseña
        const query = `
            INSERT INTO admin_settings (id, password)
            VALUES (1, ?)
            ON CONFLICT(id) DO UPDATE SET password = ?
        `;
        
        db.run(query, [newPassword, newPassword], function(err) {
            if (err) {
                console.error('Error al actualizar contraseña:', err);
                db.close();
                return res.status(500).json({
                    success: false,
                    message: 'Error al actualizar contraseña'
                });
            }
            
            res.json({
                success: true,
                message: 'Contraseña actualizada correctamente'
            });
            
            db.close();
        });
    });
});

// GET /admin/participantes - Obtener todos los participantes (protegido)
router.get('/participantes', authMiddleware, (req, res) => {
    const db = getDB();
    
    const query = `
        SELECT pa.id, pa.ip_address, pa.premio_nombre, pa.fecha_hora, pa.user_agent, 
               pa.codigo_verificacion, pa.verificado, p.nombre as premio_configurado
        FROM participantes pa
        LEFT JOIN premios p ON pa.premio_ganado_id = p.id
        ORDER BY pa.fecha_hora DESC
    `;
    
    db.all(query, (err, rows) => {
        if (err) {
            console.error('Error al obtener participantes:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al obtener participantes'
            });
        }
        
        res.json({
            success: true,
            participantes: rows
        });
        
        db.close();
    });
});

// GET /admin/premios - Obtener configuración de premios (protegido)
router.get('/premios', authMiddleware, (req, res) => {
    const db = getDB();
    
    db.all("SELECT * FROM premios ORDER BY probabilidad DESC", (err, rows) => {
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

// PUT /admin/premios/:id - Actualizar premio (protegido)
router.put('/premios/:id', authMiddleware, (req, res) => {
    const db = getDB();
    const { id } = req.params;
    const { nombre, probabilidad, color, icono, activo } = req.body;
    
    // Validar que la probabilidad total no exceda 1
    db.get("SELECT SUM(probabilidad) as total FROM premios WHERE id != ?", [id], (err, row) => {
        if (err) {
            console.error('Error al verificar probabilidades:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al verificar probabilidades'
            });
        }
        
        const nuevaProbabilidadTotal = (row.total || 0) + probabilidad;
        
        if (nuevaProbabilidadTotal > 1.01) { // Pequeña tolerancia
            return res.status(400).json({
                success: false,
                message: 'La suma de probabilidades no puede exceder 100%'
            });
        }
        
        const query = "UPDATE premios SET nombre = ?, probabilidad = ?, color = ?, icono = ?, activo = ? WHERE id = ?";
        db.run(query, [nombre, probabilidad, color, icono, activo, id], function(err) {
            if (err) {
                console.error('Error al actualizar premio:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error al actualizar premio'
                });
            }
            
            res.json({
                success: true,
                message: 'Premio actualizado correctamente'
            });
            
            db.close();
        });
    });
});

// POST /admin/premios - Crear nuevo premio (protegido)
router.post('/premios', authMiddleware, (req, res) => {
    const db = getDB();
    const { nombre, probabilidad, color, icono } = req.body;
    
    // Validar que la probabilidad total no exceda 1
    db.get("SELECT SUM(probabilidad) as total FROM premios", (err, row) => {
        if (err) {
            console.error('Error al verificar probabilidades:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al verificar probabilidades'
            });
        }
        
        const nuevaProbabilidadTotal = (row.total || 0) + probabilidad;
        
        if (nuevaProbabilidadTotal > 1.01) { // Pequeña tolerancia
            return res.status(400).json({
                success: false,
                message: 'La suma de probabilidades no puede exceder 100%'
            });
        }
        
        const query = "INSERT INTO premios (nombre, probabilidad, color, icono) VALUES (?, ?, ?, ?)";
        db.run(query, [nombre, probabilidad, color, icono], function(err) {
            if (err) {
                console.error('Error al crear premio:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error al crear premio'
                });
            }
            
            res.json({
                success: true,
                message: 'Premio creado correctamente',
                premioId: this.lastID
            });
            
            db.close();
        });
    });
});

// DELETE /admin/premios/:id - Eliminar premio (protegido)
router.delete('/premios/:id', authMiddleware, (req, res) => {
    const db = getDB();
    const { id } = req.params;
    
    // Verificar si el premio tiene participantes asociados
    db.get("SELECT COUNT(*) as count FROM participantes WHERE premio_ganado_id = ?", [id], (err, row) => {
        if (err) {
            console.error('Error al verificar participantes del premio:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al verificar participantes del premio'
            });
        }
        
        if (row.count > 0) {
            return res.status(400).json({
                success: false,
                message: 'No se puede eliminar un premio que ya ha sido entregado'
            });
        }
        
        const query = "DELETE FROM premios WHERE id = ?";
        db.run(query, [id], function(err) {
            if (err) {
                console.error('Error al eliminar premio:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error al eliminar premio'
                });
            }
            
            res.json({
                success: true,
                message: 'Premio eliminado correctamente'
            });
            
            db.close();
        });
    });
});

// DELETE /admin/participantes - Reiniciar todos los participantes (protegido)
router.delete('/participantes', authMiddleware, (req, res) => {
    const db = getDB();
    
    db.run("DELETE FROM participantes", function(err) {
        if (err) {
            console.error('Error al reiniciar participantes:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al reiniciar participantes'
            });
        }
        
        res.json({
            success: true,
            message: `Se eliminaron ${this.changes} participantes`
        });
        
        db.close();
    });
});

// GET /admin/estadisticas - Estadísticas detalladas (protegido)
router.get('/estadisticas', authMiddleware, (req, res) => {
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
        
        // Participaciones por hora
        db.all(`
            SELECT 
                strftime('%H', fecha_hora) as hora,
                COUNT(*) as cantidad
            FROM participantes
            GROUP BY strftime('%H', fecha_hora)
            ORDER BY hora
        `, (err, rows) => {
            if (err) {
                console.error('Error al obtener participaciones por hora:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error al obtener estadísticas'
                });
            }
            
            stats.participacionesPorHora = rows;
            
            // Premios más ganados
            db.all(`
                SELECT premio_nombre, COUNT(*) as cantidad
                FROM participantes
                WHERE premio_nombre IS NOT NULL
                GROUP BY premio_nombre
                ORDER BY cantidad DESC
            `, (err, rows) => {
                if (err) {
                    console.error('Error al obtener premios más ganados:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error al obtener estadísticas'
                    });
                }
                
                stats.premiosMasGanados = rows;
                
                // IPs únicas
                db.get("SELECT COUNT(DISTINCT ip_address) as unique_ips FROM participantes", (err, row) => {
                    if (err) {
                        console.error('Error al obtener IPs únicas:', err);
                        return res.status(500).json({
                            success: false,
                            message: 'Error al obtener estadísticas'
                        });
                    }
                    
                    stats.ipsUnicas = row.unique_ips;
                    
                    res.json({
                        success: true,
                        estadisticas: stats
                    });
                    
                    db.close();
                });
            });
        });
    });
});

// POST /admin/verificar - Verificar participante
router.post('/verificar', authMiddleware, (req, res) => {
    const { participacionId, codigoVerificacion } = req.body;
    
    if (!participacionId || !codigoVerificacion) {
        return res.status(400).json({
            success: false,
            message: 'Se requiere ID de participación y código de verificación'
        });
    }
    
    const db = getDB();
    
    const query = "SELECT * FROM participantes WHERE id = ? AND codigo_verificacion = ?";
    db.get(query, [participacionId, codigoVerificacion], (err, participant) => {
        if (err) {
            console.error('Error al verificar participante:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al verificar participante'
            });
        }
        
        if (!participant) {
            return res.status(404).json({
                success: false,
                message: 'Participante no encontrado o código inválido'
            });
        }
        
        // Marcar como verificado si no lo está
        if (!participant.verificado) {
            const updateQuery = "UPDATE participantes SET verificado = 1 WHERE id = ?";
            db.run(updateQuery, [participacionId], (err) => {
                if (err) {
                    console.error('Error al actualizar estado de verificación:', err);
                }
            });
        }
        
        res.json({
            success: true,
            message: 'Participante verificado exitosamente',
            participante: {
                ...participant,
                verificado: true
            }
        });
        
        db.close();
    });
});

// GET /admin/verificar/:codigo - Verificar por código
router.get('/verificar/:codigo', authMiddleware, (req, res) => {
    const { codigo } = req.params;
    
    if (!codigo) {
        return res.status(400).json({
            success: false,
            message: 'Se requiere código de verificación'
        });
    }
    
    const db = getDB();
    
    const query = "SELECT * FROM participantes WHERE codigo_verificacion = ?";
    db.get(query, [codigo], (err, participant) => {
        if (err) {
            console.error('Error al buscar participante:', err);
            return res.status(500).json({
                success: false,
                message: 'Error al buscar participante'
            });
        }
        
        if (!participant) {
            return res.status(404).json({
                success: false,
                message: 'Código de verificación no encontrado'
            });
        }
        
        res.json({
            success: true,
            participante: participant
        });
        
        db.close();
    });
});

module.exports = router;
