from sqlalchemy import select
from sqlalchemy.orm import Session

from database import engine
from models import Matkul

KODE = "IF25-21030"

with Session(engine) as db:
    lama = db.scalars(select(Matkul).where(Matkul.kode == KODE)).first()
    if lama:
        print(f"{KODE} sudah ada sejak run sebelumnya dengan id {lama.id}")
    else:
        baru = Matkul(kode=KODE, nama="Kecerdasan Buatan", sks=3)
        db.add(baru)
        db.commit()
        db.refresh(baru)
        print(f"{KODE} ditambahkan dengan id {baru.id}")

with Session(engine) as db:
    jumlah = len(db.scalars(select(Matkul)).all())
    print(f"jumlah mata kuliah di tabel: {jumlah}")
