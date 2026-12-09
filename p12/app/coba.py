from sqlalchemy import select
from sqlalchemy.orm import Session

from database import engine
from models import Matkul

with Session(engine) as db:
    q = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    for m in db.scalars(q):
        print(f"{m.kode}  {m.nama}  ({m.sks} SKS)")
