function validateSelectStatement(sqlString) {
    if (!sqlString || typeof sqlString !== 'string') {
        return false;
    }

    const sql = sqlString.trim();

    if (!/^SELECT\b/i.test(sql)) {
        return false;
    }

    const forbiddenPattern = /\b(DROP|DELETE|UPDATE|INSERT|ALTER|TRUNCATE)\b/i;
    if (forbiddenPattern.test(sql)) {
        return false;
    }

    if (sql.includes(';')) {
        return false;
    }

    return true;
}

module.exports = {
    validateSelectStatement
};
