const db = require('../config/db');

const getAllOrders = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM orders ORDER BY id DESC');
    return res.status(200).json({
      success: true,
      message: 'Daftar pesanan pre-order berhasil diambil',
      data: rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil daftar pesanan',
      error: error.message,
    });
  }
};

const createOrder = async (req, res) => {
  try {
    const { menu_id, quantity, pickup_time, total_price, status } = req.body;
    if (!menu_id || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Field menu_id dan quantity wajib diisi',
      });
    }

    const [result] = await db.query(
      'INSERT INTO orders (menu_id, quantity, pickup_time, total_price, status) VALUES (?, ?, ?, ?, ?)',
      [
        Number(menu_id),
        Number(quantity),
        pickup_time || '10:00',
        total_price !== undefined ? Number(total_price) : 0,
        status || 'pending',
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Pesanan pre-order berhasil dibuat',
      data: {
        id: result.insertId,
        menu_id: Number(menu_id),
        quantity: Number(quantity),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal membuat pesanan pre-order',
      error: error.message,
    });
  }
};

module.exports = { getAllOrders, createOrder };