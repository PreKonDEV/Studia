import Anthropic from '@anthropic-ai/sdk';

// Initialize Claude client
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

// Default model configuration
const DEFAULT_MODEL = process.env.CLAUDE_MODEL || 'claude-haiku-4-5-20251001';
const MAX_TOKENS = 8192;

export interface ClaudeMessage {
  role: 'user' | 'assistant';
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
    const textContent = response.content.find((block) => block.type === 'text');
    
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text content in Claude response');
    }

    return textContent.text;
  } catch (error) {
    console.error('Error calling Claude API:', error);
    throw new Error(
      `Failed to generate completion: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Load prompts from JSON file
 */
function loadPrompts() {
  try {
    const prompts = require('@/config/prompts.json');
    return prompts.prompts;
  } catch (error) {
    console.error('Error loading prompts.json:', error);
    // Fallback to default prompts
    return {
      note_generation: {
        systemPrompt: 'Tu es un assistant pédagogique expert spécialisé dans la création de notes d\'étude structurées.',
        userPromptTemplate: 'Voici le contenu d\'un document éducatif. Crée des notes d\'étude détaillées.\n\n{content}',
        temperature: 0.5,
        maxTokens: 4096
      }
    };
  }
}

/**
 * Generate structured notes from PDF text using Claude
 * @param pdfText - Extracted text from PDF
 * @returns Structured notes as markdown
 */
export async function generateNotesFromPDF(
  pdfText: string
): Promise<string> {
  const prompts = loadPrompts();
  const noteGenPrompt = prompts.note_generation;

  const userMessage = noteGenPrompt.userPromptTemplate.replace('{content}', pdfText);

  return generateCompletion({
    messages: [
      {
        role: 'user',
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
  numberOfQuestions: number = 5
): Promise<string> {
  const systemPrompt = `Tu es un assistant intelligent spécialisé dans la création de quiz éducatifs. 
Crée des questions pertinentes et variées basées sur le contenu fourni.
Réponds toujours en format JSON valide.`;

  const userMessage = `Voici le contenu d'un document PDF. Génère ${numberOfQuestions} questions de quiz basées sur ce contenu :

${pdfText}

Format attendu (JSON) :
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Explication de la réponse"
    }
  ]
}`;

  return generateCompletion({
    messages: [
      {
        role: 'user',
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
  academicLevel: string;
  multipleChoice: number;
  trueFalse: number;
  shortAnswer: number;
  longAnswer: number;
}

export interface GeneratedQuestion {
  type: 'MULTIPLE_CHOICE' | 'SHORT_ANSWER' | 'TRUE_FALSE' | 'LONG_ANSWER';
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
  const prompts = loadPrompts();
  const quizPrompt = prompts.quiz_generation;

  const difficultyMap: Record<string, string> = {
    easy: 'Facile',
    medium: 'Moyen',
    difficult: 'Difficile',
    expert: 'Expert',
  };

  const levelMap: Record<string, string> = {
    primary: 'Primaire',
    elementary: 'Secondaire',
    collegial: 'Collégial',
    bachelor: 'Baccalauréat',
    master: 'Maîtrise',
    doctorate: 'Doctorat',
  };

  const userMessage = quizPrompt.userPromptTemplate
    .replace('{content}', params.content)
    .replace('{difficulty}', difficultyMap[params.difficulty] || params.difficulty)
    .replace('{academicLevel}', levelMap[params.academicLevel] || params.academicLevel)
    .replace('{multipleChoice}', String(params.multipleChoice))
    .replace('{trueFalse}', String(params.trueFalse))
    .replace('{shortAnswer}', String(params.shortAnswer))
    .replace('{longAnswer}', String(params.longAnswer));

  const response = await generateCompletion({
    messages: [
      {
        role: 'user',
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
      throw new Error('No JSON found in response');
    }
    return JSON.parse(jsonMatch[0]) as GeneratedQuiz;
  } catch (error) {
    console.error('Failed to parse quiz response:', response);
    throw new Error('Failed to parse quiz questions from AI response');
  }
}

export interface AnswerFeedbackParams {
  question: string;
  questionType: string;
  correctAnswer: string;
  userAnswer: string;
  explanation: string;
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
  const prompts = loadPrompts();
  const feedbackPrompt = prompts.answer_feedback;

  const userMessage = feedbackPrompt.userPromptTemplate
    .replace('{question}', params.question)
    .replace('{questionType}', params.questionType)
    .replace('{correctAnswer}', params.correctAnswer)
    .replace('{userAnswer}', params.userAnswer)
    .replace('{explanation}', params.explanation || '');

  const response = await generateCompletion({
    messages: [
      {
        role: 'user',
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
      throw new Error('No JSON found in response');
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
    console.error('Failed to parse feedback response:', response);
    // Return a default feedback
    return {
      isCorrect: false,
      feedback: 'Unable to evaluate your answer. Please try again.',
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
  maxLength: number = 200
): Promise<string> {
  const systemPrompt = `Tu es un assistant intelligent spécialisé dans la création de résumés concis et informatifs.`;

  const userMessage = `Résume le contenu suivant en environ ${maxLength} mots maximum. 
Concentre-toi sur les points essentiels et les idées principales :

${pdfText}`;

  return generateCompletion({
    messages: [
      {
        role: 'user',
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
  question: string
): Promise<string> {
  const systemPrompt = `Tu es un assistant intelligent qui répond aux questions basées sur le contenu fourni. 
Utilise uniquement l'information du document pour répondre. 
Si l'information n'est pas disponible dans le document, indique-le clairement.`;

  const userMessage = `Contexte (extrait du PDF) :
${pdfText}

Question : ${question}

Réponds à la question en te basant uniquement sur le contexte fourni.`;

  return generateCompletion({
    messages: [
      {
        role: 'user',
        content: userMessage,
      },
    ],
    systemPrompt,
    temperature: 0.3,
  });
}

export { anthropic };

