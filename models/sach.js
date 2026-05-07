const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    masach: {
        type: String,
        required: true
    },
    tensach: {
        type: String,
        required: true
    },
    nxb: {
        type: String,
        required: true
    },
    loaisach: {
        type: String,
        required: true
    },
    namxuatban: {
        type: Number,
    },
    tacgia: {
        type: String,
        required: true
    },
    soluong: {
        type: Number,
        default: 0
    },

});

const sach = mongoose.model("sach", userSchema);

module.exports = sach;