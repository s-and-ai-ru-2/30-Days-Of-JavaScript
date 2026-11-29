
function createFormatter(locale) {
    return new Intl.NumberFormat(locale);
}

export function formatNumber(number, locale) {
    const formatter = createFormatter(locale);
    return formatter.format(number);
}
