const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const baseStyles = `
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  body {
    min-height: 100vh;
    padding: 32px 20px;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    background: linear-gradient(145deg, #F8F5FF 0%, #EFE9FF 55%, #FBF9FF 100%);
    color: #2E2640;
  }
`;

app.get('/', async (req, res) => {
  let dbConnected = false;
  let dbError = '';

  try {
    await db.query('SELECT 1');
    dbConnected = true;
  } catch (error) {
    dbConnected = false;
    dbError = error.message;
  }

  const statusBadgeText = dbConnected ? 'Database Terhubung' : 'Database Bermasalah';
  const badgeBg = dbConnected ? '#E9DFFF' : '#FFE4E6';
  const badgeColor = dbConnected ? '#5B3FD9' : '#BE123C';
  const dotColor = dbConnected ? '#7C5DFA' : '#E11D48';

  return res.status(dbConnected ? 200 : 500).send(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Pre-order Kantin &amp; Makanan Ringan — Backend API</title>
      <style>
        ${baseStyles}
        body {
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .card {
          width: 100%;
          max-width: 580px;
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(12px);
          border: 1px solid #E5DBFF;
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 18px 45px rgba(124, 93, 250, 0.10);
        }
        .pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          background: ${badgeBg};
          color: ${badgeColor};
          margin-bottom: 18px;
        }
        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: ${dotColor};
        }
        h1 {
          font-size: 22px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: #231B35;
          margin-bottom: 8px;
        }
        .subtitle {
          font-size: 14px;
          line-height: 1.6;
          color: #675E7D;
          margin-bottom: 24px;
        }
        .endpoints {
          display: grid;
          gap: 10px;
          margin-bottom: 22px;
        }
        .endpoint-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 14px;
          background: #F7F3FF;
          border: 1px solid #EAE1FF;
          font-size: 13.5px;
        }
        .endpoint-left {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
        }
        .method {
          font-size: 11.5px;
          font-weight: 700;
          padding: 4px 9px;
          border-radius: 8px;
          background: #E4D8FF;
          color: #563AD6;
          margin-right: 4px;
        }
        .path {
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          color: #2E2640;
          font-weight: 500;
        }
        .actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .link-btn {
          text-decoration: none;
          border: none;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          color: #5B3FD9;
          background: #EDE4FF;
          padding: 6px 12px;
          border-radius: 999px;
        }
        .link-btn:hover {
          background: #E0D2FF;
        }
        .footer {
          font-size: 12.5px;
          color: #7D7493;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
          border-top: 1px solid #EFE9FF;
          padding-top: 16px;
        }
        .error-box {
          margin-bottom: 18px;
          padding: 12px 14px;
          border-radius: 12px;
          background: #FFF1F2;
          border: 1px solid #FECDD3;
          color: #9F1239;
          font-size: 12.5px;
        }
        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(35, 27, 53, 0.35);
          backdrop-filter: blur(4px);
          display: none;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 50;
        }
        .modal-backdrop.open {
          display: flex;
        }
        .modal-box {
          width: 100%;
          max-width: 460px;
          background: #FFFFFF;
          border: 1px solid #E5DBFF;
          border-radius: 22px;
          padding: 24px;
          box-shadow: 0 22px 50px rgba(91, 63, 217, 0.18);
        }
        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .modal-header h2 {
          font-size: 18px;
          color: #231B35;
        }
        .close-btn {
          border: none;
          background: #F4EEFF;
          color: #5B3FD9;
          width: 30px;
          height: 30px;
          border-radius: 999px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
        }
        .tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          background: #F6F1FF;
          padding: 5px;
          border-radius: 14px;
          margin-bottom: 16px;
        }
        .tab-btn {
          border: none;
          background: transparent;
          color: #675E7D;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          padding: 8px;
          border-radius: 10px;
          cursor: pointer;
        }
        .tab-btn.active {
          background: #FFFFFF;
          color: #5B3FD9;
          box-shadow: 0 4px 12px rgba(124, 93, 250, 0.12);
        }
        .field {
          margin-bottom: 12px;
        }
        .field label {
          display: block;
          font-size: 12.5px;
          font-weight: 600;
          color: #4A4160;
          margin-bottom: 5px;
        }
        .field input,
        .field select {
          width: 100%;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid #DECFFF;
          background: #FAF8FF;
          font-family: inherit;
          font-size: 13.5px;
          color: #231B35;
          outline: none;
        }
        .field input:focus,
        .field select:focus {
          border-color: #7C5DFA;
          background: #FFFFFF;
        }
        .submit-btn {
          width: 100%;
          border: none;
          border-radius: 12px;
          padding: 11px 16px;
          background: #6A4DF2;
          color: #FFFFFF;
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 4px;
        }
        .submit-btn:hover {
          background: #583AD9;
        }
        .response-box {
          margin-top: 14px;
          padding: 12px;
          border-radius: 12px;
          background: #F7F3FF;
          border: 1px solid #E5DBFF;
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 12px;
          color: #2E2640;
          white-space: pre-wrap;
          word-break: break-word;
          max-height: 170px;
          overflow-y: auto;
        }
      </style>
    </head>
    <body>
      <main class="card">
        <div class="pill">
          <span class="dot"></span>
          <span>${statusBadgeText}</span>
        </div>
        <h1>Pre-order Kantin &amp; Makanan Ringan</h1>
        <p class="subtitle">
          Layanan REST API Express.js aktif dan siap terhubung dengan aplikasi Flutter serta database MySQL <strong>db_kantin_preorder</strong>.
        </p>
        ${dbError ? `<div class="error-box">Detail error: ${dbError}</div>` : ''}
        <div class="endpoints">
          <div class="endpoint-item">
            <div class="endpoint-left">
              <span class="method">GET</span>
              <span class="path">/api/menus</span>
            </div>
            <div class="actions">
              <a class="link-btn" href="/menus-view">Preview</a>
              <a class="link-btn" href="/api/menus">JSON</a>
            </div>
          </div>
          <div class="endpoint-item">
            <div class="endpoint-left">
              <span class="method">GET</span>
              <span class="path">/api/orders</span>
            </div>
            <div class="actions">
              <a class="link-btn" href="/orders-view">Preview</a>
              <a class="link-btn" href="/api/orders">JSON</a>
            </div>
          </div>
          <div class="endpoint-item">
            <div class="endpoint-left">
              <span class="method">POST</span>
              <span class="path">/api/auth/login &amp; /register</span>
            </div>
            <div class="actions">
              <button type="button" class="link-btn" onclick="openAuthModal()">Uji Auth</button>
            </div>
          </div>
        </div>
        <div class="footer">
          <span>Port: ${PORT}</span>
          <span>Database: ${process.env.DB_NAME || 'db_kantin_preorder'}</span>
        </div>
      </main>

      <div class="modal-backdrop" id="authModal" onclick="handleBackdropClick(event)">
        <div class="modal-box">
          <div class="modal-header">
            <h2>Uji Endpoint Auth</h2>
            <button type="button" class="close-btn" onclick="closeAuthModal()">&times;</button>
          </div>
          <div class="tabs">
            <button type="button" class="tab-btn active" id="tabLogin" onclick="switchTab('login')">Login</button>
            <button type="button" class="tab-btn" id="tabRegister" onclick="switchTab('register')">Register</button>
          </div>

          <form id="authForm" onsubmit="submitAuth(event)">
            <div class="field" id="nameField" style="display: none;">
              <label for="authName">Nama</label>
              <input type="text" id="authName" placeholder="Contoh: Indi Kristyanti" />
            </div>
            <div class="field">
              <label for="authEmail">Email</label>
              <input type="email" id="authEmail" placeholder="nama@email.com" required />
            </div>
            <div class="field">
              <label for="authPassword">Password</label>
              <input type="password" id="authPassword" placeholder="Masukkan password" required />
            </div>
            <div class="field" id="roleField" style="display: none;">
              <label for="authRole">Role</label>
              <select id="authRole">
                <option value="customer">customer</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <button type="submit" class="submit-btn" id="submitAuthBtn">Kirim Login</button>
          </form>

          <div class="response-box" id="authResponse">Hasil respons API akan muncul di sini...</div>
        </div>
      </div>

      <script>
        let currentMode = 'login';

        function openAuthModal() {
          document.getElementById('authModal').classList.add('open');
        }

        function closeAuthModal() {
          document.getElementById('authModal').classList.remove('open');
        }

        function handleBackdropClick(event) {
          if (event.target.id === 'authModal') {
            closeAuthModal();
          }
        }

        function switchTab(mode) {
          currentMode = mode;
          const isRegister = mode === 'register';

          document.getElementById('tabLogin').classList.toggle('active', !isRegister);
          document.getElementById('tabRegister').classList.toggle('active', isRegister);
          document.getElementById('nameField').style.display = isRegister ? 'block' : 'none';
          document.getElementById('roleField').style.display = isRegister ? 'block' : 'none';
          document.getElementById('submitAuthBtn').textContent = isRegister ? 'Kirim Register' : 'Kirim Login';
        }

        async function submitAuth(event) {
          event.preventDefault();
          const responseBox = document.getElementById('authResponse');
          const email = document.getElementById('authEmail').value.trim();
          const password = document.getElementById('authPassword').value;
          const payload = { email, password };

          if (currentMode === 'register') {
            payload.name = document.getElementById('authName').value.trim();
            payload.role = document.getElementById('authRole').value;
          }

          responseBox.textContent = 'Mengirim request...';

          try {
            const res = await fetch('/api/auth/' + currentMode, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            const data = await res.json();
            responseBox.textContent = JSON.stringify(data, null, 2);
          } catch (err) {
            responseBox.textContent = 'Error: ' + err.message;
          }
        }
      </script>
    </body>
    </html>
  `);
});

app.get('/menus-view', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM menus ORDER BY id DESC');

    const cardsHtml = rows
      .map(
        (item) => `
          <article class="menu-card">
            <div class="menu-top">
              <span class="badge-cat">${item.kategori || 'menu'}</span>
              <span class="stok">Stok: ${item.stok}</span>
            </div>
            <h3>${item.nama_menu}</h3>
            <p class="price">Rp ${Number(item.harga).toLocaleString('id-ID')}</p>
          </article>
        `
      )
      .join('');

    return res.send(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Daftar Menu Kantin — Preview</title>
        <style>
          ${baseStyles}
          .container {
            max-width: 780px;
            margin: 0 auto;
          }
          .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
            margin-bottom: 24px;
          }
          h1 { font-size: 22px; color: #231B35; }
          .header-actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
          }
          .back-link {
            text-decoration: none;
            font-size: 13px;
            font-weight: 600;
            color: #5B3FD9;
            background: #EDE4FF;
            padding: 8px 14px;
            border-radius: 999px;
          }
          .grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
            gap: 16px;
          }
          .menu-card {
            background: rgba(255, 255, 255, 0.9);
            border: 1px solid #E5DBFF;
            border-radius: 20px;
            padding: 20px;
            box-shadow: 0 12px 30px rgba(124, 93, 250, 0.08);
          }
          .menu-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
            margin-bottom: 12px;
            font-size: 12px;
          }
          .badge-cat {
            background: #EAE1FF;
            color: #5B3FD9;
            padding: 4px 10px;
            border-radius: 999px;
            font-weight: 600;
          }
          .stok { color: #675E7D; font-weight: 500; }
          h3 { font-size: 16px; color: #231B35; margin-bottom: 8px; }
          .price { font-size: 15px; font-weight: 700; color: #6A4DF2; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Daftar Menu Kantin</h1>
            <div class="header-actions">
              <a class="back-link" href="/api/menus">Lihat JSON</a>
              <a class="back-link" href="/">← Beranda API</a>
            </div>
          </div>
          <div class="grid">
            ${cardsHtml || '<p>Belum ada menu di database.</p>'}
          </div>
        </div>
      </body>
      </html>
    `);
  } catch (error) {
    return res.status(500).send(`<p>Gagal memuat tampilan menu: ${error.message}</p>`);
  }
});

app.get('/orders-view', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM orders ORDER BY id DESC');

    const rowsHtml = rows
      .map(
        (order) => `
          <article class="order-card">
            <div class="order-top">
              <span class="order-id">Order #${order.id}</span>
              <span class="status-badge">${order.status || 'pending'}</span>
            </div>
            <p class="detail">Menu ID: <strong>${order.menu_id}</strong> • Jumlah: <strong>${order.quantity}</strong></p>
            <p class="detail">Waktu Ambil: <strong>${order.pickup_time || '-'}</strong></p>
            <p class="total">Total: Rp ${Number(order.total_price || 0).toLocaleString('id-ID')}</p>
          </article>
        `
      )
      .join('');

    return res.send(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Daftar Pesanan Pre-order — Preview</title>
        <style>
          ${baseStyles}
          .container { max-width: 780px; margin: 0 auto; }
          .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
            margin-bottom: 24px;
          }
          h1 { font-size: 22px; color: #231B35; }
          .header-actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
          }
          .back-link {
            text-decoration: none;
            font-size: 13px;
            font-weight: 600;
            color: #5B3FD9;
            background: #EDE4FF;
            padding: 8px 14px;
            border-radius: 999px;
          }
          .list { display: grid; gap: 14px; }
          .order-card {
            background: rgba(255, 255, 255, 0.9);
            border: 1px solid #E5DBFF;
            border-radius: 20px;
            padding: 20px;
            box-shadow: 0 12px 30px rgba(124, 93, 250, 0.08);
          }
          .order-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
          }
          .order-id { font-weight: 700; color: #231B35; }
          .status-badge {
            background: #EAE1FF;
            color: #5B3FD9;
            padding: 4px 10px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
          }
          .detail { font-size: 13.5px; color: #5D5473; margin-bottom: 6px; }
          .total { font-size: 15px; font-weight: 700; color: #6A4DF2; margin-top: 6px; }
          .empty-box {
            background: rgba(255, 255, 255, 0.9);
            border: 1px solid #E5DBFF;
            border-radius: 20px;
            padding: 28px;
            text-align: center;
            color: #675E7D;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Daftar Pesanan Pre-order</h1>
            <div class="header-actions">
              <a class="back-link" href="/api/orders">Lihat JSON</a>
              <a class="back-link" href="/">← Beranda API</a>
            </div>
          </div>
          <div class="list">
            ${rowsHtml || '<div class="empty-box">Belum ada pesanan pre-order yang masuk ke database.</div>'}
          </div>
        </div>
      </body>
      </html>
    `);
  } catch (error) {
    return res.status(500).send(`<p>Gagal memuat tampilan pesanan: ${error.message}</p>`);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api/orders', orderRoutes);

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan',
  });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});