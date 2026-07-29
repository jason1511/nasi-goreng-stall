export const HEAT_LEVELS = [
  { value: 1, label: "Low" },
  { value: 2, label: "Medium" },
  { value: 3, label: "High" },
];

export const COOKING_TIMES = [
  { value: 1, label: "Short" },
  { value: 2, label: "Normal" },
  { value: 3, label: "Long" },
];

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

function getAmount(ingredients, ingredientId) {
  if (ingredients instanceof Map) {
    return ingredients.get(ingredientId) ?? 0;
  }

  return ingredients[ingredientId] ?? 0;
}

export function evaluateExperiment(
  ingredients,
  heat = 2,
  cookingTime = 2,
) {
  const rice = getAmount(ingredients, "rice");
  const oil = getAmount(ingredients, "oil");
  const egg = getAmount(ingredients, "egg");
  const garlic = getAmount(ingredients, "garlic");
  const shallot = getAmount(ingredients, "shallot");
  const chilli = getAmount(ingredients, "chilli");
  const sweetSoy = getAmount(ingredients, "sweetSoy");
  const salt = getAmount(ingredients, "salt");

  if (rice < 1 || oil < 1) {
    return {
      success: false,
      name: "Not Fried Rice",
      score: 0,
      quality: "Failed",
      cookingResult: "incomplete",
      traits: [],
      problems: ["missing rice or cooking oil"],
      feedback: "Every experiment requires rice and cooking oil.",
    };
  }

  let score = 45;
  const traits = [];
  const problems = [];

  if (oil === 1) {
    score += 8;
  } else if (oil === 2) {
    score -= 5;
    traits.push("rich");
  } else {
    score -= 18;
    problems.push("too greasy");
  }

  if (egg > 0) {
    score += 8;
    traits.push("eggy");
  }

  if (garlic > 0) {
    score += 7;
    traits.push("garlicky");
  }

  if (shallot > 0) {
    score += 7;
    traits.push("aromatic");
  }

  if (garlic > 0 && shallot > 0) {
    score += 6;
  }

  if (chilli === 1) {
    score += 5;
    traits.push("spicy");
  } else if (chilli === 2) {
    score += 2;
    traits.push("very spicy");
  } else if (chilli >= 3) {
    score -= 10;
    problems.push("overwhelmingly spicy");
  }

  if (sweetSoy === 1) {
    score += 10;
    traits.push("sweet and savoury");
  } else if (sweetSoy === 2) {
    score += 3;
    traits.push("sweet");
  } else if (sweetSoy >= 3) {
    score -= 12;
    problems.push("too sweet");
  }

  if (salt === 1) {
    score += 5;
  } else if (salt === 2) {
    score -= 7;
    problems.push("too salty");
  } else if (salt >= 3) {
    score -= 20;
    problems.push("extremely salty");
  }

  let cookingResult = "cooked";

  if (cookingTime === 1) {
    score -= 18;
    cookingResult = "undercooked";
    problems.push("not cooked long enough");
  } else if (heat === 3 && cookingTime === 3) {
    score -= 35;
    cookingResult = "burnt";
    problems.push("burnt");
  } else if (heat === 1 && cookingTime >= 2) {
    score -= 12;
    cookingResult = "soggy";
    problems.push("soggy from low heat");
  } else if (heat === 3 && cookingTime === 2) {
    score += 10;
    cookingResult = "wok-charred";
    traits.push("smoky");
  } else if (heat === 2 && cookingTime === 2) {
    score += 6;
  }

  if (cookingResult === "burnt") {
    score = Math.min(score, 25);
  } else if (cookingResult === "undercooked") {
    score = Math.min(score, 45);
  } else if (cookingResult === "soggy") {
    score = Math.min(score, 54);
  }

  score = clamp(score, 0, 100);

  const quality = determineQuality(score);
  const name = determineDishName(
    { egg, garlic, shallot, chilli, sweetSoy },
    cookingResult,
  );

  return {
    success: true,
    name,
    score,
    quality,
    cookingResult,
    traits,
    problems,
    feedback: createFeedback(quality, traits, problems),
  };
}

function determineDishName(ingredients, cookingResult) {
  if (cookingResult === "burnt") {
    return "Burnt Fried Rice";
  }

  if (cookingResult === "undercooked") {
    return "Undercooked Fried Rice";
  }

  if (cookingResult === "soggy") {
    return "Soggy Fried Rice";
  }

  const { egg, garlic, shallot, chilli, sweetSoy } = ingredients;
  const hasClassicSeasoning =
    garlic > 0 && shallot > 0 && sweetSoy > 0;

  if (hasClassicSeasoning && egg > 0 && chilli > 0) {
    return "Spicy Egg Nasi Goreng";
  }

  if (hasClassicSeasoning) {
    return "Classic Nasi Goreng";
  }

  if (egg > 0 && chilli > 0) {
    return "Spicy Egg Fried Rice";
  }

  if (egg > 0) {
    return "Egg Fried Rice";
  }

  if (chilli > 0) {
    return "Spicy Fried Rice";
  }

  if (garlic > 0 || shallot > 0 || sweetSoy > 0) {
    return "Experimental Fried Rice";
  }

  return "Plain Fried Rice";
}

function determineQuality(score) {
  if (score >= 90) {
    return "Excellent";
  }

  if (score >= 75) {
    return "Good";
  }

  if (score >= 55) {
    return "Acceptable";
  }

  if (score >= 30) {
    return "Poor";
  }

  return "Failed";
}

function createFeedback(quality, traits, problems) {
  if (problems.length > 0) {
    return `${quality}. The dish was ${problems.join(", ")}.`;
  }

  if (traits.length > 0) {
    return `${quality}. The dish was ${traits.join(", ")}.`;
  }

  return `${quality}. A basic fried rice with little seasoning.`;
}
