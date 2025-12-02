import Anthropic from "@anthropic-ai/sdk";

// Initialize Claude client
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

// Default model configuration
const DEFAULT_MODEL = process.env.CLAUDE_MODEL || "claude-haiku-4-5-20251001";
const MAX_TOKENS = 8192;

// Human readable language names for prompts
const LANGUAGE_NAMES: Record<string, string> = {
  FR: "Français",
  EN: "English",
  ES: "Spanish",
};

const getTargetLanguage = (language?: string) => {
  if (!language) {
    // French by default
    return LANGUAGE_NAMES.FR;
  }
  const normalized = language.toUpperCase();
  return LANGUAGE_NAMES[normalized] || language;
};

export interface ClaudeMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ClaudeCompletionOptions {
  messages: ClaudeMessage[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
}

/**
 * Generate a completion using Claude API
 * @param options - Configuration options for the Claude API call
 * @returns The generated text response
 */
export async function generateCompletion(
  options: ClaudeCompletionOptions
): Promise<string> {
  try {
    const {
      messages,
      model = DEFAULT_MODEL,
      maxTokens = MAX_TOKENS,
      temperature = 0.7,
      systemPrompt,
    } = options;

    const response = await anthropic.messages.create({
      model,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
    });

    // Extract text from the response
    const textContent = response.content.find((block) => block.type === "text");

    if (!textContent || textContent.type !== "text") {
      throw new Error("No text content in Claude response");
    }

    return textContent.text;
  } catch (error) {
    console.error("Error calling Claude API:", error);
    throw new Error(
      `Failed to generate completion: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

/**
 * Load prompts from JSON file
 */
function loadPrompts(language: string = "FR") {
  try {
    const rawPrompts = require("@/config/prompts.json");

    const targetLanguage = getTargetLanguage(language) || "Français";

    // Inject language rules into every system prompt automatically
    const prompts = rawPrompts.prompts;

    for (const key of Object.keys(prompts)) {
      const p = prompts[key];

      // Wrap system prompt to enforce strict language requirements
      p.systemPrompt = `
${p.systemPrompt}

LANGUAGE RULES (STRICT):
- You MUST respond entirely in ${targetLanguage}.
- If the input text is in another language, you MUST translate it into ${targetLanguage}.
- Do NOT include any content in any language other than ${targetLanguage}.
- All generated text (questions, notes, explanations, summaries, JSON fields) MUST be in ${targetLanguage}.
`;

      // Inject language into user prompt template if relevant
      if (p.userPromptTemplate) {
        p.userPromptTemplate = p.userPromptTemplate.replace(
          "{language}",
          targetLanguage
        );
      }
    }

    return prompts;
  } catch (error) {
    console.error("Error loading prompts.json:", error);

    // Fallback version with language rules
    return {
      note_generation: {
        systemPrompt: `
You are an educational assistant.
LANGUAGE RULES (STRICT):
- Respond only in ${language}.
- Translate the content if needed.
`,
        userPromptTemplate: `Create structured study notes in ${language}. Content:\n\n{content}`,
        temperature: 0.5,
        maxTokens: 4096,
      },
    };
  }
}

/**
 * Generate structured notes from PDF text using Claude
 * @param pdfText - Extracted text from PDF
 * @returns Structured notes as markdown
 */
export async function generateNotesFromPDF(
  pdfText: string,
  language: string = "FR"
): Promise<string> {
  const prompts = loadPrompts(language);
  const noteGenPrompt = prompts.note_generation;

  const userMessage = noteGenPrompt.userPromptTemplate.replace(
    "{content}",
    pdfText
  );

  return generateCompletion({
    messages: [
      {
        role: "user",
        content: userMessage,
      },
    ],
    systemPrompt: noteGenPrompt.systemPrompt,
    temperature: noteGenPrompt.temperature || 0.5,
    maxTokens: noteGenPrompt.maxTokens || MAX_TOKENS,
  });
}

/**
 * Generate quiz questions from PDF text using Claude
 * @param pdfText - Extracted text from PDF
 * @param numberOfQuestions - Number of quiz questions to generate
 * @returns Quiz questions as JSON string
 */
export async function generateQuizFromPDF(
  pdfText: string,
  numberOfQuestions: number = 5,
  language: string = "English"
): Promise<string> {
  const systemPrompt = `
You are an AI specialized in generating educational quizzes.

LANGUAGE REQUIREMENT (STRICT RULES):
- You MUST generate the entire quiz in the target language: ${language}.
- If the PDF content is in another language, you MUST translate it into ${language}.
- DO NOT use any language other than ${language}.
- All text, including questions, answers, explanations, must be in ${language}.

OUTPUT FORMAT:
- Return ONLY a valid JSON object.
- Never include commentary or text outside JSON.
  `;

  const userMessage = `
Generate ${numberOfQuestions} quiz questions based on the following content:

${pdfText}

Expected JSON structure:
{
  "questions": [
    {
      "question": "Question text in ${language}",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Explanation in ${language}"
    }
  ]
}`;

  return generateCompletion({
    messages: [
      {
        role: "user",
        content: userMessage,
      },
    ],
    systemPrompt,
    temperature: 0.7,
  });
}

export interface QuizGenerationParams {
  content: string;
  difficulty: string;
  language: string;
  academicLevel: string;
  multipleChoice: number;
  trueFalse: number;
  shortAnswer: number;
  longAnswer: number;
}

export interface GeneratedQuestion {
  type: "MULTIPLE_CHOICE" | "SHORT_ANSWER" | "TRUE_FALSE" | "LONG_ANSWER";
  question: string;
  options: string[] | null;
  correctAnswer: string;
  explanation: string;
}

export interface GeneratedQuiz {
  questions: GeneratedQuestion[];
}

/**
 * Generate quiz questions using the quiz_generation prompt
 */
export async function generateQuizQuestions(
  params: QuizGenerationParams
): Promise<GeneratedQuiz> {
  const prompts = loadPrompts(params.language);
  const quizPrompt = prompts.quiz_generation;

  const difficultyMap: Record<string, string> = {
    easy: "Facile",
    medium: "Moyen",
    difficult: "Difficile",
    expert: "Expert",
  };

  const languageMap: Record<string, string> = {
    FR: "Français",
    EN: "English",
    ES: "Español",
  };

  const levelMap: Record<string, string> = {
    primary: "Primaire",
    elementary: "Secondaire",
    collegial: "Collégial",
    bachelor: "Baccalauréat",
    master: "Maîtrise",
    doctorate: "Doctorat",
  };

  const userMessage = quizPrompt.userPromptTemplate
    .replace("{content}", params.content)
    .replace(
      "{difficulty}",
      difficultyMap[params.difficulty] || params.difficulty
    )
    .replace("{language}", languageMap[params.language] || params.language)
    .replace(
      "{academicLevel}",
      levelMap[params.academicLevel] || params.academicLevel
    )
    .replace("{multipleChoice}", String(params.multipleChoice))
    .replace("{trueFalse}", String(params.trueFalse))
    .replace("{shortAnswer}", String(params.shortAnswer))
    .replace("{longAnswer}", String(params.longAnswer));

  const response = await generateCompletion({
    messages: [
      {
        role: "user",
        content: userMessage,
      },
    ],
    systemPrompt: quizPrompt.systemPrompt,
    temperature: quizPrompt.temperature || 0.7,
    maxTokens: quizPrompt.maxTokens || 4096,
  });

  // Parse JSON response
  try {
    // Try to extract JSON from the response (in case there's extra text)
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }
    return JSON.parse(jsonMatch[0]) as GeneratedQuiz;
  } catch (error) {
    console.error("Failed to parse quiz response:", response);
    throw new Error("Failed to parse quiz questions from AI response");
  }
}

export interface AnswerFeedbackParams {
  question: string;
  questionType: string;
  correctAnswer: string;
  userAnswer: string;
  explanation: string;
  language?: string;
}

export interface AnswerFeedback {
  isCorrect: boolean;
  feedback: string;
  grade?: number; // Grade out of 100 for SHORT_ANSWER and LONG_ANSWER types
}

/**
 * Get feedback for a user's answer
 */
export async function getAnswerFeedback(
  params: AnswerFeedbackParams
): Promise<AnswerFeedback> {
  const prompts = loadPrompts(params.language || "FR");
  const feedbackPrompt = prompts.answer_feedback;

  const userMessage = feedbackPrompt.userPromptTemplate
    .replace("{question}", params.question)
    .replace("{questionType}", params.questionType)
    .replace("{correctAnswer}", params.correctAnswer)
    .replace("{userAnswer}", params.userAnswer)
    .replace("{explanation}", params.explanation || "");

  const response = await generateCompletion({
    messages: [
      {
        role: "user",
        content: userMessage,
      },
    ],
    systemPrompt: feedbackPrompt.systemPrompt,
    temperature: feedbackPrompt.temperature || 0.5,
    maxTokens: feedbackPrompt.maxTokens || 512,
  });

  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }
    const parsed = JSON.parse(jsonMatch[0]);

    // For SHORT_ANSWER and LONG_ANSWER, determine isCorrect based on grade
    // Grade >= 60 is considered correct
    if (parsed.grade !== undefined) {
      return {
        isCorrect: parsed.grade >= 60,
        feedback: parsed.feedback,
        grade: parsed.grade,
      };
    }

    return parsed as AnswerFeedback;
  } catch (error) {
    console.error("Failed to parse feedback response:", response);
    // Return a default feedback
    return {
      isCorrect: false,
      feedback: "Unable to evaluate your answer. Please try again.",
    };
  }
}

/**
 * Generate a summary from PDF text using Claude
 * @param pdfText - Extracted text from PDF
 * @param maxLength - Maximum length of summary in words
 * @returns Summary text
 */
export async function generateSummaryFromPDF(
  pdfText: string,
  maxLength: number = 200,
  language: string = "FR"
): Promise<string> {
  const targetLanguage = getTargetLanguage(language);

  const systemPrompt = `You are an assistant specialized in creating concise, informative summaries.

LANGUAGE RULES (STRICT):
- Respond ONLY in ${targetLanguage}.
- If the PDF content is in another language, translate it into ${targetLanguage}.
- Do NOT include any text in any other language.`;

  const userMessage = `Summarize the following content in about ${maxLength} words.
Focus on the key points and main ideas. Return the summary in ${targetLanguage}.

${pdfText}`;

  return generateCompletion({
    messages: [
      {
        role: "user",
        content: userMessage,
      },
    ],
    systemPrompt,
    temperature: 0.5,
  });
}

/**
 * Answer a question based on PDF text context using Claude
 * @param pdfText - Extracted text from PDF
 * @param question - User's question
 * @returns Answer based on the PDF context
 */
export async function answerQuestionFromPDF(
  pdfText: string,
  question: string,
  language: string = "FR"
): Promise<string> {
  const targetLanguage = getTargetLanguage(language);

  const systemPrompt = `You are an assistant that answers questions strictly using the provided content.

LANGUAGE RULES (STRICT):
- Respond ONLY in ${targetLanguage}.
- If the PDF content is in another language, translate relevant parts to ${targetLanguage}.
- If the answer is not in the document, clearly say so in ${targetLanguage}.`;

  const userMessage = `Context (excerpt from PDF):
${pdfText}

Question: ${question}

Answer the question using ONLY the provided context. Reply in ${targetLanguage}.`;

  return generateCompletion({
    messages: [
      {
        role: "user",
        content: userMessage,
      },
    ],
    systemPrompt,
    temperature: 0.3,
  });
}

export { anthropic };
