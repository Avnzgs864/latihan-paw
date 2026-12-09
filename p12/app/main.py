from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_db
from models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["*"], allow_headers=["*"])

DB = Annotated[Session, Depends(get_db)]
BATAS_BAWAAN = 5 + 6


class MatkulUbah(BaseModel):
    nama: str = Field(min_length=3, max_length=80)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = Field(default=None, max_length=500)


class MatkulIn(MatkulUbah):
    kode: str = Field(pattern=r"^[A-Z]{2}\d{2}-\d{5}$", examples=["IF25-21030"])


class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


def cari(db: Session, kode: str) -> Matkul:
    m = db.scalars(select(Matkul).where(Matkul.kode == kode.upper())).first()
    if m is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    return m


@app.get("/")
def beranda():
    return {"pesan": "API KRS dengan PostgreSQL berjalan", "docs": "/docs"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar(db: DB, sks: int | None = None, batas: int = Query(BATAS_BAWAAN, ge=1, le=50)):
    q = select(Matkul).order_by(Matkul.kode).limit(batas)
    if sks is not None:
        q = q.where(Matkul.sks == sks)
    return db.scalars(q).all()


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail(kode: str, db: DB):
    return cari(db, kode)


@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def tambah(m: MatkulIn, db: DB):
    if db.scalars(select(Matkul).where(Matkul.kode == m.kode)).first():
        raise HTTPException(status_code=409, detail=f"Kode {m.kode} sudah dipakai")
    baru = Matkul(**m.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah(kode: str, data: MatkulUbah, db: DB):
    m = cari(db, kode)
    for kolom, nilai in data.model_dump().items():
        setattr(m, kolom, nilai)
    db.commit()
    db.refresh(m)
    return m


@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def hapus(kode: str, db: DB):
    m = cari(db, kode)
    db.delete(m)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail=f"{kode} masih dipakai di KRS dan tidak bisa dihapus")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
