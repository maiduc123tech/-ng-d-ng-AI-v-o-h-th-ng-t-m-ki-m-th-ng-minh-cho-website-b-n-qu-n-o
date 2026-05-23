const express = require('express');
const { generateSqlFromQuestion } = require('../services/geminiService');
const { validateSelectStatement } = require('../services/sqlValidator');
const { query } = require('../services/dbService');

const router = express.Router();

router.post('/search', async (req, res) => {
    try {
        const { question } = req.body;

        if (question === undefined || question === null || typeof question !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Thiếu câu hỏi tìm kiếm',
                status: 400,
                products: []
            });
        }

        const trimmedQuestion = question.trim();

        if (!trimmedQuestion) {
            const allProducts = await query('SELECT * FROM Products ORDER BY id ASC');
            return res.json({
                success: true,
                count: allProducts.length,
                products: allProducts,
                generatedSql: 'SELECT * FROM Products'
            });
        }

        let sqlString;

        try {
            sqlString = await generateSqlFromQuestion(trimmedQuestion);
            console.log('Câu lệnh SQL do Gemini sinh ra:', sqlString);
        } catch (geminiError) {
            const httpStatus = geminiError.httpStatus || geminiError.status || 500;
            const errorMessage = geminiError.message || 'Lỗi khi gọi Gemini API';

            if (httpStatus === 429 || httpStatus === 503) {
                return res.status(httpStatus).json({
                    success: false,
                    error: errorMessage,
                    status: httpStatus,
                    products: []
                });
            }

            return res.status(500).json({
                success: false,
                error: errorMessage,
                status: 500,
                products: []
            });
        }

        if (sqlString === 'ERROR_INVALID_REQUEST' || sqlString.includes('ERROR_INVALID_REQUEST')) {
            return res.json({
                success: false,
                error: 'Yêu cầu không hợp lệ hoặc không liên quan đến tìm kiếm sản phẩm',
                status: 400,
                products: []
            });
        }

        if (!validateSelectStatement(sqlString)) {
            return res.json({
                success: false,
                error: 'Câu lệnh SQL không hợp lệ hoặc không được phép',
                status: 400,
                products: []
            });
        }

        const products = await query(sqlString);

        return res.json({
            success: true,
            count: products.length,
            products,
            generatedSql: sqlString
        });
    } catch (error) {
        console.error('AI search error:', error);
        return res.status(500).json({
            success: false,
            error: 'Lỗi server khi xử lý tìm kiếm',
            status: 500,
            products: []
        });
    }
});

module.exports = router;
