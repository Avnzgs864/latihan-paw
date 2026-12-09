import { useRef, useState } from 'react'
import { minta } from '../api.js'

const PESAN_GALAT = {
    429: 'Terlalu sering meminta saran. Tunggu sekitar satu menit lalu coba lagi.',
    502: 'AI tidak memberi saran yang valid untuk judul ini. Pilih kategori sendiri.',
    503: 'Layanan AI belum siap. Pilih kategori sendiri atau coba lagi nanti.'
}

export default function SaranKategoriAI({ judul, onPakai }) {
    const [catatan, setCatatan] = useState('')
    const [memuat, setMemuat] = useState(false)
    const [saran, setSaran] = useState(null)
    const [galat, setGalat] = useState('')
    const [status, setStatus] = useState('')
    const kendali = useRef(null)

    const minta_saran = async () => {
        kendali.current = new AbortController()
        setMemuat(true)
        setGalat('')
        setStatus('')
        setSaran(null)
        try {
            const hasil = await minta('/ai/saran-kategori', {
                method: 'POST',
                body: JSON.stringify({ judul: judul.trim(), catatan: catatan.trim() }),
                signal: kendali.current.signal
            })
            setSaran(hasil)
        } catch (masalah) {
            if (masalah.name === 'AbortError') {
                setStatus('Saran dibatalkan. Kategori tidak diubah.')
            } else if (masalah.status === 422) {
                setGalat('Isi judul minimal 3 huruf dulu sebelum meminta saran.')
            } else if (masalah.status) {
                setGalat(PESAN_GALAT[masalah.status] ?? `Gagal meminta saran (kode ${masalah.status}).`)
            } else {
                setGalat('Tidak bisa menghubungi server. Pilih kategori sendiri atau coba lagi.')
            }
        } finally {
            setMemuat(false)
        }
    }

    return (
        <div className="saran-ai">
            <label htmlFor="catatan">Catatan untuk saran AI (opsional)</label>
            <input
                id="catatan"
                type="text"
                maxLength={500}
                placeholder="Misalnya: 5 km santai lalu pendinginan"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
            />
            <div className="saran-ai-tombol">
                <button
                    type="button"
                    onClick={minta_saran}
                    disabled={memuat || judul.trim().length < 3}
                >
                    Sarankan kategori (AI)
                </button>
                {memuat && (
                    <button type="button" className="tombol-batal" onClick={() => kendali.current?.abort()}>
                        Batal
                    </button>
                )}
            </div>
            <p className="saran-ai-status" role="status" aria-live="polite">
                {memuat ? 'Meminta saran AI, biasanya 10 sampai 60 detik...' : status}
            </p>
            {galat && <p role="alert">{galat}</p>}
            {saran && (
                <div className="saran-ai-hasil">
                    <span className="label-ai">
                        {saran.sumber === 'ai' ? 'Saran AI, periksa sebelum disimpan' : 'Contoh mode tiruan, bukan AI'}
                    </span>
                    <p>
                        <strong>{saran.kategori}</strong> (keyakinan {Math.round(saran.keyakinan * 100)}%): {saran.alasan}
                    </p>
                    {!saran.yakin && (
                        <p className="peringatan-ai">AI kurang yakin. Sebaiknya pilih kategori sendiri.</p>
                    )}
                    <button type="button" className="tombol-tautan" onClick={() => onPakai(saran.kategori)}>
                        Pakai saran ini
                    </button>
                    <small> atau pilih sendiri di kolom Kategori.</small>
                </div>
            )}
        </div>
    )
}
