# R54-T041 — Celsius to Fahrenheit Converter (Added Activity)

Smallest complete unit-conversion form for Day 24: converts Celsius (`°C`) to Fahrenheit (`°F`) with input validation and accessible error reporting.

## Contract

| Input (`°C`) | Expected Output |
| --- | --- |
| `0` | `Fahrenheit: 32 °F` |
| `100` | `Fahrenheit: 212 °F` |
| `-40` | `Fahrenheit: -40 °F` |
| `""` (blank) | Accessible error (`role="alert"` visible, `aria-invalid="true"`) |

## Run check

```sh
node 24_Day_Project_solar_system/applied-labs/r54-t041/check.mjs
```
