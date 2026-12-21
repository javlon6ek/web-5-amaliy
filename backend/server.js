const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const FAYL = path.join(__dirname, "data.json");
const KATEGORIYALAR = ["soch", "soqol", "kombo", "bolalar", "parvarish"];

app.use(cors());
app.use(express.json());

function oqi() {
  return JSON.parse(fs.readFileSync(FAYL, "utf8"));
}

function yoz(royxat) {
  fs.writeFileSync(FAYL, JSON.stringify(royxat, null, 2) + "\n", "utf8");
}

function musbatSonmi(qiymat) {
  return typeof qiymat === "number" && Number.isFinite(qiymat) && qiymat > 0;
}

function tekshir(tana) {
  if (!tana || typeof tana !== "object" || Array.isArray(tana)) {
    return { xato: "So'rov tanasi JSON obyekt bo'lishi kerak" };
  }

  const nomi = typeof tana.nomi === "string" ? tana.nomi.trim() : "";
  if (nomi === "") {
    return { xato: "nomi majburiy" };
  }
  if (nomi.length > 80) {
    return { xato: "nomi 80 belgidan oshmasin" };
  }

  if (!KATEGORIYALAR.includes(tana.kategoriya)) {
    return { xato: "kategoriya quyidagilardan biri bo'lishi kerak: " + KATEGORIYALAR.join(", ") };
  }

  if (!musbatSonmi(tana.narx)) {
    return { xato: "narx musbat son bo'lishi kerak" };
  }

  let davomiylik = 30;
  if (tana.davomiylik !== undefined) {
    if (!musbatSonmi(tana.davomiylik)) {
      return { xato: "davomiylik musbat son bo'lishi kerak" };
    }
    davomiylik = tana.davomiylik;
  }

  let mavjud = true;
  if (tana.mavjud !== undefined) {
    if (typeof tana.mavjud !== "boolean") {
      return { xato: "mavjud true yoki false bo'lishi kerak" };
    }
    mavjud = tana.mavjud;
  }

  let tavsif = "";
  if (tana.tavsif !== undefined) {
    if (typeof tana.tavsif !== "string" || tana.tavsif.length > 300) {
      return { xato: "tavsif matn bo'lishi va 300 belgidan oshmasligi kerak" };
    }
    tavsif = tana.tavsif.trim();
  }

  let teglar = [];
  if (tana.teglar !== undefined) {
    if (!Array.isArray(tana.teglar) || !tana.teglar.every(function (teg) { return typeof teg === "string"; })) {
      return { xato: "teglar matnlar massivi bo'lishi kerak" };
    }
    teglar = tana.teglar.map(function (teg) { return teg.trim(); }).filter(function (teg) { return teg !== ""; });
  }

  let rasm = "rasmlar/" + tana.kategoriya + ".svg";
  if (tana.rasm !== undefined) {
    if (typeof tana.rasm !== "string" || tana.rasm.trim() === "") {
      return { xato: "rasm manzili matn bo'lishi kerak" };
    }
    rasm = tana.rasm.trim();
  }

  return { qiymat: { nomi, kategoriya: tana.kategoriya, narx: tana.narx, davomiylik, mavjud, tavsif, teglar, rasm } };
}

function idOl(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) ? id : null;
}

app.get("/api/xizmatlar", function (req, res) {
  const q = String(req.query.q || "").trim().toLowerCase();
  let royxat = oqi();
  if (q !== "") {
    royxat = royxat.filter(function (x) {
      return x.nomi.toLowerCase().includes(q) || x.tavsif.toLowerCase().includes(q);
    });
  }
  res.status(200).json(royxat);
});

app.get("/api/xizmatlar/:id", function (req, res) {
  const id = idOl(req);
  const xizmat = oqi().find(function (x) { return x.id === id; });
  if (!xizmat) {
    return res.status(404).json({ xato: "Xizmat topilmadi" });
  }
  res.status(200).json(xizmat);
});

app.post("/api/xizmatlar", function (req, res) {
  const natija = tekshir(req.body);
  if (natija.xato) {
    return res.status(400).json({ xato: natija.xato });
  }
  const royxat = oqi();
  const engKattaId = royxat.reduce(function (eng, x) { return x.id > eng ? x.id : eng; }, 0);
  const yangi = { id: engKattaId + 1, ...natija.qiymat };
  royxat.push(yangi);
  yoz(royxat);
  res.status(201).json(yangi);
});

app.put("/api/xizmatlar/:id", function (req, res) {
  const id = idOl(req);
  const royxat = oqi();
  const indeks = royxat.findIndex(function (x) { return x.id === id; });
  if (indeks === -1) {
    return res.status(404).json({ xato: "Xizmat topilmadi" });
  }
  const natija = tekshir(req.body);
  if (natija.xato) {
    return res.status(400).json({ xato: natija.xato });
  }
  royxat[indeks] = { id, ...natija.qiymat };
  yoz(royxat);
  res.status(200).json(royxat[indeks]);
});

app.delete("/api/xizmatlar/:id", function (req, res) {
  const id = idOl(req);
  const royxat = oqi();
  const indeks = royxat.findIndex(function (x) { return x.id === id; });
  if (indeks === -1) {
    return res.status(404).json({ xato: "Xizmat topilmadi" });
  }
  const ochirilgan = royxat.splice(indeks, 1)[0];
  yoz(royxat);
  res.status(200).json({ xabar: "Xizmat o'chirildi", ochirilgan });
});

app.use(function (req, res) {
  res.status(404).json({ xato: "Manzil topilmadi" });
});

app.use(function (err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ xato: "JSON formati noto'g'ri" });
  }
  console.error(err);
  res.status(500).json({ xato: "Serverda xatolik yuz berdi" });
});

app.listen(PORT, function () {
  console.log("Server ishga tushdi: http://localhost:" + PORT);
});
