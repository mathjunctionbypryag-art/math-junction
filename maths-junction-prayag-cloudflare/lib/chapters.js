// The chapter list and quick revision points. Add a chapter here and it appears everywhere.
export const SUBJECTS = { maths: "Maths", reasoning: "Reasoning", exams: "Competitive Exams" };
export const SUBJECT_ICON = { maths: "📐", reasoning: "🧠", exams: "🎯" };

export const CHAPTERS = [
  { s: "maths", name: "Percentage", tips: ["x% of y = x × y / 100", "Change % = change / original × 100", "1/8 = 12.5%, 1/6 = 16.67%"] },
  { s: "maths", name: "Profit & Loss", tips: ["Profit = SP − CP", "Profit % = profit / CP × 100", "Two discounts a%, b% = a + b − ab/100"] },
  { s: "maths", name: "Simple & Compound Interest", tips: ["SI = P × R × T / 100", "Amount (CI) = P(1 + R/100)ᵗ", "CI − SI for 2 years = P(R/100)²"] },
  { s: "maths", name: "Ratio & Proportion", tips: ["a:b = c:d means ad = bc", "Share = part / total parts × amount"] },
  { s: "maths", name: "Average", tips: ["Average = sum / count", "Average of first n even numbers = n + 1"] },
  { s: "maths", name: "Time & Work", tips: ["A in a days, B in b days: together ab/(a+b)", "One day work = 1 / total days"] },
  { s: "maths", name: "Speed, Time & Distance", tips: ["Distance = speed × time", "km/h to m/s: multiply by 5/18"] },
  { s: "maths", name: "Number System", tips: ["LCM × HCF = product of two numbers", "2 is the only even prime"] },
  { s: "maths", name: "Mensuration", tips: ["Circle area = πr², circumference = 2πr", "Rectangle area = l × b", "Cylinder volume = πr²h"] },
  { s: "reasoning", name: "Number Series", tips: ["Check difference, then second difference", "Look for squares, cubes, multiplication"] },
  { s: "reasoning", name: "Coding-Decoding", tips: ["Write A=1 … Z=26", "Opposite letters add to 27 (A–Z, B–Y)"] },
  { s: "reasoning", name: "Direction Sense", tips: ["Clockwise: North, East, South, West", "Draw the path step by step"] },
  { s: "reasoning", name: "Blood Relations", tips: ["Draw a family tree", "Do not guess gender from a name"] },
  { s: "reasoning", name: "Classification & Analogy", tips: ["Find the common property", "Match the same relationship in the second pair"] }
];

// Suggested practice chapters per exam. Always check the official notification for the syllabus.
export const EXAMS = {
  SSC: ["Percentage", "Profit & Loss", "Simple & Compound Interest", "Mensuration", "Coding-Decoding", "Classification & Analogy"],
  Railway: ["Number System", "Ratio & Proportion", "Time & Work", "Speed, Time & Distance", "Number Series", "Direction Sense"],
  "UP Police": ["Percentage", "Average", "Number System", "Blood Relations", "Direction Sense", "Coding-Decoding"],
  PET: ["Percentage", "Ratio & Proportion", "Average", "Profit & Loss", "Number Series", "Blood Relations"]
};

export const slug = (n) => n.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const bySlug = (s) => CHAPTERS.find((c) => slug(c.name) === s);
