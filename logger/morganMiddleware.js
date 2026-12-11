// Importar la libreria morgan
const morgan = require('morgan');
// Importar el logger
const logger = require('./index');

// Configurar un stream personalizado para morgan escriba usando el logger de Winston
const stream = {
    write: (message) => {
        // Eliminar el salto de línea al final del mensaje
        logger.http(message.trim()); // Usando un nivel de log específico para HTTP
    }
};

const morganMiddleware = morgan(
    ':method :url :status :res[content-length] - :response-time ms',
    { stream }
);


module.exports = morganMiddleware;
