const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper: sleep for ms
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

exports.generateLessonPlan = async (details) => {
  const { subject, grade, term, week, topic, duration } = details;

  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const prompt = `
    You are an expert Ghana Basic School teacher with deep knowledge of the NaCCA curriculum.
    Generate a detailed lesson plan for the following:
    - Subject: ${subject}
    - Grade: ${grade}
    - Term: ${term}
    - Week: ${week}
    - Topic: ${topic}
    - Duration: ${duration}

    REQUIREMENTS:
    1. Follow the NaCCA curriculum structure strictly.
    2. Use Ghanaian examples, names, and contexts (e.g., local markets, farming, trotros, cities like Accra, Kumasi, Tamale, local foods, etc.).
    3. Ensure learning objectives are SMART (Specific, Measurable, Achievable, Relevant, Time-bound) and age-appropriate for ${grade}.
    4. The activities should be engaging and learner-centered.

    The response MUST be in structured JSON format only, with the following keys:
    {
      "strand": "The broad area of study according to NaCCA",
      "subStrand": "The specific area under the strand",
      "objectives": ["Array of learning objectives"],
      "teachingLearningResources": ["List of materials needed"],
      "activities": {
        "starter": "Engaging introduction to hook students (5-10 mins)",
        "main": "Step-by-step teaching and learning process (development)",
        "plenary": "Wrap up and summary of the lesson"
      },
      "assessment": "How you will check for understanding",
      "reflection": "A concluding thought or homework for students"
    }

    Respond ONLY with the JSON object. Do not include any markdown formatting like \`\`\`json or extra text.
    `;

  const MAX_RETRIES = 3;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`AI generation attempt ${attempt}/${MAX_RETRIES}...`);
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Basic cleaning in case the AI includes markdown backticks
      const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

      return JSON.parse(cleanedText);
    } catch (error) {
      console.error(`AI Generation Error (attempt ${attempt}):`, error.message || error);

      // If rate limited (429), retry with exponential backoff
      if (error.status === 429 && attempt < MAX_RETRIES) {
        const waitTime = Math.pow(2, attempt) * 5000; // 10s, 20s
        console.log(`Rate limited. Retrying in ${waitTime / 1000}s...`);
        await sleep(waitTime);
        continue;
      }

      // For other errors, or final retry failure, throw descriptive error
      if (error.status === 429) {
        throw new Error("The AI service is currently busy. Please wait a moment and try again.");
      } else if (error.status === 404) {
        throw new Error("AI model not found. Please contact support.");
      } else if (error.status === 403) {
        throw new Error("API key is invalid or does not have access. Please check your configuration.");
      } else {
        throw new Error(`Failed to generate lesson plan: ${error.message || 'Unknown AI error'}`);
      }
    }
  }
};
