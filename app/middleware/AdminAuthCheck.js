const jwt = require("jsonwebtoken");

const AdminAuthCheck = (req, res, next) => {
    const token = req.cookies?.adminToken;

    if (!token) {
        req.admin = null;
        return next();
    }

    jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
        if (err) {
            req.admin = null; // Token invalid or expired
            return next();
        }

        req.admin = decoded; // Set decoded admin data
        return next();
    });
};

module.exports = AdminAuthCheck;
