export interface SeatCoord {
  row: number;
  seat: number;
}

export function buildSeatGrid(rows: number, seatsPerRow: number): SeatCoord[] {
  const seats: SeatCoord[] = [];
  for (let row = 1; row <= rows; row += 1) {
    for (let seat = 1; seat <= seatsPerRow; seat += 1) {
      seats.push({ row, seat });
    }
  }
  return seats;
}

export function seatKey(row: number, seat: number): string {
  return `${row}:${seat}`;
}
