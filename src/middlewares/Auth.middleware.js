const jwt = require("jsonwebtoken");

async function identifyUser(req, res, next) {
    let token = req.cookies.token;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        return res.status(401).json({
            message: "Authentication token missing. Please log in."
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({
            message: "Invalid or expired token. Please log in again."
        });
    }
}

function Admin(req, res, next) {
    try {
        if (req.user && req.user.role === 'admin') {
            return next();
        } else {
            return res.status(403).json({
                message: "Unauthorized access. Admin privileges required."
            });
        }
    } catch (err) {
        return res.status(500).json({
            message: "Internal Server Error."
        });
    }
}

module.exports = { identifyUser, Admin };