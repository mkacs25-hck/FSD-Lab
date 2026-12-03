// backend/src/validation.js
// Zod validation for POST /api/calculate (and the calculate part of POST /api/footprints).
// Install first:  npm --prefix backend install zod
//
// ASSUMPTIONS (check against calc.js and adjust):
//  - Backend uses ES modules ("type": "module" in backend/package.json).
//    If it uses CommonJS, replace the imports/exports as noted at the bottom.
//  - Diet keys match the README: vegan, vegetarian, pescatarian, mixed, meat-heavy
//    (if calc.js uses "meat_heavy" or "meatHeavy", change DIETS below).
//  - Transport keys inside `km`: car, motorbike, bus, rail, flight.

import { z } from "zod";

const DIETS = ["vegan", "vegetarian", "pescatarian", "mixed", "meat-heavy"];

// A non-negative number with a sane upper bound (per month).
const amount = (max, label) =>
  z
    .number({
      required_error: `${label} is required`,
      invalid_type_error: `${label} must be a number`,
    })
    .min(0, `${label} cannot be negative`)
    .max(max, `${label} looks too high (max ${max})`);

// Optional fields default to 0 so partial inputs still work.
const optionalAmount = (max, label) => amount(max, label).default(0);

const kmSchema = z
  .object({
    car: optionalAmount(100000, "Car km"),
    motorbike: optionalAmount(100000, "Motorbike km"),
    bus: optionalAmount(100000, "Bus km"),
    rail: optionalAmount(100000, "Rail km"),
    flight: optionalAmount(50000, "Flight km"),
  })
  .strict() // reject typos like "flights" instead of silently treating them as 0
  .default({});

export const calcInputSchema = z
  .object({
    kwh: optionalAmount(100000, "Electricity (kWh)"),
    diet: z.enum(DIETS, {
      errorMap: () => ({ message: `Diet must be one of: ${DIETS.join(", ")}` }),
    }),
    km: kmSchema,
    lpgKg: optionalAmount(1000, "LPG (kg)"),
    wasteKg: optionalAmount(5000, "Waste (kg)"),
    // Optional override of the grid emission factor (kg CO2e per kWh).
    gridFactor: z
      .number({ invalid_type_error: "gridFactor must be a number" })
      .min(0, "gridFactor cannot be negative")
      .max(2, "gridFactor looks too high (max 2 kg CO2e/kWh)")
      .optional(),
  })
  .strict(); // remove .strict() if the frontend sends extra fields you don't want to reject

// Express middleware: validates req.body, replaces it with the cleaned data,
// or responds 400 with a readable list of problems.
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: "Invalid input",
        details: result.error.issues.map((i) => ({
          field: i.path.join(".") || "(body)",
          message: i.message,
        })),
      });
    }
    req.body = result.data; // defaults applied, unknown values stripped/validated
    next();
  };
}

// --- CommonJS version (if backend is not "type": "module") ---
// const { z } = require("zod");
// ...same code...
// module.exports = { calcInputSchema, validate };
