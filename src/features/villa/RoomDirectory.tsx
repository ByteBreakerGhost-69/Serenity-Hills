"use client";

import { ArrowLeft, MapPin } from "lucide-react";
import type { Room } from "@/content/types";
import { FLOORS, ROOM_KIND_LABEL, getRoom, roomsOnFloor } from "@/content/villa";
import { StatusChip } from "@/components/ui/StatusChip";

export function RoomDirectory({ selectedRoomId, onSelect }: { selectedRoomId: string | null; onSelect: (id: string) => void }) {
  return (
    <nav aria-label="Direktori ruang" className="flex flex-col gap-6">
      {FLOORS.map((f) => (
        <div key={f.id}>
          <h3 className="eyebrow mb-2 text-bronze-text">{f.label}</h3>
          <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-[2px] border hairline bg-line sm:grid-cols-2 lg:grid-cols-1">
            {roomsOnFloor(f.id).map((r) => {
              const selected = r.id === selectedRoomId;
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(r.id)}
                    aria-pressed={selected}
                    data-room-button={r.id}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition-colors ${
                      selected ? "bg-ink text-paper" : "bg-paper hover:bg-limestone-soft"
                    }`}
                  >
                    <span className="font-medium">{r.name}</span>
                    <span className={`text-[0.68rem] uppercase tracking-wider ${selected ? "text-limestone" : "text-slate"}`}>
                      {selected ? "Dipilih" : ROOM_KIND_LABEL[r.kind]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function RoomPanel({ room, onClear, onShowPlan }: { room: Room | undefined; onClear: () => void; onShowPlan: () => void }) {
  if (!room) {
    return (
      <div className="rounded-[2px] border border-dashed border-ink/20 p-5 text-sm leading-relaxed text-ink/70">
        <p className="display text-2xl text-ink">Pilih sebuah ruang</p>
        <p className="mt-2">
          Klik ruang pada model 3D, denah 2D, atau daftar di bawah. Kamera akan masuk ke potongan lantai dan ruang yang sama
          disorot pada denah.
        </p>
      </div>
    );
  }
  const floorLabel = FLOORS.find((f) => f.id === room.floor)!.label;
  return (
    <article className="rounded-[2px] border hairline bg-paper p-5" aria-labelledby="room-title">
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow text-bronze-text">
          {floorLabel} · {ROOM_KIND_LABEL[room.kind]}
        </p>
        <StatusChip status={room.status} label="Perkiraan" />
      </div>
      <h3 id="room-title" className="display mt-3 text-3xl">
        {room.name}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-ink/80">{room.description}</p>
      {room.notes.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-[0.8rem] leading-relaxed text-slate">
          {room.notes.map((n) => (
            <li key={n} className="flex gap-2">
              <span aria-hidden>—</span>
              {n}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-[0.72rem] leading-relaxed text-slate">
        Posisi dan batas ruang adalah perkiraan dari gambar raster. Ukuran ruang tidak tercantum pada blueprint dan tidak
        ditampilkan.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onShowPlan}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-[2px] bg-forest px-3 text-sm font-semibold text-paper hover:bg-forest-deep"
        >
          <MapPin className="h-4 w-4" aria-hidden /> Lihat di denah
        </button>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-[2px] border border-ink/20 px-3 text-sm font-semibold hover:bg-limestone-soft"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Semua ruang
        </button>
      </div>
    </article>
  );
}

export function selectedRoomAnnouncement(id: string | null) {
  const room = getRoom(id);
  if (!room) return "Tidak ada ruang dipilih.";
  return `${room.name}, ${FLOORS.find((f) => f.id === room.floor)!.label} dipilih.`;
}
