"use client";

import { useEffect, useState } from "react";
import { API } from "../../lib/api";

const KOSONG = { kode: "", nama: "", sks: "" };
const KOLOM = [
  { nama: "kode", label: "Kode", contoh: "IF25-21030" },
  { nama: "nama", label: "Nama", contoh: "Kecerdasan Buatan" },
  { nama: "sks", label: "SKS", contoh: "3" },
];

export default function HalamanKrs() {
  const [matkul, setMatkul] = useState([]);
  const [form, setForm] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState("");

  async function muat() {
    try {
      const res = await fetch(`${API}/matkul?batas=50`);
      if (!res.ok) throw new Error(`server membalas ${res.status}`);
      setMatkul(await res.json());
    } catch (err) {
      console.error("Gagal memuat mata kuliah:", err.message);
      setPesan(`Gagal memuat mata kuliah: ${err.message}`);
    }
  }

  useEffect(() => {
    muat();
  }, []);

  function ubah(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function kirim(e) {
    e.preventDefault();
    setGalat({});
    setPesan("");
    const res = await fetch(`${API}/matkul`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sks: form.sks === "" ? null : form.sks }),
    });
    const data = await res.json();
    if (res.status === 422) {
      const perKolom = {};
      for (const d of data.detail) {
        const kolom = d.loc[d.loc.length - 1];
        perKolom[kolom] ??= d.msg;
      }
      setGalat(perKolom);
      return;
    }
    if (res.status === 409) {
      setGalat({ kode: data.detail });
      return;
    }
    if (res.status === 201) {
      setPesan(`Berhasil: ${data.kode} ${data.nama} ditambahkan`);
      setForm(KOSONG);
      muat();
    }
  }

  async function hapus(kode) {
    const res = await fetch(`${API}/matkul/${kode}`, { method: "DELETE" });
    if (res.status === 204) muat();
  }

  return (
    <main>
      <h1>Tabel KRS</h1>
      <table>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama</th>
            <th>SKS</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {matkul.map((m) => (
            <tr key={m.kode}>
              <td>{m.kode}</td>
              <td>{m.nama}</td>
              <td>{m.sks}</td>
              <td>
                <button onClick={() => hapus(m.kode)}>Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Tambah mata kuliah</h2>
      <form onSubmit={kirim} noValidate>
        {KOLOM.map((k) => (
          <label key={k.nama}>
            {k.label}
            <input
              name={k.nama}
              value={form[k.nama]}
              placeholder={k.contoh}
              onChange={ubah}
              aria-invalid={galat[k.nama] ? "true" : "false"}
            />
            {galat[k.nama] && (
              <span className="galat" role="alert">
                {galat[k.nama]}
              </span>
            )}
          </label>
        ))}
        <button type="submit">Simpan</button>
        {pesan && <p className="berhasil">{pesan}</p>}
      </form>
    </main>
  );
}
