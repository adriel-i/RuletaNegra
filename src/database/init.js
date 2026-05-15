const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const dbPath = process.env.DB_PATH || './src/database/ruleta.db';

// Crear la base de datos y las tablas
function initDatabase() {
    const db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('Error al abrir la base de datos:', err.message);
            return;
        }
        console.log('Conectado a la base de datos SQLite.');
    });

    // Crear tabla de premios
    db.run(`CREATE TABLE IF NOT EXISTS premios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        probabilidad REAL NOT NULL,
        color TEXT NOT NULL,
        icono TEXT,
        activo BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Error al crear tabla premios:', err.message);
        } else {
            console.log('Tabla premios creada o ya existe.');
        }
    });

    // Agregar columna icono a tabla premios si no existe (migración)
    db.run("ALTER TABLE premios ADD COLUMN icono TEXT", (err) => {
        if (err && !err.message.includes('duplicate column name')) {
            console.error('Error al agregar columna icono:', err.message);
        } else if (!err) {
            console.log('Columna icono agregada correctamente.');
        }
    });
    
    // Crear tabla de configuración del admin
    db.run(`CREATE TABLE IF NOT EXISTS admin_settings (
        id INTEGER PRIMARY KEY,
        password TEXT NOT NULL,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Error al crear tabla admin_settings:', err.message);
        } else {
            console.log('Tabla admin_settings creada o ya existe.');
        }
    });
    
    // MODO PRUEBA: Eliminar tabla participantes para permitir múltiples giros
    // TODO: Re-habilitar restricción UNIQUE para producción
    console.log('MODO PRUEBA: Eliminando restricción UNIQUE de participantes');
    
    // Eliminar tabla si existe para recrearla sin restricción
    db.run("DROP TABLE IF EXISTS participantes", (err) => {
        if (err) {
            console.error('Error al eliminar tabla participantes:', err.message);
        } else {
            console.log('Tabla participantes eliminada para modo prueba.');
        }
        
        // Crear tabla de participantes sin restricción UNIQUE
        db.run(`CREATE TABLE participantes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ip_address TEXT NOT NULL,
            fingerprint TEXT NOT NULL,
            cookie_id TEXT,
            premio_ganado_id INTEGER,
            premio_nombre TEXT,
            fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
            user_agent TEXT,
            codigo_verificacion TEXT UNIQUE,
            verificado BOOLEAN DEFAULT 0,
            FOREIGN KEY (premio_ganado_id) REFERENCES premios (id)
        )`, (err) => {
            if (err) {
                console.error('Error al crear tabla participantes:', err.message);
            } else {
                console.log('Tabla participantes creada sin restricción UNIQUE (modo prueba).');
            }
        });
    });

    // Insertar premios por defecto si no existen
    const premiosDefault = [
        { nombre: 'iPhone 15 Pro', probabilidad: 0.01, color: '#FF6B6B' },
        { nombre: 'iPad Air', probabilidad: 0.02, color: '#4ECDC4' },
        { nombre: 'AirPods Pro', probabilidad: 0.05, color: '#45B7D1' },
        { nombre: 'Gift Card $100', probabilidad: 0.10, color: '#96CEB4' },
        { nombre: 'Gift Card $50', probabilidad: 0.15, color: '#FFEAA7' },
        { nombre: 'Descuento 20%', probabilidad: 0.22, color: '#DDA0DD' },
        { nombre: 'Descuento 10%', probabilidad: 0.25, color: '#98D8C8' },
        { nombre: 'Intenta de nuevo', probabilidad: 0.20, color: '#FFB6C1' }
    ];

    // Verificar si ya hay premios
    db.get("SELECT COUNT(*) as count FROM premios", (err, row) => {
        if (!err && row.count === 0) {
            // Insertar premios por defecto
            const stmt = db.prepare("INSERT INTO premios (nombre, probabilidad, color) VALUES (?, ?, ?)");
            premiosDefault.forEach(premio => {
                stmt.run([premio.nombre, premio.probabilidad, premio.color]);
            });
            stmt.finalize();
            console.log('Premios por defecto insertados.');
        }
    });

    // Cerrar conexión
    db.close((err) => {
        if (err) {
            console.error('Error al cerrar la base de datos:', err.message);
        } else {
            console.log('Base de datos inicializada correctamente.');
        }
    });
}

// Ejecutar si se llama directamente
if (require.main === module) {
    initDatabase();
}

module.exports = { initDatabase };
