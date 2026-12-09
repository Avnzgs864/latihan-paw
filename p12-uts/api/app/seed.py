import json
from datetime import date
from pathlib import Path

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from database import engine
from models import Kategori, Latihan

BERKAS = Path(__file__).resolve().parents[2] / "web" / "public" / "data" / "koleksi.json"

with Session(engine) as db:
    if db.scalar(select(func.count()).select_from(Latihan)):
        print("tabel latihan sudah berisi data, seed dilewati")
    else:
        kategori = {k.nama: k for k in db.scalars(select(Kategori))}
        data = json.loads(BERKAS.read_text(encoding="utf-8"))
        for d in data:
            db.add(
                Latihan(
                    judul=d["judul"],
                    kategori=kategori[d["kategori"]],
                    tanggal=date.fromisoformat(d["tanggal"]),
                    durasi=d["durasi"],
                    kalori=d["kalori"],
                )
            )
        db.commit()
        print(f"{len(data)} latihan dimasukkan dari {BERKAS.name}")
