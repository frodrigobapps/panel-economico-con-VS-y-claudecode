'use strict';
// Función serverless de Vercel: GET /api/search?q=bbva
const { handleSearch } = require('../lib/market');
module.exports = (req, res) => handleSearch(req, res);
