"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { API } from "../../../lib/api";

export default function DetailMatkul() {
  const { kode } = useParams();
  const [matkul, setMatkul] = useState(null);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    fetch(`${API}/matkul/${kode}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail);
        setMatkul(data);
      })
      .catch((err) => setGalat(err.message));
  }, [kode]);

  return (
    <main>
      <p>
        <Link href="/">Kembali</Link>
      </p>
      {!matkul && !galat && <p>Memuat mata kuliah...</p>}
      {galat && <p role="alert">{galat}</p>}
      {matkul && (
        <>
          <h1>{matkul.nama}</h1>
          <p>Kode: {matkul.kode}</p>
          <p>SKS: {matkul.sks}</p>
        </>
      )}
    </main>
  );
}
