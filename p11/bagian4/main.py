from fastapi import FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

A = 6
BATAS_BAWAAN = 5 + A

app = FastAPI(title="API KRS", version="0.4.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^[A-Z]{2}\d{4}$", examples=["IF2201"])
    nama: str = Field(min_length=3, max_length=80, examples=["Pemrograman Berbasis Objek"])
    sks: int = Field(ge=1, le=6, examples=[3])


class MatkulUbah(BaseModel):
    nama: str = Field(min_length=3, max_length=80)
    sks: int = Field(ge=1, le=6)


class MatkulOut(BaseModel):
    kode: str
    nama: str
    sks: int


daftar_matkul = [
    {"kode": "IF2101", "nama": "Algoritma dan Struktur Data", "sks": 3},
    {"kode": "IF2102", "nama": "Basis Data", "sks": 3},
    {"kode": "IF2103", "nama": "Sistem Operasi", "sks": 3},
    {"kode": "IF2104", "nama": "Jaringan Komputer", "sks": 3},
    {"kode": "IF2105", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF2106", "nama": "Praktikum Pengembangan Aplikasi Web", "sks": 1},
    {"kode": "IF2107", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF2108", "nama": "Praktikum Jaringan Komputer", "sks": 1},
    {"kode": "IF2109", "nama": "Metodologi Penelitian", "sks": 2},
    {"kode": "IF2110", "nama": "Kecerdasan Buatan", "sks": 3},
    {"kode": "IF2111", "nama": "Rekayasa Perangkat Lunak", "sks": 3},
    {"kode": "IF2112", "nama": "Etika Profesi", "sks": 2},
    {"kode": "IF2113", "nama": "Interaksi Manusia dan Komputer", "sks": 2},
]


def cari(kode: str):
    for m in daftar_matkul:
        if m["kode"] == kode.upper():
            return m
    return None


@app.get("/")
def beranda():
    return {"pesan": "Server FastAPI pertama berjalan", "docs": "/docs"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar(sks: int | None = None, batas: int = Query(BATAS_BAWAAN, ge=1, le=50)):
    hasil = [m for m in daftar_matkul if sks is None or m["sks"] == sks]
    return hasil[:batas]


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail(kode: str):
    m = cari(kode)
    if m is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    return m


@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def tambah(data: MatkulIn):
    if cari(data.kode):
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah dipakai")
    baru = data.model_dump()
    daftar_matkul.append(baru)
    return baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah(kode: str, data: MatkulUbah):
    m = cari(kode)
    if m is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    m.update(data.model_dump())
    return m


@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def hapus(kode: str):
    m = cari(kode)
    if m is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    daftar_matkul.remove(m)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS"}
