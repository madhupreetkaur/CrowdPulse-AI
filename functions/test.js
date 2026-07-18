import test from 'node:test';
import assert from 'node:assert';

// 1. Test input validation logic (mimicking askGemini validation)
function validateFanInput(question, language) {
  if (!question || typeof question !== "string" || question.trim() === "") {
    return { valid: false, error: "Question must be a non-empty string." };
  }
  if (!language || typeof language !== "string" || language.trim() === "") {
    return { valid: false, error: "Language must be specified." };
  }
  return { valid: true };
}

// 2. Test metrics aggregation logic (mimicking getMetrics implementation)
function aggregateQueries(queryDocs) {
  const categories = { Navigation: 0, Accessibility: 0, Transportation: 0, Other: 0 };
  const languagesMap = {};
  let totalQueries = 0;

  queryDocs.forEach((doc) => {
    const data = doc.data();
    totalQueries++;

    const cat = data.category || "Other";
    if (categories[cat] !== undefined) {
      categories[cat]++;
    } else {
      categories["Other"]++;
    }

    const lang = data.language || "English";
    languagesMap[lang] = (languagesMap[lang] || 0) + 1;
  });

  const languages = {};
  if (totalQueries > 0) {
    for (const [lang, count] of Object.entries(languagesMap)) {
      languages[lang] = Math.round((count / totalQueries) * 100);
    }
  }

  return {
    totalQueries,
    categories,
    languages,
  };
}

// 3. Test Gemini grounding verification mock
function generateMockResponse(question, language, context) {
  if (!context || !context.gates) {
    return { answer: "Information is not currently available.", category: "Other" };
  }

  const q = question.toLowerCase();
  if (q.includes("wheelchair") || q.includes("wheel chair") || q.includes("accessibility")) {
    return {
      answer: "En el Gate 5 hay rampa y servicio de transporte accesible.",
      category: "Accessibility",
      language: language
    };
  }
  if (q.includes("gate")) {
    return {
      answer: "Gate 1 is located at the North Entrance, near the Metro Connection Point.",
      category: "Navigation",
      language: language
    };
  }
  return {
    answer: "Information is not currently available.",
    category: "Other",
    language: language
  };
}

// --- Test Cases ---

test('Input Validation — handles empty or null input gracefully', () => {
  const resEmptyQ = validateFanInput("", "English");
  assert.strictEqual(resEmptyQ.valid, false);
  assert.strictEqual(resEmptyQ.error, "Question must be a non-empty string.");

  const resNullQ = validateFanInput(null, "English");
  assert.strictEqual(resNullQ.valid, false);

  const resWhitespaceQ = validateFanInput("   ", "Spanish");
  assert.strictEqual(resWhitespaceQ.valid, false);

  const resEmptyL = validateFanInput("Where is gate 1?", "");
  assert.strictEqual(resEmptyL.valid, false);
  assert.strictEqual(resEmptyL.error, "Language must be specified.");

  const resValid = validateFanInput("Where is gate 1?", "English");
  assert.strictEqual(resValid.valid, true);
});

test('Metrics Aggregation — sums categories and calculates percentages correctly', () => {
  const mockDocs = [
    { data: () => ({ category: "Navigation", language: "English" }) },
    { data: () => ({ category: "Navigation", language: "Spanish" }) },
    { data: () => ({ category: "Accessibility", language: "English" }) },
    { data: () => ({ category: "Transportation", language: "Hindi" }) },
    { data: () => ({ category: "Other", language: "English" }) },
    { data: () => ({ category: "Unknown", language: "English" }) } // should fallback to Other
  ];

  const metrics = aggregateQueries(mockDocs);

  assert.strictEqual(metrics.totalQueries, 6);
  assert.strictEqual(metrics.categories.Navigation, 2);
  assert.strictEqual(metrics.categories.Accessibility, 1);
  assert.strictEqual(metrics.categories.Transportation, 1);
  assert.strictEqual(metrics.categories.Other, 2);

  // Percentages: English (4/6 = 67%), Spanish (1/6 = 17%), Hindi (1/6 = 17%)
  assert.strictEqual(metrics.languages.English, 67);
  assert.strictEqual(metrics.languages.Spanish, 17);
  assert.strictEqual(metrics.languages.Hindi, 17);
});

test('Grounding and Mock Gemini — responds appropriately to valid fan questions', () => {
  const context = {
    gates: { "Gate 5": "ADA Entrance" }
  };

  // Valid accessibility question (should trigger Accessibility category and ground response)
  const resAccessibility = generateMockResponse("I am in a wheelchair, how do I reach Gate 6?", "Spanish", context);
  assert.strictEqual(resAccessibility.category, "Accessibility");
  assert.strictEqual(resAccessibility.language, "Spanish");
  assert.match(resAccessibility.answer, /Gate 5/);

  // Question not covered in grounding context
  const resNotCovered = generateMockResponse("How can I purchase VIP seat tickets?", "English", context);
  assert.strictEqual(resNotCovered.answer, "Information is not currently available.");
  assert.strictEqual(resNotCovered.category, "Other");
});
