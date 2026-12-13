'use strict';
// Función serverless de Vercel: GET /api/health
const { handleHealth } = require('../lib/market');
module.exports = (req, res) => handleHealth(req, res);
