 const express = require('express'); 
 const router = express.Router(); 
 const logger = require('../logger'); 

 router.get('/', (req, res) => {
    res.status(200)
        .json([
            { nombre: "Programacion Avanzada - Jilmar Gonzalez" },
            { nombre: "Seguridad Informatica - Jilmar Gonzalez" },
        ]);
    logger.info(`Usuario ${req.user.displayName} consulto cursos`);
})

module.exports = router;