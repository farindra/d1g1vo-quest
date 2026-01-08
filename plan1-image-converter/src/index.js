const express = require('express');
const crypto = require('crypto');
const axios = require('axios');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const SECRET_KEY = process.env.SECRET_KEY || 'your-secret-key';

app.use(express.json());

// Middleware untuk validasi HMAC
const validateHMAC = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        status: 'error',
        message: 'Authorization header is required'
      });
    }

    const bodyString = JSON.stringify(req.body);
    const expectedHash = crypto
      .createHmac('sha512', SECRET_KEY)
      .update(bodyString)
      .digest('hex');

    if (authHeader !== expectedHash) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid HMAC signature'
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Error validating HMAC'
    });
  }
};

// Endpoint konversi gambar
app.post('/convert-to-webp', validateHMAC, async (req, res) => {
  try {
    const { url_gambar, persentase_kompresi } = req.body;

    // Validasi input
    if (!url_gambar) {
      return res.status(400).json({
        status: 'error',
        message: 'URL gambar tidak boleh kosong',
        url_webp: null,
        ukuran_webp: null
      });
    }

    // Validasi format URL
    const urlPattern = /^https?:\/\/.+\.(jpg|jpeg|png|gif|bmp|tiff)$/i;
    if (!urlPattern.test(url_gambar)) {
      return res.status(400).json({
        status: 'error',
        message: 'URL gambar tidak valid atau format tidak didukung',
        url_webp: null,
        ukuran_webp: null
      });
    }

    const kompresi = persentase_kompresi || 60;

    // Validasi persentase kompresi
    if (kompresi < 1 || kompresi > 100) {
      return res.status(400).json({
        status: 'error',
        message: 'Persentase kompresi harus antara 1-100',
        url_webp: null,
        ukuran_webp: null
      });
    }

    // Download gambar
    let imageResponse;
    try {
      imageResponse = await axios.get(url_gambar, {
        responseType: 'arraybuffer',
        timeout: 10000,
        maxContentLength: 10 * 1024 * 1024 // Max 10MB
      });
    } catch (error) {
      if (error.code === 'ECONNABORTED') {
        return res.status(408).json({
          status: 'error',
          message: 'Timeout saat mengambil gambar dari URL',
          url_webp: null,
          ukuran_webp: null
        });
      }
      return res.status(400).json({
        status: 'error',
        message: 'Gagal mengambil gambar dari URL: ' + error.message,
        url_webp: null,
        ukuran_webp: null
      });
    }

    // Validasi content type
    const contentType = imageResponse.headers['content-type'];
    if (!contentType || !contentType.startsWith('image/')) {
      return res.status(400).json({
        status: 'error',
        message: 'URL tidak mengarah ke file gambar',
        url_webp: null,
        ukuran_webp: null
      });
    }

    // Buat folder output jika belum ada
    const outputDir = path.join(__dirname, '../output');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Generate filename
    const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.webp`;
    const outputPath = path.join(outputDir, filename);

    // Konversi ke WEBP
    const webpBuffer = await sharp(imageResponse.data)
      .webp({ quality: kompresi })
      .toFile(outputPath);

    const stats = fs.statSync(outputPath);
    const ukuranWebp = `${(stats.size / 1024).toFixed(2)} KB`;

    res.json({
      status: 'success',
      message: 'Gambar berhasil dikonversi ke WEBP',
      url_webp: `/output/${filename}`,
      ukuran_webp: ukuranWebp
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan saat memproses gambar: ' + error.message,
      url_webp: null,
      ukuran_webp: null
    });
  }
});

// Serve static files
app.use('/output', express.static(path.join(__dirname, '../output')));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
