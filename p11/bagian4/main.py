from fastapi import FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["*"], allow_headers=["*"])

A = 6
BATAS_BAWAAN = 5 + A

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^[A-Z]{2}\d{2}-\d{5}$", examples=["IF25-21030"])
    nama: str = Field(min_length=3, max_length=80, examples=["Kecerdasan Buatan"])
    sks: int = Field(ge=1, le=6, examples=[3])


class MatkulUbah(BaseModel):
    nama: str = Field(min_length=3, max_length=80)
    sks: int = Field(ge=1, le=6)


class MatkulOut(BaseModel):
    kode: str
    nama: str
    sks: int


def cari(kode: str) -> dict:
    for m in DATA:
        if m["kode"] == kode.upper():
            return m
    raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar(sks: int | None = None, batas: int = Query(BATAS_BAWAAN, ge=1, le=50)):
    hasil = [m for m in DATA if sks is None or m["sks"] == sks]
    return hasil[:batas]


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail(kode: str):
    return cari(kode)


@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def tambah(m: MatkulIn):
    if any(x["kode"] == m.kode for x in DATA):
        raise HTTPException(status_code=409, detail=f"Kode {m.kode} sudah dipakai")
    baru = m.model_dump()
    DATA.append(baru)
    return baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah(kode: str, data: MatkulUbah):
    m = cari(kode)
    m.update(data.model_dump())
    return m


@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def hapus(kode: str):
    DATA.remove(cari(kode))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS"}
