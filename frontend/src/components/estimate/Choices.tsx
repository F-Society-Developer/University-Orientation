import type { ChoicesProps } from "@/types/components";

/** Choix unique présenté en boutons inclinés. */
export default function Choices({ legend, name, values, labels, value, required = true, onChange }: ChoicesProps) {
  return (
    <fieldset>
      <legend className="mb-3 font-display text-xl font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-3 pl-1">
        {values.map((item) => (
          <label key={item} className="btn btn-ghost cursor-pointer">
            <input
              type="radio"
              name={name}
              value={item}
              required={required}
              className="sr-only"
              checked={item === value}
              onChange={() => onChange(item)}
            />
            {labels?.[item] ?? item}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
