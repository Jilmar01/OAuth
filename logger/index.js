// Importar winston y winston-daily-rotate-file
const { createLogger, format, transports } = require('winston');

// Importar winston-daily-rotate-file
require('winston-daily-rotate-file');

// Configurar el transporte de rotación diaria
const path = require('path');

// Definir la ruta del directorio de logs
const logDir = path.join(__dirname, '../logs');

// Configuracion del transporte de rotación diaria
const dailyRotateTransport = new transports.DailyRotateFile({
    filename: 'application-%DATE%.log', // Nombre del archivo de log con fecha
    datePattern: 'YYYY-MM-DD', // Patrón de fecha para el nombre del archivo
    dirname: logDir, // Directorio donde se guardarán los archivos de log
    zippedArchive: true, // Comprimir los archivos de log antiguos
    maxSize: '20m', // Tamaño máximo del archivo de log antes de rotar
    maxFiles: '10d', // Mantener archivos de log durante 10 días
});


// Crear el logger con la configuración de transporte
const logger = createLogger({
    level: 'http',
    format: format.combine(
        format.timestamp(), // Formato de timestamp
        format.printf(({ timestamp, level, message }) => `${timestamp} [${level.toUpperCase()}]: ${message}`)
    ),
    transports: [
        new transports.Console(),
        dailyRotateTransport,
        new transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' })
    ]
});


module.exports = logger;

