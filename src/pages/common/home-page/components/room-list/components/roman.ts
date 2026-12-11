const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

/** Roman numeral used to number room types, as in the printed menu look. */
export const roman = (index: number) => numerals[index] ?? String(index + 1);
