const API_BASE = 'http://localhost:5000';

async function fetchAiSearch(question) {
    try {
        const response = await fetch(API_BASE + '/api/ai/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question: question })
        });

        let data = {};

        try {
            data = await response.json();
        } catch (parseError) {
            data = {};
        }

        if (response.status === 429 || response.status === 503) {
            return {
                error: true,
                status: data.status || response.status,
                message: data.error || response.statusText || 'Lỗi API Gemini'
            };
        }

        if (!response.ok) {
            return [];
        }

        if (data && Array.isArray(data.products)) {
            return data.products;
        }

        return [];
    } catch (error) {
        console.error('fetchAiSearch error:', error);
        return [];
    }
}

async function fetchAllProducts() {
    try {
        const response = await fetch(API_BASE + '/api/products');

        if (!response.ok) {
            return [];
        }

        const data = await response.json();

        if (data && Array.isArray(data.products)) {
            return data.products;
        }

        return [];
    } catch (error) {
        console.error('fetchAllProducts error:', error);
        return [];
    }
}

async function fetchProductsByGender(gender) {
    try {
        const response = await fetch(API_BASE + '/api/products?gender=' + encodeURIComponent(gender));

        if (!response.ok) {
            return [];
        }

        const data = await response.json();

        if (data && Array.isArray(data.products)) {
            return data.products;
        }

        return [];
    } catch (error) {
        console.error('fetchProductsByGender error:', error);
        return [];
    }
}

async function fetchProductById(productId) {
    try {
        const response = await fetch(API_BASE + '/api/products/' + encodeURIComponent(productId));

        if (!response.ok) {
            return null;
        }

        const data = await response.json();

        if (data && data.success && data.product) {
            return data.product;
        }

        return null;
    } catch (error) {
        console.error('fetchProductById error:', error);
        return null;
    }
}

function isApiErrorResult(result) {
    return result && result.error === true;
}
