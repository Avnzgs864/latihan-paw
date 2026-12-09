"use client";

import { useRef, useState } from "react";
import { API_AI } from "../../lib/api";

const PESAN_GALAT = {
  502: "Jawaban AI tidak sesuai format. Coba tekan Ringkas lagi.",
  503: "Layanan AI belum siap. Coba lagi beberapa saat lagi.",
};

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [hasil, setHasil] = useState(null);
  const [suntingan, setSuntingan] = useState("");
  const [galat, setGalat] = useState("");
  const [status, setStatus] = useState("");
  const kendali = useRef(null);

  async function ringkas() {
    kendali.current = new AbortController();
    setMemuat(true);
    setGalat("");
    setStatus("");
    setHasil(null);
    try {
      const r = await fetch(`${API_AI}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kendali.current.signal,
      });
      const data = await r.json();
      if (r.status === 422) {
        setGalat(`Teks belum sesuai: ${data.detail[0].msg}`);
        return;
      }
      if (!r.ok) {
        setGalat(PESAN_GALAT[r.status] ?? `Gagal meringkas (kode ${r.status}). Coba lagi.`);
        return;
      }
      setHasil(data);
      setSuntingan(data.poin.map((p) => `- ${p}`).join("\n"));
    } catch (e) {
      if (e.name === "AbortError") {
        setStatus("Dibatalkan. Teks kamu masih ada, silakan ubah atau ringkas lagi.");
      } else {
        setGalat("Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.");
      }
    } finally {
      setMemuat(false);
    }
  }

  function batal() {
    kendali.current?.abort();
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>
      <div style={{ display: "grid", gap: 12 }}>
        <label>
          Teks pengumuman
          <textarea rows={8} value={teks} onChange={(e) => setTeks(e.target.value)} placeholder="Tempel pengumuman minimal 50 karakter" />
        </label>
        <div className="tombol">
          <button onClick={ringkas} disabled={memuat || teks.trim() === ""}>Ringkas</button>
          {memuat && <button onClick={batal}>Batal</button>}
        </div>
        <p role="status" aria-live="polite">
          {memuat ? "Meringkas, biasanya 10 sampai 60 detik..." : status}
        </p>
        {galat && <p role="alert">{galat}</p>}
      </div>

      {hasil && (
        <section className="hasil">
          <div>
            <span className="label-ai">Dibuat AI, periksa sebelum dipakai</span>
            <span className="kategori">{hasil.kategori}</span>
          </div>
          <label>
            Ringkasan (bisa diedit)
            <textarea rows={5} value={suntingan} onChange={(e) => setSuntingan(e.target.value)} />
          </label>
        </section>
      )}
    </main>
  );
}
