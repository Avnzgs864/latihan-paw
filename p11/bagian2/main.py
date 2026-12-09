from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

A = 6
BATAS_BAWAAN = 5 + A

app = FastAPI(title="API KRS", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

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


@app.get("/")
def beranda():
    return {"pesan": "Server FastAPI pertama berjalan", "docs": "/docs"}


@app.get("/matkul")
def daftar(sks: int | None = None, batas: int = Query(BATAS_BAWAAN, ge=1, le=50)):
    hasil = [m for m in daftar_matkul if sks is None or m["sks"] == sks]
    return hasil[:batas]


@app.get("/matkul/{kode}")
def detail(kode: str):
    for m in daftar_matkul:
        if m["kode"] == kode.upper():
            return m
    raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")


@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS"}
