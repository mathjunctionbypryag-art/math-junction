// Three sample practice tests. The admin can add them with one button on an empty Dashboard.
export const SAMPLE_TESTS = [
  { title: "Maths Practice 1", subject: "maths", exam: null, questions: [
    ["20% of 350 is?", "60", "70", "75", "80", 1, "350 × 20/100 = 70"],
    ["CP ₹400, SP ₹500. Profit %?", "20%", "22%", "25%", "30%", 2, "100/400 × 100 = 25%"],
    ["Average of the first five even numbers?", "5", "6", "7", "8", 1, "(2+4+6+8+10)/5 = 6"],
    ["SI on ₹5000 at 8% for 3 years?", "₹1000", "₹1100", "₹1200", "₹1500", 2, "5000×8×3/100 = 1200"],
    ["Two numbers are 3:5 and add to 64. The larger is?", "24", "32", "40", "45", 2, "64 × 5/8 = 40"],
    ["A does a job in 12 days, B in 24. Together?", "6 days", "8 days", "9 days", "18 days", 1, "12×24/36 = 8"],
    ["72 km/h in m/s?", "18", "20", "22", "25", 1, "72 × 5/18 = 20"],
    ["LCM of 12 and 18?", "24", "36", "54", "72", 1, "Smallest common multiple is 36"]] },
  { title: "Reasoning Practice 1", subject: "reasoning", exam: null, questions: [
    ["2, 6, 12, 20, 30, ?", "36", "40", "42", "44", 2, "Differences 4, 6, 8, 10, 12"],
    ["If CAT = DBU, then DOG = ?", "EPH", "EPI", "FQH", "CNF", 0, "Each letter moves +1"],
    ["Find the odd one: 8, 27, 64, 100, 125", "27", "64", "100", "125", 2, "100 is not a perfect cube"],
    ["Face North, turn right, right, then left. Now facing?", "North", "South", "East", "West", 2, "North → East → South → East"],
    ["A is B's brother. B is C's mother. A is C's?", "Father", "Maternal uncle", "Paternal uncle", "Grandfather", 1, "Mother's brother is maternal uncle"],
    ["AZ, BY, CX, ?", "DW", "DV", "EW", "DX", 0, "Forward and backward letters"],
    ["Book : Read :: Knife : ?", "Sharp", "Cut", "Steel", "Kitchen", 1, "Object and its use"],
    ["3, 9, 27, 81, ?", "162", "216", "243", "324", 2, "Multiply by 3"]] },
  { title: "Exam Mix 1", subject: "exams", exam: "SSC", questions: [
    ["Area of a circle with radius 7 (π = 22/7)?", "44", "144", "154", "164", 2, "22/7 × 49 = 154"],
    ["15% of a number is 45. The number?", "250", "300", "350", "450", 1, "45×100/15 = 300"],
    ["A 150 m train crosses a pole in 15 s. Speed?", "10 km/h", "36 km/h", "54 km/h", "60 km/h", 1, "10 m/s × 18/5 = 36"],
    ["1/2 + 1/3 = ?", "2/5", "5/6", "1/6", "2/3", 1, "3/6 + 2/6"],
    ["CI on ₹1000 at 10% for 2 years?", "₹200", "₹210", "₹220", "₹100", 1, "1210 − 1000 = 210"],
    ["Discounts of 10% and 20% equal one discount of?", "30%", "28%", "25%", "32%", 1, "10+20−2 = 28%"],
    ["√1764 = ?", "38", "42", "44", "48", 1, "42 × 42 = 1764"],
    ["Next prime after 31?", "33", "35", "37", "39", 2, "33, 35 are composite"]] }
];
