const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const logDirectory = path.join(__dirname, '..', 'logs');

function listarArchivos() {
    return fs.readdirSync(logDirectory)
        .filter((archivo) => archivo.endsWith('.log'))
        .map((nombre) => ({ nombre, modificado: fs.statSync(path.join(logDirectory, nombre)).mtimeMs }))
        .sort((a, b) => b.modificado - a.modificado);
}

router.get('/archivos', (req, res) => {
    try {
        const archivos = listarArchivos();
        res.json({ archivos, ultimo: archivos[0]?.nombre || null });
    } catch (error) {
        res.status(500).json({ error: 'No se pudieron listar los archivos de log' });
    }
});

router.get('/archivo', (req, res) => {
    try {
        const nombre = req.query.nombre;
        if (typeof nombre !== 'string' || !nombre.endsWith('.log') || path.basename(nombre) !== nombre) {
            return res.status(400).json({ error: 'Nombre de archivo no válido' });
        }
        const ruta = path.join(logDirectory, nombre);
        if (!fs.existsSync(ruta) || !fs.statSync(ruta).isFile()) {
            return res.status(404).json({ error: 'No se encontró el archivo solicitado' });
        }
        res.json({ nombre, lineas: fs.readFileSync(ruta, 'utf8').split(/\r?\n/).filter(Boolean) });
    } catch (error) {
        res.status(500).json({ error: 'No se pudo leer el archivo de log' });
    }
});

router.get('/resumen', (req, res) => {
    try {
        const archivos = listarArchivos();
        if (!archivos.length) return res.status(404).json({ error: 'No se encontraron archivos de log' });
        const contenido = fs.readFileSync(path.join(logDirectory, archivos[0].nombre), 'utf8');
        const resumen = {};
        contenido.split('\n').forEach((linea) => {
            const coincidencia = linea.match(/\[([A-Za-z]+)\]/);
            if (coincidencia) {
                const nivel = coincidencia[1].toUpperCase();
                resumen[nivel] = (resumen[nivel] || 0) + 1;
            }
        });
        res.json(resumen);
    } catch (error) {
        res.status(500).json({ error: 'No se pudieron leer los archivos de log' });
    }
});

module.exports = router;
