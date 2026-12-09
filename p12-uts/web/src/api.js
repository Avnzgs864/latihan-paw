export const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export async function minta(jalur, opsi = {}) {
    const respons = await fetch(`${API}${jalur}`, {
        headers: { 'Content-Type': 'application/json' },
        ...opsi
    })
    const data = respons.status === 204 ? null : await respons.json()
    if (!respons.ok) {
        const galat = new Error(
            typeof data?.detail === 'string'
                ? data.detail
                : `Permintaan gagal (status ${respons.status})`
        )
        galat.status = respons.status
        galat.detail = data?.detail
        throw galat
    }
    return data
}
