const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const crypto = require('crypto'); // 🔐 Signature banane ke liye

const app = express();
const PORT = process.env.PORT || 8000;
const SIGNATURE_SECRET = "SaoodifyHMACSecret_998877";
const BASE_DOMAIN = "https://premium.wearvibe.co.in";

app.use(cors());

// 🤖 TELEGRAM BOT API ENDPOINT (Yahan se Bot link mangega)
app.get('/api/generate', (req, res) => {
    let rawUrl = req.query.url;
    if (!rawUrl) return res.status(400).json({ success: false, message: "URL is missing" });

    // 1. Render Proxy URL add karo
    let proxiedUrl = "https://saoodify-link-generator.onrender.com/" + rawUrl;

    // 2. Expiry Time (3 Hours = 10800 seconds)
    let expiryTimestamp = Math.floor(Date.now() / 1000) + 10800;

    // 3. Base64 Encode (URL Safe)
    let encodedVideoUrl = Buffer.from(proxiedUrl).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    // 4. HMAC-SHA256 Signature
    let stringToSign = encodedVideoUrl + "|" + expiryTimestamp;
    let signature = crypto.createHmac('sha256', SIGNATURE_SECRET).update(stringToSign).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    // 5. Final Master Link
    let finalUrl = `${BASE_DOMAIN}/watch?URLPrefix=${encodedVideoUrl}&Expires=${expiryTimestamp}&KeyName=saoodify-key&Signature=${signature}`;

    res.json({ success: true, link: finalUrl });
});

// 🌐 UNIVERSAL CORS PROXY ENGINE (Ye video ko unblock karega)
app.use('/', (req, res, next) => {
    if (req.path === '/' && Object.keys(req.query).length === 0) {
        return res.send('Saoodify Premium Master Proxy is Live! 🚀');
    }

    let targetUrl = req.originalUrl.substring(1);
    if (!targetUrl.startsWith('http')) {
        return res.status(400).send('Invalid Link: Proxy ke aage full http/https link lagayein.');
    }
    
    createProxyMiddleware({
        target: targetUrl,
        changeOrigin: true,
        ignorePath: true,
        onProxyRes: function (proxyRes) {
            proxyRes.headers['Access-Control-Allow-Origin'] = '*';
            proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, HEAD, POST, OPTIONS';
            proxyRes.headers['Access-Control-Allow-Headers'] = '*';
        }
    })(req, res, next);
});

app.listen(PORT, () => {
    console.log(`Saoodify Proxy running on port ${PORT}`);
});
