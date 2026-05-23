require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./services/dbService');
const aiRoutes = require('./routes/aiRoutes');
const productRoutes = require('./routes/productRoutes');

const app = express();
const PORT = 5000;
const projectRoot = path.join(__dirname, '..');

app.use(cors());
app.use(express.json());

app.use('/frontend', express.static(path.join(projectRoot, 'frontend')));
app.use(express.static(path.join(projectRoot, 'frontend')));

app.use('/api/ai', aiRoutes);
app.use('/api/products', productRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(projectRoot, 'frontend', 'pages', 'index.html'));
});

initDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server đang chạy tại http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Khởi tạo database thất bại:', err);
        process.exit(1);
    });
