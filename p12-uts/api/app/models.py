from datetime import date, datetime

from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(30), unique=True)
    deskripsi: Mapped[str | None] = mapped_column(Text)

    daftar_latihan: Mapped[list["Latihan"]] = relationship(back_populates="kategori")


class Latihan(Base):
    __tablename__ = "latihan"
    __table_args__ = (
        CheckConstraint("char_length(judul) >= 3", name="latihan_judul_check"),
        CheckConstraint("durasi BETWEEN 1 AND 1440", name="latihan_durasi_check"),
        CheckConstraint("kalori >= 0", name="latihan_kalori_check"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(100))
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id", ondelete="RESTRICT"), index=True)
    tanggal: Mapped[date] = mapped_column(Date)
    durasi: Mapped[int]
    kalori: Mapped[int]
    dibuat_pada: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    kategori: Mapped[Kategori] = relationship(back_populates="daftar_latihan")
