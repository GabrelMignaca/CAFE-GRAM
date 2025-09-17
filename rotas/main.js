// main.js
const express = require('express');
const router = express.Router();

// Página inicial para visitantes que já renderiza a página de detalhes
router.get('/', (req, res) => {
  console.log('Entrou na página inicial');

});

module.exports = router;