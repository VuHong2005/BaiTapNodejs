const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    maloai: {
        type: String,
        required: true
    },
    tenloai: {
        type: String,
        required: true
    }
});

const loaisach = mongoose.model("loaisach", userSchema);

module.exports = loaisach;