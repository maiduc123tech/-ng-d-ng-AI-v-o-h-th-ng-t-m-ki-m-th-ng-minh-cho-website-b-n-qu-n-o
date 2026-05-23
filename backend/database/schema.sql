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
