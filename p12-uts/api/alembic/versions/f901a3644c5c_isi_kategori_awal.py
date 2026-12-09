"""isi kategori awal

Revision ID: f901a3644c5c
Revises: fe5fbbd5d380
Create Date: 2026-12-09 15:59:24.444580

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'f901a3644c5c'
down_revision: Union[str, Sequence[str], None] = 'fe5fbbd5d380'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

KATEGORI = [
    {"nama": "Kardio", "deskripsi": "Latihan yang menaikkan detak jantung, misalnya lari dan bersepeda"},
    {"nama": "Kekuatan", "deskripsi": "Latihan otot dengan beban badan atau alat"},
    {"nama": "Kelenturan", "deskripsi": "Peregangan dan yoga untuk kelenturan sendi"},
    {"nama": "Permainan", "deskripsi": "Olahraga permainan seperti bulu tangkis dan basket"},
]


def upgrade() -> None:
    tabel = sa.table("kategori", sa.column("nama", sa.String), sa.column("deskripsi", sa.Text))
    op.bulk_insert(tabel, KATEGORI)


def downgrade() -> None:
    nama = ", ".join(f"'{k['nama']}'" for k in KATEGORI)
    op.execute(f"DELETE FROM kategori WHERE nama IN ({nama})")
