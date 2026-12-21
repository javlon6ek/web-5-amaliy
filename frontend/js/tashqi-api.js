const DAVLAT_API = "https://restcountries.com/v3.1/name/";
const SORALGAN_MAYDONLAR = "name,capital,population,area,region,flags,currencies,languages";

const qidiruvForma = document.getElementById("qidiruv-forma");
const davlatMaydoni = document.getElementById("davlat");
const qidirTugma = document.getElementById("qidir-tugma");
const holatMatni = document.getElementById("holat");
const natijaKonteyner = document.getElementById("natija");

function holatniKorsat(matn, tur) {
  holatMatni.textContent = matn;
  if (tur === "xato") {
    holatMatni.className = "holat xato-xabar";
  } else if (tur === "yuklanmoqda") {
    holatMatni.className = "holat yuklanmoqda";
  } else {
    holatMatni.className = "holat";
  }
}

function qatorYasa(nom, qiymat) {
  const qator = document.createElement("p");
  qator.className = "karta-qator";
  const belgi = document.createElement("strong");
  belgi.textContent = nom + ": ";
  qator.append(belgi, document.createTextNode(qiymat));
  return qator;
}

function davlatKartasi(davlat) {
  const karta = document.createElement("article");
  karta.className = "karta";

  const bayroq = document.createElement("img");
  bayroq.className = "bayroq";
  bayroq.src = davlat.flags.svg || davlat.flags.png;
  bayroq.alt = davlat.flags.alt || davlat.name.common + " bayrog'i";
  bayroq.loading = "lazy";

  const sarlavha = document.createElement("h3");
  sarlavha.textContent = davlat.name.common;

  const poytaxt = davlat.capital && davlat.capital.length > 0 ? davlat.capital.join(", ") : "ma'lumot yo'q";
  const valyuta = davlat.currencies
    ? Object.values(davlat.currencies).map(function (v) {
        return v.symbol ? v.name + " (" + v.symbol + ")" : v.name;
      }).join(", ")
    : "ma'lumot yo'q";
  const tillar = davlat.languages ? Object.values(davlat.languages).join(", ") : "ma'lumot yo'q";

  karta.append(
    bayroq,
    sarlavha,
    qatorYasa("Rasmiy nomi", davlat.name.official),
    qatorYasa("Poytaxt", poytaxt),
    qatorYasa("Aholi", narxniFormatla(davlat.population) + " kishi"),
    qatorYasa("Maydon", narxniFormatla(Math.round(davlat.area)) + " km²"),
    qatorYasa("Mintaqa", davlat.region),
    qatorYasa("Valyuta", valyuta),
    qatorYasa("Tillar", tillar)
  );
  return karta;
}

function davlatlarniChiqar(royxat) {
  natijaKonteyner.textContent = "";
  royxat.slice(0, 12).forEach(function (davlat) {
    natijaKonteyner.append(davlatKartasi(davlat));
  });
}

async function qidir(nom) {
  natijaKonteyner.textContent = "";
  holatniKorsat("Yuklanmoqda...", "yuklanmoqda");
  qidirTugma.disabled = true;

  try {
    const javob = await fetch(DAVLAT_API + encodeURIComponent(nom) + "?fields=" + SORALGAN_MAYDONLAR);
    if (!javob.ok) {
      if (javob.status === 404) {
        throw new Error("«" + nom + "» nomli davlat topilmadi. Nomni inglizcha yozib ko'ring.");
      }
      throw new Error("Server xatosi (" + javob.status + "). Keyinroq urinib ko'ring.");
    }
    const malumot = await javob.json();
    davlatlarniChiqar(malumot);
    holatniKorsat("Topilgan natijalar: " + malumot.length, "");
  } catch (xato) {
    if (xato.name === "TypeError") {
      holatniKorsat("Internetga ulanib bo'lmadi. Ulanishni tekshirib, qayta urinib ko'ring.", "xato");
    } else {
      holatniKorsat("Xatolik: " + xato.message, "xato");
    }
  } finally {
    qidirTugma.disabled = false;
  }
}

qidiruvForma.addEventListener("submit", function (e) {
  e.preventDefault();
  const nom = davlatMaydoni.value.trim();
  if (nom === "") {
    holatniKorsat("Davlat nomini kiriting.", "xato");
    davlatMaydoni.focus();
    return;
  }
  qidir(nom);
});
