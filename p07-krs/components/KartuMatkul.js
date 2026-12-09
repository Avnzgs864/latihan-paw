import Link from "next/link";
import gaya from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks, children }) {
  return (
    <article className={gaya.kartu}>
      <h2>
        <Link href={`/matkul/${kode}`}>{nama}</Link>
      </h2>
      <p className={gaya.kode}>
        {kode} · {sks} SKS
      </p>
      {children}
    </article>
  );
}
