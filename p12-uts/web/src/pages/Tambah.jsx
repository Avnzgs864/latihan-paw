import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import SaranKategoriAI from '../components/SaranKategoriAI.jsx'
import './Tambah.css'

const AWAL = {
    judul: '',
    kategori: 'Kardio',
    tanggal: '',
    durasi: '',
    kalori: ''
}
export default function Tambah() {
    const { tambah, kategori } = useKoleksi()
    const navigate = useNavigate()
    const [form, setForm] = useState(AWAL)
    const [galat, setGalat] = useState('')
    const [galatKolom, setGalatKolom] = useState({})
    const [menyimpan, setMenyimpan] = useState(false)

    const ubah = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }
    const simpan = async (e) => {
        e.preventDefault()
        if (form.judul.trim().length < 3) {
            setGalat('Judul wajib diisi, minimal 3 karakter.')
            return
        }
        const durasi = Number(form.durasi)
        const kalori = Number(form.kalori)
        if (
            !Number.isFinite(durasi) ||
            !Number.isFinite(kalori) ||
            durasi < 0 ||
            kalori < 0
        ) {
            setGalat('Durasi dan kalori harus berupa angka nol atau lebih.')
            return
        }
        setGalat('')
        setGalatKolom({})
        setMenyimpan(true)
        try {
            await tambah({
                ...form,
                judul: form.judul.trim(),
                tanggal: form.tanggal || null,
                durasi,
                kalori
            })
            navigate('/koleksi')
        } catch (masalah) {
            if (masalah.status === 422 && Array.isArray(masalah.detail)) {
                const perKolom = {}
                for (const d of masalah.detail) {
                    const kolom = d.loc[d.loc.length - 1]
                    perKolom[kolom] ??= d.msg
                }
                setGalatKolom(perKolom)
            } else {
                setGalat(`Gagal menyimpan: ${masalah.message}`)
            }
        } finally {
            setMenyimpan(false)
        }
    }
    const pesanKolom = (nama) =>
        galatKolom[nama] && <small className="galat-kolom" role="alert">{galatKolom[nama]}</small>

    return (
        <form className="formulir" onSubmit={simpan} noValidate>
            <h1>Tambah Latihan</h1>
            {galat && <p role="alert">{galat}</p>}
            <label htmlFor="judul">Judul</label>
            <input
                id="judul"
                name="judul"
                type="text"
                value={form.judul}
                onChange={ubah}
            />
            {pesanKolom('judul')}
            <label htmlFor="kategori">Kategori</label>
            <select
                id="kategori"
                name="kategori"
                value={form.kategori}
                onChange={ubah}
            >
                {kategori.map((k) => (
                    <option key={k.id} value={k.nama}>{k.nama}</option>
                ))}
            </select>
            {pesanKolom('kategori')}
            <SaranKategoriAI
                judul={form.judul}
                onPakai={(nama) => setForm((f) => ({ ...f, kategori: nama }))}
            />
            <label htmlFor="tanggal">Tanggal</label>
            <input
                id="tanggal"
                name="tanggal"
                type="date"
                value={form.tanggal}
                onChange={ubah}
            />
            {pesanKolom('tanggal')}
            <label htmlFor="durasi">Durasi</label>
            <input
                id="durasi"
                name="durasi"
                type="number"
                min="1"
                step="1"
                placeholder="Dalam menit"
                value={form.durasi}
                onChange={ubah}
            />
            {pesanKolom('durasi')}
            <label htmlFor="kalori">Kalori Terbakar</label>
            <input
                id="kalori"
                name="kalori"
                type="number"
                min="0"
                step="1"
                placeholder="Dalam kkal"
                value={form.kalori}
                onChange={ubah}
            />
            {pesanKolom('kalori')}
            <button type="submit" disabled={menyimpan}>
                {menyimpan ? 'Menyimpan...' : 'Simpan'}
            </button>
        </form>
    )
}
