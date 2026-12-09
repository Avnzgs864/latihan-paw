import { useEffect, useState } from "react";
import { KoleksiContext } from "./koleksiContext";
import { minta } from "../api";

export function KoleksiProvider({children}) {
    const [daftarLatihan, setDaftarLatihan] = useState([])
    const [daftarKategori, setDaftarKategori] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let aktif = true
        Promise.all([minta('/latihan'), minta('/kategori')])
            .then(([latihan, kategori]) => {
                if (!aktif) return
                setDaftarLatihan(latihan)
                setDaftarKategori(kategori)
            })
            .catch((masalah) => {
                if (aktif) setError(masalah.message)
            })
            .finally(() => {
                if (aktif) setLoading(false)
            })
        return () => {
            aktif = false
        }
    }, [])

    const tambah = async (latihanBaru) => {
        const tersimpan = await minta('/latihan', {
            method: 'POST',
            body: JSON.stringify(latihanBaru)
        })
        setDaftarLatihan((daftarLama) => [tersimpan, ...daftarLama])
        return tersimpan
    }

    const hapus = async (idLatihan) => {
        await minta(`/latihan/${idLatihan}`, { method: 'DELETE' })
        setDaftarLatihan((daftarLama) =>
            daftarLama.filter((latihan) => latihan.id !== idLatihan)
        )
    }

    return (
        <KoleksiContext.Provider
            value={{items: daftarLatihan, kategori: daftarKategori, loading, error, tambah, hapus}}
        >
            {children}
        </KoleksiContext.Provider>
    )
}
