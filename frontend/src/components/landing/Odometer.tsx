/** Compteur mécanique : chaque chiffre est un rouleau de 0 à 9. */
export default function Odometer({ value, digits }: { value: number; digits: number }) {
  return (
    <span className="odometer" aria-hidden>
      {String(value)
        .padStart(digits, "0")
        .split("")
        .map((digit, i) => (
          <span key={i} className="odometer-cell">
            <span className="odometer-roll" style={{ transform: `translateY(-${digit}0%)` }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ))}
    </span>
  );
}
