'use strict';
// Función serverless de Vercel: GET /api/chart?symbol=^IBEX&range=1mo
const { handleChart } = require('../lib/market');
module.exports = (req, res) => handleChart(req, res);
