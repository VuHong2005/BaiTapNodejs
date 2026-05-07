const express = require("express");
const path = require("path");
const connect = require("./connect.js");
const regis = require("./models/user.js");
const fileUpload = require("express-fileupload");
const session = require("express-session");
const bcrypt = require("bcrypt");

const app = new express();

// Kết nối Database
connect()
  .then(() => console.log("Kết nối database thành công"))
  .catch((err) => console.error(err));

// Cấu hình View Engine
app.set("view engine", "ejs");
app.set("views", "./views");

// Middleware xử lý dữ liệu từ form
app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(fileUpload());

app.use(session({
  secret: "thuvien_secret",
  resave: false,
  saveUninitialized: false
}));

// --- ROUTES ---

app.post("/api/insert", (req, res) => {
  const data = req.body;

  regis.create(data)
    .then(() => {
      console.log("Lưu dữ liệu thành công!");
      res.redirect("/select");
    })
    .catch((err) => {
      console.error("Lỗi khi lưu:", err);
      res.status(500).send("Có lỗi xảy ra khi lưu dữ liệu.");
    });
});

// Trang chủ (Form ứng tuyển)
app.get("/", function (req, res) {
  res.render("thuvien/form");
});

// Danh sách dữ liệu
app.get("/select", function (req, res) {
  regis.find({})
    .then((result) => {
      res.render("thuvien/select", { user_regis: result });
    })
    .catch((err) => console.log(err));
});

app.get("/update/:id", (req, res) => {
  regis.findById(req.params.id)
    .then((result) => res.render("thuvien/update", { user_id_regis: result }))
    .catch((err) => console.log(err));
});

app.post("/update/:id", (req, res) => {
  regis.findByIdAndUpdate(req.params.id, req.body).then(() => {
    res.redirect("/select");
  });
});

app.get("/delete/:id", (req, res) => {
  regis.findByIdAndDelete(req.params.id).then(() => {
    res.redirect("/select");
  });
});

// Trang chủ (Form mã loại)
app.get("/", function (req, res) {
  res.render("sach/form_sach");
});



// ===== LOẠI SÁCH =====
const loaisach = require("./models/loaisach");

// Form thêm loại sách
app.get("/loaisach", (req, res) => {
  res.render("loaisach/from_loaisach");
});

// Thêm loại sách (INSERT)
app.post("/loaisach/insert", (req, res) => {
  loaisach.create(req.body)
    .then(() => {
      console.log("Thêm loại sách thành công");
      res.redirect("/loaisach/select");
    })
    .catch((err) => {
      console.log(err);
      res.send("Lỗi khi thêm loại sách");
    });
});

// Danh sách loại sách (SELECT)
app.get("/loaisach/select", (req, res) => {
  loaisach.find({})
    .then((result) => {
      res.render("loaisach/select_loaisach", { loaisach: result });
    })
    .catch((err) => console.log(err));
});

// Hiển thị form update
app.get("/loaisach/update/:id", (req, res) => {
  loaisach.findById(req.params.id)
    .then((result) => {
      res.render("loaisach/update_loaisach", { loaisach_id: result });
    })
    .catch((err) => console.log(err));
});

// Xử lý update

app.post("/loaisach/update/:id", (req, res) => {
  loaisach.findByIdAndUpdate(req.params.id, req.body)
    .then(() => {
      console.log("Cập nhật thành công");
      res.redirect("/loaisach/select");
    })
    .catch((err) => console.log(err));
});

// Xóa loại sách
app.get("/loaisach/delete/:id", (req, res) => {
  loaisach.findByIdAndDelete(req.params.id)
    .then(() => {
      console.log("Xóa thành công");
      res.redirect("/loaisach/select");
    })
    .catch((err) => console.log(err));
});


// ===== Sách =====
const sach = require("./models/sach");

// Form thêm sách
app.get("/sach", (req, res) => {
  loaisach.find({})
    .then((result) => {
      res.render("sach/from_sach", { loaisach: result });
    })
    .catch((err) => {
      console.log(err);
      res.send("Lỗi khi tải sách");
    });
});

// Thêm loại sách (INSERT)
app.post("/sach/insert", (req, res) => {
  sach.create(req.body)
    .then(() => {
      console.log("Thêm sách thành công");
      res.redirect("/sach/select");
    })
    .catch((err) => {
      console.log(err);
      res.send("Lỗi khi thêm sách");
    });
});

// Danh sách loại sách (SELECT)
app.get("/sach/select", (req, res) => {
  sach.find({})
    .then((result) => {
      res.render("sach/select_sach", { sach: result });
    })
    .catch((err) => console.log(err));
});

// Hiển thị form update
app.get("/sach/update/:id", (req, res) => {
  Promise.all([sach.findById(req.params.id), loaisach.find({})])
    .then(([result, loaisachList]) => {
      res.render("sach/update_sach", { sach_id: result, loaisach: loaisachList });
    })
    .catch((err) => console.log(err));
});

// Xử lý update sách
app.post("/sach/update/:id", (req, res) => {
  sach.findByIdAndUpdate(req.params.id, req.body)
    .then(() => {
      console.log("Cập nhật thành công");
      res.redirect("/sach/select");
    })
    .catch((err) => console.log(err));
});

// Xóa sách
app.get("/sach/delete/:id", (req, res) => {
  sach.findByIdAndDelete(req.params.id)
    .then(() => {
      console.log("Xóa thành công");
      res.redirect("/sach/select");
    })
    .catch((err) => console.log(err));
});
// ===== TÀI KHOẢN NGƯỜI MƯỢN =====
const taikhoan = require("./models/taikhoan");

// Middleware kiểm tra đăng nhập
function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect("/nguoimuon/login");
  next();
}

// Form đăng ký
app.get("/nguoimuon/register", (req, res) => {
  res.render("nguoimuon/register");
});

// Xử lý đăng ký
app.post("/nguoimuon/register", (req, res) => {
  const { username, password, hoten, email } = req.body;

  bcrypt.hash(password, 10)
    .then((hashPassword) => {
      return taikhoan.create({ username, password: hashPassword, hoten, email });
    })
    .then(() => {
      console.log("Đăng ký thành công");
      res.redirect("/nguoimuon/login");
    })
    .catch((err) => {
      console.log(err);
      res.send("Lỗi khi đăng ký");
    });
});

// Form đăng nhập
app.get("/nguoimuon/login", (req, res) => {
  res.render("nguoimuon/login");
});

// Xử lý đăng nhập
app.post("/nguoimuon/login", (req, res) => {
  const { username, password } = req.body;

  taikhoan.findOne({ username: username })
    .then((user) => {
      if (!user) return res.send("Tài khoản không tồn tại");

      return bcrypt.compare(password, user.password)
        .then((match) => {
          if (!match) return res.send("Sai mật khẩu");

          req.session.user = user;
          res.redirect("/nguoimuon/books");
        });
    })
    .catch((err) => {
      console.log(err);
      res.send("Lỗi khi đăng nhập");
    });
});

// Đăng xuất
app.get("/nguoimuon/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/nguoimuon/login");
});

// Danh sách sách (không cần đăng nhập)
app.get("/nguoimuon/books", (req, res) => {
  sach.find({})
    .then((result) => {
      res.render("nguoimuon/books", { sach: result, user: req.session.user || null });
    })
    .catch((err) => console.log(err));
});

// Xử lý mượn sách (phải đăng nhập)
const muonsach = require("./models/muonsach");

// Danh sách sách đang mượn của user
app.get("/nguoimuon/mybooks", requireLogin, (req, res) => {
  muonsach.find({ username: req.session.user.username })
    .then((result) => {
      res.render("nguoimuon/mybooks", { danhsach: result, user: req.session.user });
    })
    .catch((err) => console.log(err));
});

// Trả sách
app.get("/nguoimuon/tra/:id", requireLogin, (req, res) => {
  muonsach.findById(req.params.id)
    .then((item) => {
      if (!item) return res.send("Không tìm thấy bản ghi mượn sách");

      return sach.findOneAndUpdate(
        { masach: item.masach },
        { $inc: { soluong: 1 } }
      ).then(() => {
        return muonsach.findByIdAndDelete(req.params.id);
      });
    })
    .then(() => {
      console.log("Trả sách thành công");
      res.redirect("/nguoimuon/mybooks");
    })
    .catch((err) => {
      console.log(err);
      res.send("Lỗi khi trả sách");
    });
});

app.get("/nguoimuon/muon/:id", requireLogin, (req, res) => {
  sach.findById(req.params.id)
    .then((item) => {
      if (!item) return res.send("Không tìm thấy sách");
      if (item.soluong <= 0) return res.send("Sách đã hết, không thể mượn");

      const ngaymuon = new Date().toLocaleDateString("vi-VN");

      return muonsach.create({
        username: req.session.user.username,
        hoten: req.session.user.hoten,
        masach: item.masach,
        tensach: item.tensach,
        ngaymuon: ngaymuon
      }).then(() => {
        return sach.findByIdAndUpdate(req.params.id, { soluong: item.soluong - 1 });
      });
    })
    .then(() => {
      console.log("Mượn sách thành công");
      res.redirect("/nguoimuon/books");
    })
    .catch((err) => {
      console.log(err);
      res.send("Lỗi khi mượn sách");
    });
});

// ===== QUẢN LÝ NGƯỜI MƯỢN SÁCH (ADMIN) =====

// Danh sách tất cả người đang mượn sách
app.get("/muonsach/select", (req, res) => {
  muonsach.find({})
    .then((result) => {
      res.render("muonsach/select_muonsach", { muonsach: result });
    })
    .catch((err) => console.log(err));
});

// Thu hồi sách (xóa bản ghi mượn + hoàn trả số lượng sách)
app.get("/muonsach/xoa/:id", (req, res) => {
  muonsach.findById(req.params.id)
    .then((item) => {
      if (!item) return res.send("Không tìm thấy bản ghi mượn sách");

      return sach.findOneAndUpdate(
        { masach: item.masach },
        { $inc: { soluong: 1 } }
      ).then(() => {
        return muonsach.findByIdAndDelete(req.params.id);
      });
    })
    .then(() => {
      console.log("Thu hồi sách thành công");
      res.redirect("/muonsach/select");
    })
    .catch((err) => {
      console.log(err);
      res.send("Lỗi khi thu hồi sách");
    });
});

// Chạy Server
app.listen(8000, () => {
  console.log("Server run port 8000: http://localhost:8000");
});