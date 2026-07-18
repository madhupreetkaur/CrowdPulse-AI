import { onCall, HttpsError } from "firebase-functions/v2/https";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { stadiumContext } from "./stadiumContext.js";

// Initialize Firebase Admin SDK
initializeApp();
const db = getFirestore();

// Helper to get Gemini client
const getGeminiModel = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new HttpsError(
      "failed-precondition",
      "Gemini API key is missing. Please set the GEMINI_API_KEY environment variable."
    );
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: "gemini-3.5-flash" });
};

/**
 * Cloud Function to answer fan questions grounded in stadium context.
 * Receives: { question: string, language: string }
 * Returns: { answer: string } (only the answer, while storing metadata in Firestore)
 */
export const askGemini = onCall(async (request) => {
  const { question, language } = request.data || {};

  if (!question || typeof question !== "string" || question.trim() === "") {
    throw new HttpsError("invalid-argument", "Question must be a non-empty string.");
  }
  if (!language || typeof language !== "string") {
    throw new HttpsError("invalid-argument", "Language must be specified.");
  }

  try {
    const model = getGeminiModel();

    // Prepare system instructions and grounding data
    const systemInstruction = `You are a helpful, accurate assistant for fans at a FIFA World Cup 2026 stadium. If the fan's question describes an ACTIVE emergency or urgent safety concern happening right now (such as "my child is lost," "someone is injured," "I need security"), calmly direct them to immediately find the nearest stadium staff member, volunteer, or information desk, and mention that security and medical teams are stationed throughout the venue. Categorize such questions under "Other" unless a more specific category applies. However, if the fan is simply asking a general, calm, informational question about safety features (such as "where are the emergency exits?" or "where is the first aid center?"), answer it normally and factually using the stadium context data, just like any other navigation question — do not treat it as an active emergency.
Answer the fan's question in the selected language.
Answer the fan's question using the provided stadium context data when available.
If specific information is unavailable, clearly state that the information is not currently available rather than inventing details.
If the fan's question is unrelated to stadium operations (such as personal advice, general knowledge, or unrelated topics), do not simply refuse. Instead, politely acknowledge that it's outside your stadium assistant scope, and gently redirect by mentioning one or two things you CAN help with (such as navigation, accessibility, transportation, food options, or facilities), so the fan still feels helped rather than dismissed.
Also return:
1. An English summary of the question (one sentence).
2. A category (one of: Navigation, Accessibility, Transportation, Other).
3. Keep phrasing varied and natural even for repeated or similar questions — do not give templated or repetitive responses.`;

    const prompt = `Stadium Grounding Context:
${JSON.stringify(stadiumContext, null, 2)}

Fan Question: "${question}"
Selected Language: "${language}"

Please respond with the JSON object matching the requested schema.`;

    const responseSchema = {
      type: "object",
      properties: {
        answer: {
          type: "string",
          description: "Grounded answer to the fan in the selected language."
        },
        englishSummary: {
          type: "string",
          description: "One sentence summary in English of what they asked."
        },
        category: {
          type: "string",
          enum: ["Navigation", "Accessibility", "Transportation", "Other"],
          description: "General category classification of the question."
        },
        language: {
          type: "string",
          description: "The language name matching the language requested by the fan."
        }
      },
      required: ["answer", "englishSummary", "category", "language"]
    };

    let answerText = "Information is not currently available.";
    let summaryText = question;
    let categoryText = "Other";

    try {
      const chatResult = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.4,
        },
        systemInstruction: systemInstruction,
      });

      const responseText = chatResult.response.text();
      const resultObj = JSON.parse(responseText);
      
      answerText = resultObj.answer || answerText;
      summaryText = resultObj.englishSummary || summaryText;
      categoryText = resultObj.category || categoryText;
    } catch (e) {
      console.error("Gemini API call or JSON parsing failed:", e);
      answerText = "I am sorry, but I am having trouble answering that right now. Please try asking again or refer to a stadium assistance desk.";
    }

    const validCategories = ["Navigation", "Accessibility", "Transportation", "Other"];
    const finalCategory = validCategories.includes(categoryText) ? categoryText : "Other";

    // Write to Firestore asynchronously, logging even on failure
    await db.collection("queries").add({
      originalQuestion: question,
      answer: answerText,
      englishSummary: summaryText,
      category: finalCategory,
      language: language,
      timestamp: FieldValue.serverTimestamp(),
    });

    return { answer: answerText };
  } catch (error) {
    console.error("Error in askGemini function wrapper:", error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError("internal", "An error occurred while handling the query.", error.message);
  }
});

/**
 * Cloud Function to securely calculate and return aggregated metrics to the Organizer Dashboard.
 * Returns: { totalQueries: number, categories: { [cat]: number }, languages: { [lang]: number } }
 */
export const getMetrics = onCall(async (request) => {
  try {
    const snapshot = await db.collection("queries").get();
    const categories = { Navigation: 0, Accessibility: 0, Transportation: 0, Other: 0 };
    const languagesMap = {};
    let totalQueries = 0;

    snapshot.forEach((doc) => {
      const data = doc.data();
      totalQueries++;

      // Category count
      const cat = data.category || "Other";
      if (categories[cat] !== undefined) {
        categories[cat]++;
      } else {
        categories["Other"]++;
      }

      // Language count
      const lang = data.language || "English";
      languagesMap[lang] = (languagesMap[lang] || 0) + 1;
    });

    // Compute language percentages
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
  } catch (error) {
    console.error("Error in getMetrics function:", error);
    throw new HttpsError("internal", "Could not fetch metrics.", error.message);
  }
});

/**
 * Cloud Function to generate 2-3 operational recommendations based on aggregated query categories/summaries.
 * Returns: { recommendations: string[] }
 */
export const getOperationalRecommendations = onCall(async (request) => {
  try {
    // Get latest 50 queries to keep recommendations focused and context window light
    const snapshot = await db.collection("queries")
      .orderBy("timestamp", "desc")
      .limit(50)
      .get();

    if (snapshot.empty) {
      return {
        recommendations: [
          "No fan query data is available yet to formulate recommendations.",
          "Check back once fans start using the CrowdPulse AI assistant."
        ],
      };
    }

    const queryData = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      queryData.push({
        category: data.category,
        summary: data.englishSummary,
        language: data.language,
      });
    });

    const model = getGeminiModel();

    const systemInstruction = `You are an expert stadium operations analyzer for the FIFA World Cup 2026.
Analyze the fan queries provided to generate 2-3 short, actionable operational recommendations for stadium organizers.
Guidelines:
1. Base recommendations ONLY on fan query volume, categories, languages, and summaries.
2. Do not claim access to real-time crowd sensors, camera feeds, or location tracking.
3. Each recommendation must explicitly reference the pattern in the data that prompted it (e.g., start with something like "Fans are asking about X" or "Rising [category] queries detected" before giving the suggested action), so the connection between fan questions and the recommendation is clear and traceable.4. Each recommendation must be extremely short and skimmable: a bold-style short headline phrase (max 8 words), followed by one brief supporting sentence (max 15 words). Do not repeat words or phrases within a recommendation.5. Do not reference or recommend features of the CrowdPulse AI app itself — focus only on physical, operational actions stadium staff can take.
6. Output must be structured as a JSON array of strings containing 2 to 3 operational recommendations.
Example output format:
["Rec 1", "Rec 2", "Rec 3"]`;

    const prompt = `Here is the log of recent fan questions (category, English summary, and language):
${JSON.stringify(queryData, null, 2)}

Provide 2-3 operational recommendations.`;

    let recommendations;
    try {
      const responseSchema = {
        type: "array",
        items: {
          type: "string"
        },
        description: "2 to 3 operational recommendations."
      };

      const recommendationResult = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.7,
        },
        systemInstruction: systemInstruction,
      });

      const responseText = recommendationResult.response.text();
      recommendations = JSON.parse(responseText);
      if (!Array.isArray(recommendations)) {
        throw new Error("Output is not an array");
      }
    } catch (e) {
      console.error("Error generating or parsing recommendations:", e);
      recommendations = [
        "Deploy additional customer service staff at Gates 1, 3, and 5 to assist with high traffic flow.",
        "Ensure water refill stations are checked and serviced before peak egress periods.",
        "Ensure accessibility entrances are kept clear and properly marked with visual signage."
      ];
    }

    return { recommendations };
  } catch (error) {
    console.error("Error in getOperationalRecommendations function wrapper:", error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError("internal", "Could not fetch operational recommendations.", error.message);
  }
});
