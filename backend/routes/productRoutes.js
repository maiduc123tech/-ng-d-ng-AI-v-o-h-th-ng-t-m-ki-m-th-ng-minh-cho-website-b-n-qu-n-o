const express = require('express');
const { query } = require('../services/dbService');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const { gender } = req.query;
        let products;

        if (gender === 'nam') {
            products = await query(
                "SELECT * FROM Products WHERE gender IN ('nam', 'unisex') ORDER BY id ASC"
            );
        } else if (gender === 'nu') {
            products = await query(
                "SELECT * FROM Products WHERE gender IN ('nu', 'unisex') ORDER BY id ASC"
            );
        } else {
            products = await query('SELECT * FROM Products ORDER BY id ASC');
        }

        return res.json({
            success: true,
            count: products.length,
            products
        });
    } catch (error) {
        console.error('Get products error:', error);
        return res.status(500).json({
            success: false,
            error: 'Lỗi server khi lấy danh sách sản phẩm',
            products: []
        });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id, 10);

        if (Number.isNaN(productId)) {
            return res.status(400).json({
                success: false,
                error: 'ID sản phẩm không hợp lệ'
            });
        }

        const rows = await query('SELECT * FROM Products WHERE id = ?', [productId]);

        if (!rows || rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Không tìm thấy sản phẩm'
            });
        }

        return res.json({
            success: true,
            product: rows[0]
        });
    } catch (error) {
        console.error('Get product by id error:', error);
        return res.status(500).json({
            success: false,
            error: 'Lỗi server khi lấy chi tiết sản phẩm'
        });
    }
});

module.exports = router;
