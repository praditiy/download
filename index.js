// index.js // Simple YouTube Downloader Website using SaveTube logic

const express = require('express'); const axios = require('axios'); const crypto = require('crypto'); const yts = require('yt-search'); const path = require('path');

const app = express(); app.use(express.json()); app.use(express.urlencoded({ extended: true })); app.use(express.static(path.join(__dirname, 'public')));

const savetube = { api: { base: "https://media.savetube.me/api", cdn: "/random-cdn", info: "/v2/info", download: "/download" }, headers: { 'accept': '/', 'content-type': 'application/json', 'origin': 'https://yt.savetube.me', 'referer': 'https://yt.savetube.me/', 'user-agent': 'Postify/1.0.0' }, formats: ['144','240','360','480','720','1080','mp3'], crypto: { hexToBuffer: (hex) => Buffer.from(hex.match(/.{1,2}/g).join(''), 'hex'), decrypt: async (enc) => { const secretKey = 'C5D58EF67A7584E4A29F6C35BBC4EB12'; const data = Buffer.from(enc, 'base64'); const iv = data.slice(0, 16); const content = data.slice(16); const key = savetube.crypto.hexToBuffer(secretKey); const decipher = crypto.createDecipheriv('aes-128-cbc', key, iv); let decrypted = decipher.update(content); decrypted = Buffer.concat([decrypted, decipher.final()]); return JSON.parse(decrypted.toString()); } }, youtube: (url) => { const r = [/v=([\w-]{11})/, /youtu.be/([\w-]{11})/, /shorts/([\w-]{11})/]; for (let x of r) if (x.test(url)) return url.match(x)[1]; return null; }, request: async (endpoint, data={}, method='post') => { const res = await axios({ method, url: ${endpoint.startsWith('http')?'':savetube.api.base}${endpoint}, data: method==='post'?data:undefined, params: method==='get'?data:undefined, headers: savetube.headers }); return res.data; }, getCDN: async () => (await savetube.request(savetube.api.cdn, {}, 'get')).cdn, download: async (url, format) => { const id = savetube.youtube(url); const cdn = await savetube.getCDN(); const info = await savetube.request(https://${cdn}${savetube.api.info}, { url }); const dec = await savetube.crypto.decrypt(info.data); const dl = await savetube.request(https://${cdn}${savetube.api.download}, { id, downloadType: format==='mp3'?'audio':'video', quality: format==='mp3'?'128':format, key: dec.key }); return { title: dec.title, thumbnail: dec.thumbnail, download: dl.data.downloadUrl, type: format==='mp3'?'audio':'video' }; } };

app.post('/download', async (req, res) => { try { let { query, format } = req.body; let url = query; if (!query.startsWith('http')) { const s = await yts(query); if (!s.videos.length) return res.json({ error: 'Video tidak ditemukan' }); url = s.videos[0].url; } const result = await savetube.download(url, format || 'mp3'); res.json(result); } catch (e) { res.status(500).json({ error: e.message }); } });

app.listen(3000, () => console.log('Server running http://localhost:3000'));

/* Folder structure:

index.js

public/index.html */
