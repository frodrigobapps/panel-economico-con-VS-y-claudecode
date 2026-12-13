'use strict';
// Función serverless de Vercel: GET /api/quotes?symbols=^IBEX,SAN.MC&points=1
const { handleQuotes } = require('../lib/market');
module.exports = (req, res) => handleQuotes(req, res);
