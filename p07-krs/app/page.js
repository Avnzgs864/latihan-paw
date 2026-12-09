"use client";

import { useEffect, useState } from "react";

const API = "http://localhost:8000";
const KOSONG = { kode: "", nama: "", sks: "" };

export default function HalamanKrs() {
  const [matkul, setMatkul] = useState([]);
  const [status, setStatus] = useState("Menghubungi server...");
  const [gagal, setGagal] = useState(false);
  const [form, setForm] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [info, setInfo] = useState("");

  async function muatMatkul() {
    try {
      const res = await fetch(`${API}/matkul?batas=50`);
      if (!res.ok) throw new Error(`Server membalas ${res.status}`);
      setMatkul(await res.json());
      setStatus(`Terhubung ke ${API}`);
      setGagal(false);
    } catch (err) {
      console.error("Gagal memuat mata kuliah:", err.message);
      setStatus(`Tidak bisa memuat data dari ${API} (${err.message})`);
      setGagal(true);
    }
  }

  useEffect(() => {
    muatMatkul();
  }, []);

  function ubahKolom(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function simpan(e) {
    e.preventDefault();
    setGalat({});
    setInfo("");
    const body = { kode: form.kode, nama: form.nama, sks: form.sks === "" ? null : form.sks };
    try {
      const res = await fetch(`${API}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.status === 422) {
        const perKolom = {};
        for (const d of data.detail) {
          const kolom = d.loc[d.loc.length - 1];
          if (!perKolom[kolom]) perKolom[kolom] = d.msg;
        }
        setGalat(perKolom);
        return;
      }
      if (res.status === 409) {
        setGalat({ kode: data.detail });
        return;
      }
      if (!res.ok) throw new Error(`Server membalas ${res.status}`);
      setInfo(`${data.kode} - ${data.nama} berhasil ditambahkan`);
      setForm(KOSONG);
      muatMatkul();
    } catch (err) {
      console.error("Gagal menyimpan:", err.message);
      setInfo(`Gagal menyimpan: ${err.message}`);
    }
  }

  async function hapus(kode) {
    const res = await fetch(`${API}/matkul/${kode}`, { method: "DELETE" });
    if (res.status === 204) muatMatkul();
  }

  const totalSks = matkul.reduce((n, m) => n + m.sks, 0);

  return (
    <main>
      <h1>Kartu Rencana Studi</h1>
      <p className={gagal ? "status galat" : "status"}>{status}</p>

      <section>
        <h2>Daftar Mata Kuliah</h2>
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
                  <button className="hapus" onClick={() => hapus(m.kode)}>
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="total">Total SKS: {totalSks}</p>
      </section>

      <section>
        <h2>Tambah Mata Kuliah</h2>
        <form onSubmit={simpan} noValidate>
          {[
            { name: "kode", label: "Kode", placeholder: "IF2201" },
            { name: "nama", label: "Nama", placeholder: "Pemrograman Berbasis Objek" },
            { name: "sks", label: "SKS", placeholder: "3" },
          ].map((k) => (
            <div className="kolom" key={k.name}>
              <label htmlFor={k.name}>{k.label}</label>
              <input
                id={k.name}
                name={k.name}
                value={form[k.name]}
                placeholder={k.placeholder}
                onChange={ubahKolom}
                className={galat[k.name] ? "salah" : ""}
              />
              {galat[k.name] && <p className="pesan-salah">{galat[k.name]}</p>}
            </div>
          ))}
          <button type="submit">Simpan</button>
          {info && <p className="pesan-ok">{info}</p>}
        </form>
      </section>
    </main>
  );
}
