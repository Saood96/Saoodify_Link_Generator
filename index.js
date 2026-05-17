const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 8000;

// Sab kuch allow karne ke liye
app.use(cors());

app.use('/', (req, res, next) => {
    // Agar URL khali hai toh status dikhao
    if (req.path === '/' && Object.keys(req.query).length === 0) {
        return res.send('Saoodify Premium Master Proxy is Live! 🚀');
    }

    // URL ke aage se '/' hatakar asli link nikalo
    let targetUrl = req.originalUrl.substring(1);
    if (!targetUrl.startsWith('http')) {
        return res.status(400).send('Invalid Link: Proxy ke aage full http/https link lagayein.');
    }
    
    // Dynamic Proxy Generator
    createProxyMiddleware({
        target: targetUrl,
        changeOrigin: true,
        ignorePath: true,
        onProxyRes: function (proxyRes) {
            // 🚨 CORS ERROR KO HAMESHA KE LIYE KHATAM KARNE WALE HEADERS
            proxyRes.headers['Access-Control-Allow-Origin'] = '*';
            proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, HEAD, POST, OPTIONS';
            proxyRes.headers['Access-Control-Allow-Headers'] = '*';
        }
    })(req, res, next);
});

app.listen(PORT, () => {
    console.log(`Saoodify Proxy running on port ${PORT}`);
});