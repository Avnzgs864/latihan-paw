INSERT INTO mahasiswa (nim, nama) VALUES ('124140126', 'Refin Agus Saputra');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m
JOIN matkul k ON k.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21020')
WHERE m.nim = '124140126';

SELECT m.nim, m.nama AS mahasiswa, k.kode, k.nama AS matkul, k.sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
WHERE krs.semester = 3
ORDER BY m.nama, k.nama;

SELECT m.nim, m.nama, SUM(k.sks) AS total_sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(k.sks) > 6
ORDER BY total_sks DESC, m.nama;
