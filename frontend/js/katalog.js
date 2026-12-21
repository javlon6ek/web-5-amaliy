const API_MANZIL = "http://localhost:3000/api/xizmatlar";

const kategoriyaNomlari = {
  soch: "Soch olish",
  soqol: "Soqol va mo'ylov",
  kombo: "Kombo xizmatlar",
  bolalar: "Bolalar uchun",
  parvarish: "Parvarish"
};

let mahsulotlar = [];

const konteyner = document.getElementById("konteyner");
const qidiruv = document.getElementById("qidiruv");
const kategoriya = document.getElementById("kategoriya");
const tartib = document.getElementById("tartib");
const faqatSevimli = document.getElementById("faqat-sevimli");
const soni = document.getElementById("soni");
const boshXabar = document.getElementById("bosh-xabar");
const holat = document.getElementById("holat");

const qoshForma = document.getElementById("qosh-forma");
const qoshTugma = document.getElementById("qosh-tugma");
const qoshMuvaffaqiyat = document.getElementById("qosh-muvaffaqiyat");
const qoshXato = document.getElementById("qosh-xato");

function holatniKorsat(matn, tur) {
  holat.textContent = matn;
  if (tur === "xato") {
    holat.className = "holat xato-xabar";
  } else if (tur === "yuklanmoqda") {
    holat.className = "holat yuklanmoqda";
  } else {
    holat.className = "holat";
  }
}

function xatoMatni(xato) {
  if (xato.name === "TypeError") {
    return "Serverga ulanib bo'lmadi. Backend papkasida «node server.js» ishga tushirilganini tekshiring.";
  }
  return xato.message;
}

async function sorov(manzil, sozlamalar) {
  const javob = await fetch(manzil, sozlamalar);
  let tana = null;
  try {
    tana = await javob.json();
  } catch (xato) {
    tana = null;
  }
  if (!javob.ok) {
    throw new Error(tana && tana.xato ? tana.xato : "Server xatosi (" + javob.status + ")");
  }
  return tana;
}

function statistikaniChiqar() {
  const jami = mahsulotlar.reduce(function (hisob) { return hisob + 1; }, 0);
  document.getElementById("stat-jami").textContent = jami;

  if (jami === 0) {
    document.getElementById("stat-ortacha").textContent = "—";
    document.getElementById("stat-qimmat").textContent = "—";
    return;
  }

  const narxlarYigindisi = mahsulotlar.reduce(function (yigindi, m) { return yigindi + m.narx; }, 0);
  const ortachaNarx = Math.round(narxlarYigindisi / jami);
  const engYuqoriNarx = mahsulotlar.reduce(function (eng, m) { return m.narx > eng ? m.narx : eng; }, 0);
  const engQimmat = mahsulotlar.find(function (m) { return m.narx === engYuqoriNarx; });

  document.getElementById("stat-ortacha").textContent = narxniFormatla(ortachaNarx) + " so'm";
  document.getElementById("stat-qimmat").textContent = engQimmat.nomi;
}

function kategoriyalarniToldir() {
  const variantlar = Object.keys(kategoriyaNomlari).map(function (kod) {
    const variant = document.createElement("option");
    variant.value = kod;
    variant.textContent = kategoriyaNomlari[kod];
    return variant;
  });
  kategoriya.append(...variantlar);
}

function sevimliHolatiniQoy(tugma, sevimlimi) {
  tugma.setAttribute("aria-pressed", String(sevimlimi));
  tugma.textContent = sevimlimi ? "\u2665 Sevimli" : "\u2661 Saqlash";
}

function kartaYasa(element) {
  const karta = document.createElement("article");
  karta.className = "karta";
  karta.dataset.id = element.id;

  if (!element.mavjud) {
    const belgi = document.createElement("span");
    belgi.className = "belgi";
    belgi.textContent = "Hozircha yo'q";
    karta.append(belgi);
  } else if (element.teglar.includes("mashhur")) {
    const belgi = document.createElement("span");
    belgi.className = "belgi";
    belgi.textContent = "Mashhur";
    karta.append(belgi);
  }

  const rasm = document.createElement("img");
  rasm.className = "karta-rasm";
  rasm.src = element.rasm;
  rasm.alt = element.nomi;
  rasm.width = 400;
  rasm.height = 250;
  rasm.loading = "lazy";

  const sarlavha = document.createElement("h3");
  sarlavha.textContent = element.nomi;

  const kategoriyaMatni = document.createElement("p");
  kategoriyaMatni.className = "izoh";
  kategoriyaMatni.textContent = kategoriyaNomlari[element.kategoriya];

  const narx = document.createElement("p");
  narx.className = "karta-narx";
  narx.textContent = narxniFormatla(element.narx) + " so'm \u00B7 " + element.davomiylik + " daqiqa";

  const teglar = document.createElement("div");
  teglar.className = "teglar";
  element.teglar.forEach(function (tegNomi) {
    const teg = document.createElement("span");
    teg.className = "teg";
    teg.textContent = tegNomi;
    teglar.append(teg);
  });

  const tugmalar = document.createElement("div");
  tugmalar.className = "karta-tugmalar";

  const batafsil = document.createElement("button");
  batafsil.type = "button";
  batafsil.className = "tugma";
  batafsil.dataset.amal = "batafsil";
  batafsil.textContent = "Batafsil";

  const sevimli = document.createElement("button");
  sevimli.type = "button";
  sevimli.className = "sevimli-tugma";
  sevimli.dataset.amal = "sevimli";
  sevimliHolatiniQoy(sevimli, sevimlilarniOl().includes(element.id));

  const ochirish = document.createElement("button");
  ochirish.type = "button";
  ochirish.className = "ochirish-tugma";
  ochirish.dataset.amal = "ochirish";
  ochirish.textContent = "O'chirish";

  tugmalar.append(batafsil, sevimli, ochirish);
  karta.append(rasm, sarlavha, kategoriyaMatni, narx, teglar, tugmalar);
  return karta;
}

function chiqar(royxat) {
  konteyner.textContent = "";
  const parcha = document.createDocumentFragment();
  royxat.forEach(function (element) {
    parcha.append(kartaYasa(element));
  });
  konteyner.append(parcha);

  soni.textContent = royxat.length;
  boshXabar.hidden = royxat.length !== 0;
}

function saralash(royxat, usul) {
  const nusxa = [...royxat];
  if (usul === "narx-osish") {
    nusxa.sort(function (a, b) { return a.narx - b.narx; });
  } else if (usul === "narx-kamayish") {
    nusxa.sort(function (a, b) { return b.narx - a.narx; });
  } else if (usul === "nom") {
    nusxa.sort(function (a, b) { return a.nomi.localeCompare(b.nomi, "uz"); });
  }
  return nusxa;
}

function yangila() {
  const soz = qidiruv.value.trim().toLowerCase();
  const tanlanganKategoriya = kategoriya.value;
  const sevimlilar = sevimlilarniOl();

  const filtrlangan = mahsulotlar.filter(function (m) {
    const nomiMos = m.nomi.toLowerCase().includes(soz);
    const kategoriyaMos = tanlanganKategoriya === "hammasi" || m.kategoriya === tanlanganKategoriya;
    const sevimliMos = !faqatSevimli.checked || sevimlilar.includes(m.id);
    return nomiMos && kategoriyaMos && sevimliMos;
  });

  chiqar(saralash(filtrlangan, tartib.value));
}

async function yukla(muvaffaqiyatXabari) {
  holatniKorsat("Yuklanmoqda...", "yuklanmoqda");
  try {
    mahsulotlar = await sorov(API_MANZIL);
    holatniKorsat(muvaffaqiyatXabari || "", "");
    statistikaniChiqar();
    yangila();
  } catch (xato) {
    mahsulotlar = [];
    statistikaniChiqar();
    konteyner.textContent = "";
    soni.textContent = "0";
    boshXabar.hidden = true;
    holatniKorsat(xatoMatni(xato), "xato");
  }
}

async function elementniOchir(id, tugma) {
  const element = mahsulotlar.find(function (m) { return m.id === id; });
  if (!element) {
    return;
  }
  if (!window.confirm("«" + element.nomi + "» xizmatini o'chirmoqchimisiz?")) {
    return;
  }

  tugma.disabled = true;
  try {
    await sorov(API_MANZIL + "/" + id, { method: "DELETE" });
    if (sevimlilarniOl().includes(id)) {
      sevimliniAlmashtir(id);
    }
    await yukla("«" + element.nomi + "» o'chirildi.");
  } catch (xato) {
    tugma.disabled = false;
    holatniKorsat(xatoMatni(xato), "xato");
  }
}

function songaAylantir(matn) {
  return matn.trim() === "" ? null : Number(matn);
}

konteyner.addEventListener("click", function (e) {
  const tugma = e.target.closest("button[data-amal]");
  if (!tugma || !konteyner.contains(tugma)) {
    return;
  }
  const karta = tugma.closest(".karta");
  const id = Number(karta.dataset.id);
  const amal = tugma.dataset.amal;

  if (amal === "batafsil") {
    const element = mahsulotlar.find(function (m) { return m.id === id; });
    modalOchish(element);
  } else if (amal === "sevimli") {
    const sevimlimi = sevimliniAlmashtir(id);
    if (faqatSevimli.checked) {
      yangila();
    } else {
      sevimliHolatiniQoy(tugma, sevimlimi);
    }
  } else if (amal === "ochirish") {
    elementniOchir(id, tugma);
  }
});

qoshForma.addEventListener("submit", async function (e) {
  e.preventDefault();
  qoshXato.hidden = true;
  qoshMuvaffaqiyat.hidden = true;

  const yangi = {
    nomi: qoshForma.elements["nomi"].value,
    kategoriya: qoshForma.elements["kategoriya"].value,
    narx: songaAylantir(qoshForma.elements["narx"].value),
    tavsif: qoshForma.elements["tavsif"].value,
    mavjud: qoshForma.elements["mavjud"].checked
  };
  const davomiylik = qoshForma.elements["davomiylik"].value;
  if (davomiylik.trim() !== "") {
    yangi.davomiylik = Number(davomiylik);
  }

  qoshTugma.disabled = true;
  try {
    const yaratilgan = await sorov(API_MANZIL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(yangi)
    });
    qoshForma.reset();
    qoshMuvaffaqiyat.textContent = "«" + yaratilgan.nomi + "» qo'shildi.";
    qoshMuvaffaqiyat.hidden = false;
    await yukla();
  } catch (xato) {
    qoshXato.textContent = xatoMatni(xato);
    qoshXato.hidden = false;
  } finally {
    qoshTugma.disabled = false;
  }
});

qidiruv.addEventListener("input", yangila);
kategoriya.addEventListener("change", yangila);
tartib.addEventListener("change", yangila);
faqatSevimli.addEventListener("change", yangila);

kategoriyalarniToldir();
faqatSevimli.checked = location.hash === "#sevimlilar";
yukla();
