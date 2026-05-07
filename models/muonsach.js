const mongoose = require("mongoose");

const muonsachSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },
    hoten: {
        type: String,
        required: true
    },
    masach: {
        type: String,
        required: true
    },
    tensach: {
        type: String,
        required: true
    },
    ngaymuon: {
        type: String,
        required: true
    }
});

const muonsach = mongoose.model("muonsach", muonsachSchema);

module.exports = muonsach;
