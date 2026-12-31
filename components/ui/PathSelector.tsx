import type { ReactNode } from "react";

/** One tab stop, native arrow keys, and the selected panel works before hydration. */
export function PathSelector({
  name,
  legend,
  options,
  initial = 0,
}: {
  name: string;
  legend: string;
  options: { label: string; short?: string; content: ReactNode }[];
  initial?: number;
}) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="path-selector">
        {options.map(({ label, short, content }, i) => {
          const id = name + "-" + i;
          return (
            <div className="contents" key={label}>
              <input
                type="radio"
                className="sr-only"
                id={id}
                name={name}
                defaultChecked={initial === i}
                aria-controls={id + "-panel"}
              />
              <label htmlFor={id}>
                {short ? (
                  <>
                    <span className="sm:hidden">{short}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </>
                ) : (
                  label
                )}
              </label>
              <div className="path-panel" id={id + "-panel"}>
                {content}
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
