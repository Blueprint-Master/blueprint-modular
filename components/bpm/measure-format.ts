/** Reuse formatters for the lifetime of one render, never across user datasets. */
export function measureFormat(requested: string | undefined, useGrouping: boolean) {
  let locale = "fr-FR";
  if (typeof requested === "string" && requested) {
    try {
      locale = Intl.NumberFormat.supportedLocalesOf([requested])[0] ?? locale;
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
    }
  }
  const formats = new Map<number, Intl.NumberFormat>();
  function fixed(value: number, precision: number) {
    if (!Number.isFinite(value)) return "—";
    // Invalid precision must not silently round amounts to whole units.
    const digits = Number.isInteger(precision) && precision >= 0 && precision <= 100
      ? precision : -1;
    let format = formats.get(digits);
    if (!format) {
      const exact = { maximumSignificantDigits: 17, useGrouping };
      try {
        format = new Intl.NumberFormat(locale, digits < 0 ? exact : {
          minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping,
        });
      } catch (error) {
        // Older engines only accept up to 20 fractional digits.
        if (!(error instanceof RangeError)) throw error;
        format = new Intl.NumberFormat(locale, exact);
      }
      formats.set(digits, format);
    }
    return format.format(value);
  }
  return { locale, fixed };
}
