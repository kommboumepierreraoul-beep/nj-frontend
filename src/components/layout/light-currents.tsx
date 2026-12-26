/** Traits de lumière qui filent de temps en temps le long de la trame de points (globals.css). */
const CURRENTS = [
  { row: 3, cycle: 13, delay: 1 },
  { row: 14, cycle: 19, delay: 7 },
  { row: 27, cycle: 16, delay: 4 },
  { row: 41, cycle: 23, delay: 11 },
  { row: 58, cycle: 17, delay: 9 },
  { column: 9, cycle: 21, delay: 5 },
  { column: 31, cycle: 18, delay: 12 },
  { column: 52, cycle: 25, delay: 2 },
];

export function LightCurrents() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {CURRENTS.map(({ row, column, cycle, delay }) => (
        <span
          key={`${row}-${column}`}
          className={row ? "nj-current" : "nj-current nj-current-down"}
          style={{ [row ? "top" : "left"]: (row ?? column ?? 0) * 22 + 10, animationDuration: `${cycle}s`, animationDelay: `${delay}s` }}
        />
      ))}
    </div>
  );
}
