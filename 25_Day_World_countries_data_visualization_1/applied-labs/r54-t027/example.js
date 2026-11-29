
export const countries = [
    "India",
    "Iceland",
    "Japan"
];

export function filterCountries(query) {
    const search = query.toLowerCase();

    return countries.filter(country => {
        return country.toLowerCase().includes(search);
    });
}
