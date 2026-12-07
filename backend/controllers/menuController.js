const db = require('../config/db');

const getAllMenus = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM menus ORDER BY id DESC');
    return res.status(200).json({
      success: true,
      message: 'Daftar menu kantin berhasil diambil',
      data: rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil daftar menu',
      error: error.message,
    });
  }
};

const createMenu = async (req, res) => {
  try {
    const { name, category, price, stock, is_available } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Field name dan price wajib diisi',
      });
    }

    const [result] = await db.query(
      'INSERT INTO menus (name, category, price, stock, is_available) VALUES (?, ?, ?, ?, ?)',
      [
        name,
        category || 'makanan_ringan',
        Number(price),
        stock !== undefined ? Number(stock) : 10,
        is_available !== undefined ? Number(is_available) : 1,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Menu berhasil ditambahkan',
      data: {
        id: result.insertId,
        name,
        category: category || 'makanan_ringan',
        price: Number(price),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan menu',
      error: error.message,
    });
  }
};

module.exports = { getAllMenus, createMenu };