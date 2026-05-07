const mongoose = require("mongoose");

const taikhoanSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    hoten: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    }
});

const taikhoan = mongoose.model("taikhoan", taikhoanSchema);

module.exports = taikhoan;
