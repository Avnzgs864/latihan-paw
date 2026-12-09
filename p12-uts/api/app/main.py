from datetime import date
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from ai import SaranIn, SaranOut, batasi_permintaan, sarankan_kategori
from database import get_db
from models import Kategori, Latihan

app = FastAPI(title="API Jurnal Latihan Olahraga")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]


class KategoriOut(BaseModel):
    id: int
    nama: str
    deskripsi: str | None


class LatihanIn(BaseModel):
    judul: str = Field(min_length=3, max_length=100, examples=["Lari Sore"])
    kategori: str = Field(examples=["Kardio"])
    tanggal: date
    durasi: int = Field(ge=1, le=1440, description="dalam menit")
    kalori: int = Field(ge=0, le=10000, description="dalam kkal")


class LatihanOut(BaseModel):
    id: int
    judul: str
    kategori: str
    tanggal: date
    durasi: int
    kalori: int


def ke_out(latihan: Latihan) -> LatihanOut:
    return LatihanOut(
        id=latihan.id,
        judul=latihan.judul,
        kategori=latihan.kategori.nama,
        tanggal=latihan.tanggal,
        durasi=latihan.durasi,
        kalori=latihan.kalori,
    )


def cari_latihan(db: Session, id: int) -> Latihan:
    latihan = db.get(Latihan, id, options=[joinedload(Latihan.kategori)])
    if latihan is None:
        raise HTTPException(status_code=404, detail=f"Latihan dengan id {id} tidak ditemukan")
    return latihan


def cari_kategori(db: Session, nama: str) -> Kategori:
    kategori = db.scalars(select(Kategori).where(Kategori.nama == nama)).first()
    if kategori is None:
        raise HTTPException(
            status_code=422,
            detail=[{"loc": ["body", "kategori"], "msg": f"Kategori {nama} tidak dikenal", "type": "value_error"}],
        )
    return kategori


@app.get("/")
def beranda():
    return {"pesan": "API Jurnal Latihan Olahraga berjalan", "docs": "/docs"}


@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: DB):
    return db.scalars(select(Kategori).order_by(Kategori.id)).all()


@app.get("/latihan", response_model=list[LatihanOut])
def daftar_latihan(db: DB, kategori: str | None = None):
    q = select(Latihan).join(Latihan.kategori).options(joinedload(Latihan.kategori))
    if kategori:
        q = q.where(Kategori.nama == kategori)
    q = q.order_by(Latihan.tanggal.desc(), Latihan.id.desc())
    return [ke_out(l) for l in db.scalars(q)]


@app.get("/latihan/{id}", response_model=LatihanOut)
def detail_latihan(id: int, db: DB):
    return ke_out(cari_latihan(db, id))


@app.post("/latihan", response_model=LatihanOut, status_code=status.HTTP_201_CREATED)
def tambah_latihan(data: LatihanIn, db: DB):
    kategori = cari_kategori(db, data.kategori)
    baru = Latihan(**data.model_dump(exclude={"kategori"}), kategori=kategori)
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return ke_out(baru)


@app.put("/latihan/{id}", response_model=LatihanOut)
def ubah_latihan(id: int, data: LatihanIn, db: DB):
    latihan = cari_latihan(db, id)
    latihan.kategori = cari_kategori(db, data.kategori)
    for kolom, nilai in data.model_dump(exclude={"kategori"}).items():
        setattr(latihan, kolom, nilai)
    db.commit()
    db.refresh(latihan)
    return ke_out(latihan)


@app.delete("/latihan/{id}", status_code=status.HTTP_204_NO_CONTENT)
def hapus_latihan(id: int, db: DB):
    db.delete(cari_latihan(db, id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.post("/ai/saran-kategori", response_model=SaranOut, dependencies=[Depends(batasi_permintaan)])
async def saran_kategori(data: SaranIn):
    return await sarankan_kategori(data)
