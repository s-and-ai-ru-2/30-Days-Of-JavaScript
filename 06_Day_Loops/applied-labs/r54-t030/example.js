
export function countConsecutive(str) {
    const result = [];

    let symbol = null;
    let count = 0;

    for (const character of str) {
        if (character === symbol) {
            count++;
        } else {
            if (count > 0) {
                result.push({
                    symbol: symbol,
                    count: count
                });
            }

            symbol = character;
            count = 1;
        }
    }

    if (count > 0) {
        result.push({
            symbol: symbol,
            count: count
        });
    }

    return result;
}
