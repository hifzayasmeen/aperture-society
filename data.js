// data.js - shared sample data and business-rule settings
// Loaded BEFORE the page scripts, so every other script can use these values.

// ---- Roll number rule values --------------------------------
// R = last digit of the roll number. Change this ONE number and
// the discount, service charge and quantity limit all update.
const ROLL_LAST_DIGIT = 5;

const DISCOUNT_PERCENT = 5 + ROLL_LAST_DIGIT;           // 5 + R   -> 10 (%)
const SERVICE_CHARGE = 100 + 20 * ROLL_LAST_DIGIT;      // 100 + 20R -> PKR 200
const QUANTITY_RULE_BASE = 2 + ROLL_LAST_DIGIT;         // 2 + R   -> 7
const DISCOUNT_MIN_ITEMS = 3;                           // distinct items needed for discount

// ---- Additional business rule (my own) ----------------------
// "Training before trips": a Field Trip can only be added to the plan
// when the plan already contains at least one Workshop.
const TRIP_CATEGORY = "Field Trip";
const PREREQUISITE_CATEGORY = "Workshop";

// ---- Catalogue: ONE array of objects (9 records, 3 categories) ----
const catalogue = [
  {
    id: "W01",
    name: "Portrait Lighting Workshop",
    category: "Workshop",
    price: 1200,
    capacity: 20,
    description: "Learn window light, reflectors and one-lamp portraits."
  },
  {
    id: "W02",
    name: "Mobile Photography Basics",
    category: "Workshop",
    price: 800,
    capacity: 30,
    description: "Composition and editing tips using only a phone camera."
  },
  {
    id: "W03",
    name: "Photo Editing with Lightroom",
    category: "Workshop",
    price: 1500,
    capacity: 15,
    description: "Colour, crop and export workflow for beginners."
  },
  {
    id: "W04",
    name: "Video Storytelling Workshop",
    category: "Workshop",
    price: 1800,
    capacity: 12,
    description: "Plan shots, record clean audio and cut a 1-minute story."
  },
  {
    id: "F01",
    name: "Margalla Hills Sunrise Shoot",
    category: "Field Trip",
    price: 2500,
    capacity: 5,
    description: "Early-morning landscape trip with transport and breakfast."
  },
  {
    id: "F02",
    name: "Walled City Photo Walk",
    category: "Field Trip",
    price: 1000,
    capacity: 25,
    description: "Guided street-photography walk through Lahore's old lanes."
  },
  {
    id: "F03",
    name: "Shalimar Gardens Golden Hour",
    category: "Field Trip",
    price: 1400,
    capacity: 18,
    description: "Evening shoot at the gardens with a lighting mentor."
  },
  {
    id: "C01",
    name: "Inter-University Photo Contest Entry",
    category: "Competition",
    price: 500,
    capacity: 40,
    description: "Submit up to three photos on the theme 'Everyday Lahore'."
  },
  {
    id: "C02",
    name: "48-Hour Short Film Challenge",
    category: "Competition",
    price: 700,
    capacity: 6,
    description: "Team entry: write, shoot and edit a short film in two days."
  }
];
