# EMI Calculator

A simple, responsive EMI calculator. Enter the loan amount, interest rate and tenure to see the monthly EMI, total interest, total repayment and a year-by-year repayment schedule.

Built as a sample task for the Credit Samadhaan Software Development Internship.

**Live demo:** _add your GitHub Pages / CodeSandbox link here_

## Features

- Loan amount, interest rate and tenure inputs, each with a typed field and a slider kept in sync
- Tenure in years or months (switching keeps the loan length the same)
- Monthly EMI, total interest and total repayment
- Principal vs interest split bar
- Yearly repayment schedule (principal paid, interest paid, balance left)
- Indian number formatting (₹10,00,000)
- Input validation with clear error messages; results clear instead of showing `NaN`
- Handles edge cases such as an empty field or a 0% rate
- Responsive layout, keyboard-focusable controls, respects reduced-motion settings
- A short note linking EMI payments to credit score, with a link to the Credit Samadhaan CIBIL guide

## How the EMI is calculated

Standard reducing-balance formula:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

- `P` = loan amount (principal)
- `r` = monthly interest rate = annual rate ÷ 12 ÷ 100
- `n` = tenure in months

If the rate is 0%, the EMI is simply `P ÷ n`.

Total repayment = EMI × n. Total interest = total repayment − principal.

The yearly schedule is built month by month: interest for the month = opening balance × `r`, principal paid = EMI − interest, and the balance is reduced accordingly. Monthly figures are summed per year.

**Example:** ₹5,00,000 at 10.5% for 5 years gives an EMI of about ₹10,747.

## Validation limits

| Field | Allowed range |
|---|---|
| Loan amount | ₹10,000 to ₹10 crore |
| Interest rate | 0.1% to 60% per year |
| Tenure | 1 to 480 months (40 years) |

The sliders cover a narrower, more common range (up to ₹1 crore, 40% rate, 30 years). Typed values can go beyond that, up to the limits above.

## Run locally

No build step and no dependencies.

1. Download or clone this repo.
2. Open `index.html` in any browser.

## Deploy

- **GitHub Pages:** Settings → Pages → deploy from the `main` branch, root folder.
- **CodeSandbox:** create a Static sandbox and paste in `index.html`.

## Project structure

```
.
├── index.html   # markup, styles and script in one file
└── README.md
```

## Design decisions

- **Single file, no framework.** The task is small, so plain HTML, CSS and JavaScript keeps it easy to read and open anywhere.
- **Validate, don't guess.** Invalid input shows an error and clears the results rather than showing a wrong number.
- **Honest about results.** The page states that figures are estimates and guarantees nothing about loan approval or credit score, in line with how Credit Samadhaan describes its own services.

## Limitations

- It is an estimate. Real EMIs can differ because of lender rounding, processing fees, insurance, or the date the first EMI falls due.
- Fixed rate only. Floating-rate loans, part-prepayments and moratorium periods are not modelled.

## Possible improvements

- Part-prepayment option showing interest saved
- Month-by-month schedule with export to CSV
- Compare two loan offers side by side
- Unit tests for the EMI and schedule functions

## Disclaimer

For information only. This is not financial advice and does not guarantee loan approval or any credit score.