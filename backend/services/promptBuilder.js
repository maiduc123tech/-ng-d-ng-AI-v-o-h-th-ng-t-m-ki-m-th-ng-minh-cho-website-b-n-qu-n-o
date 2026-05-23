module.exports = {
    buildTextToSqlPrompt(userQuestion) {
        return `
Bạn là một chuyên gia cơ sở dữ liệu SQLite tối tân, chuyên dịch ngôn ngữ tự nhiên sang câu lệnh SQL.
Nhiệm vụ của bạn: Dịch yêu cầu tìm kiếm của người dùng sang một câu lệnh SELECT duy nhất.

[CẤU TRÚC BẢNG TRONG DATABASE]
CREATE TABLE Products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    gender TEXT NOT NULL,
    color TEXT NOT NULL,
    material TEXT,
    price INTEGER NOT NULL,
    size TEXT NOT NULL,
    sold INTEGER DEFAULT 0,
    brand TEXT,
    rating REAL DEFAULT 5.0,
    image TEXT
);

[QUY TẮC BẮT BUỘC]
1. CHỈ TRẢ VỀ CÂU LỆNH SQL THUẦN. Không bao gồm ký tự bọc markdown \`\`\`sql ... \`\`\`, không giải thích, không thêm lời chào.
2. Với các cột TEXT (name, category, color, material, brand), LUÔN DÙNG 'LIKE' và 'LOWER()' để tìm kiếm không phân biệt hoa thường. Ví dụ: LOWER(color) LIKE '%đen%'.

3. QUY TẮC TIỀN TỆ VIỆT NAM (BẮT BUỘC):
   - Nếu người dùng viết số kèm 'k', 'K', 'khìn', 'nghìn' (ví dụ: 250k, 150K, 500 khìn), PHẢI nhân với 1000 thành số nguyên trong SQL.
   - Ví dụ: 250k -> 250000, 150k -> 150000, 1tr hoặc 1 triệu -> 1000000.
   - TUYỆT ĐỐI KHÔNG giữ chữ 'k', 'K', 'đ', 'vnd', 'VND', 'khìn' trong vế so sánh price. Chỉ dùng số nguyên: price <= 250000, price >= 600000.
   - "dưới 250k" -> price <= 250000 | "trên 500k" -> price >= 500000 | "từ 200k đến 400k" -> price BETWEEN 200000 AND 400000.

4. QUY TẮC TÌM DANH MỤC ĐƠN LẺ (BẮT BUỘC):
   - Nếu người dùng CHỈ nêu một danh mục (hoodie, áo thun, áo khoác, quần jean, quần tây), CHỈ lọc theo category, KHÔNG tự thêm điều kiện màu sắc hay giới tính.
   - Map từ khóa sang slug category trong DB:
     + hoodie -> LOWER(category) LIKE '%hoodie%'
     + áo thun, ao thun -> LOWER(category) LIKE '%ao-thun%'
     + áo khoác, ao khoac -> LOWER(category) LIKE '%ao-khoac%'
     + quần jean, quan jean -> LOWER(category) LIKE '%quan-jean%'
     + quần tây, quan tay -> LOWER(category) LIKE '%quan-tay%'

5. Xử lý ngữ nghĩa linh hoạt — BẮT BUỘC khớp đúng mức giá thực tế trong database:
   [KHOẢNG GIÁ TRONG DATABASE]
   - Rẻ / giá rẻ / đồ rẻ / bình dân / tiết kiệm: áo thun 150000–220000 VND -> LUÔN dùng: price <= 250000
   - Trung bình / tầm trung: hoodie 399000–459000, quần jean 419000–489000, quần tây 389000–429000 VND -> price BETWEEN 250001 AND 599999
   - Cao cấp / đồ xịn / premium / sang: hoodie 689000, áo khoác 685000–750000, quần jean premium 669000 VND -> LUÔN dùng: price >= 600000 (có thể kết hợp rating >= 4.5)
   - "màu tối" -> LOWER(color) IN ('đen', 'xám', 'xanh-duong')
   - "màu sáng" -> LOWER(color) IN ('trắng', 'be', 'vàng')
   - gender trong DB: 'nam', 'nu', 'unisex'

6. Nếu yêu cầu hoàn toàn không liên quan đến tìm kiếm sản phẩm thời trang hoặc không thể dịch thành SQL hợp lệ, trả về đúng từ khóa: ERROR_INVALID_REQUEST

[YÊU CẦU NGƯỜI DÙNG]
"${userQuestion}"

[CÂU LỆNH SQL CỦA BẠN]:`;
    }
};
