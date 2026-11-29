
export function formatNumber(number, locale) {
    return new Intl.NumberFormat(locale).format(number);
}

export function formatBatch(numbers, locale) {
    const results = [];
    let operations = 0;

    for (const number of numbers) {
        results.push(formatNumber(number, locale));
        operations++;
    }

    return {
        results: results,
        operations: operations
    };
}
