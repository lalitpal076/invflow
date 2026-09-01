const handleRoutes = require('../routes/router');
const { connectDB } = require('../config/db');
const { setCorsHeaders } = require('../utils/corsHeaders.js');

module.exports = async (req, res) => {
  // 1. Establish/reuse DB connection
  await connectDB();

  // 2. Set CORS headers
  setCorsHeaders(req,res);

  // 3. Handle CORS preflight options request
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // 4. Route request to custom router
  try {
    console.log(req.url);
    await handleRoutes(req, res);
  } catch (err) {
    console.error('Serverless Error:', err);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('500 Internal Server Error');
  }
};
