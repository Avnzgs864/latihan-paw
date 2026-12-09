"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";
import { API } from "../lib/api";

const BATAS_SKS = 20 + 2;

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");
  const [diambil, setDiambil] = useState([]);

  useEffect(() => {
    fetch(`${API}/matkul?batas=50`)
      .then((res) => {
        if (!res.ok) throw new Error(`server membalas ${res.status}`);
        return res.json();
      })
      .then(setMatkul)
      .catch((err) => {
        console.error("Gagal memuat mata kuliah:", err.message);
        setGalat(`Gagal memuat mata kuliah: ${err.message}`);
      })
      .finally(() => setMemuat(false));
  }, []);

  const totalSks = matkul
    .filter((m) => diambil.includes(m.kode))
    .reduce((n, m) => n + m.sks, 0);

  function ambil(m) {
    if (totalSks + m.sks > BATAS_SKS) return;
    setDiambil([...diambil, m.kode]);
  }

  return (
    <main>
      <h1>Mata kuliah</h1>
      <p>
        Total SKS: <strong>{totalSks}</strong> / {BATAS_SKS}
      </p>
      {totalSks >= BATAS_SKS && <p role="alert">Batas SKS tercapai</p>}
      {memuat && <p>Memuat mata kuliah...</p>}
      {galat && <p role="alert">{galat}</p>}
      {matkul.map((m) => {
        const sudah = diambil.includes(m.kode);
        return (
          <KartuMatkul key={m.kode} kode={m.kode} nama={m.nama} sks={m.sks}>
            <button onClick={() => ambil(m)} disabled={sudah || totalSks + m.sks > BATAS_SKS}>
              {sudah ? "Sudah diambil" : "Ambil mata kuliah"}
            </button>
          </KartuMatkul>
        );
      })}
    </main>
  );
}
