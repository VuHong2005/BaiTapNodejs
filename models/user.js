const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  hoten: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  sdt: {
    type: Number
  },
  msv: {
    type: String
  },
  khoa: {
    type: [String]
  },
  ngaydangky: {
    type: String
  },
  loaithe: {
    type: String
  }
});

const register = mongoose.model("Register", userSchema);

module.exports = register;