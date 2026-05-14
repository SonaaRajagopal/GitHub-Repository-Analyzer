import { GoogleGenerativeAI } from "@google/generative-ai";
import { CONFIG } from "../config/index.js";
import { log } from "../utils/logger.js";

export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    if (!CONFIG.GEMINI.API_KEY) {
      throw new Error("GEMINI_API_KEY is required");
    }

    this.genAI = new GoogleGenerativeAI(CONFIG.GEMINI.API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: CONFIG.GEMINI.MODEL });
  }

  async generateResponse(
    prompt: string,
    context: string[],
    sources?: { filePath: string; startLine?: number; endLine?: number }[]
  ): Promise<string> {
    try {
      log.processing(
        `Generating Gemini response for prompt: "${prompt.substring(0, 50)}..."`
      );
      log.info(`Using ${context.length} context chunks`);

      // Debug: Log context sources for troubleshooting
      if (context.length > 0) {
        log.debug(`Context preview: ${context[0].substring(0, 100)}...`);
      }

      let fullPrompt: string;
      const isGreeting = this.isSimpleGreeting(prompt);
      let sourcesText = "";
      if (sources && sources.length > 0) {
        sourcesText = sources
          .map(
            (src) =>
              `- ${src.filePath}${
                src.startLine ? ` (lines ${src.startLine}-${src.endLine})` : ""
              }`
          )
          .join("\n");
      }

      if (context.length === 0 || isGreeting) {
        fullPrompt = `
You are RepoQuery, an AI assistant that helps developers understand and query code repositories.

The user said: "${prompt}"

$${
          isGreeting
            ? "This appears to be a greeting. Respond warmly and introduce yourself as RepoQuery."
            : "No specific code context was found for this query."
        }

You are currently helping the user explore a code repository. $${
          isGreeting
            ? "Let them know you can help them understand their codebase, answer questions about files, functions, architecture, and more."
            : "You can help them ask more specific questions about files, functions, or concepts they're interested in."
        }

Instructions:
- Answer in markdown format.
- If the user asks for code, include code blocks.
- If you use information from a file, mention the file path.
- If the context is not enough, say so and suggest what the user can ask next.
- Be concise, friendly, and focused on code repository analysis.
`;
      } else {
        const contextString = context.join("\n\n");
        const contextRelevant = this.isContextRelevant(prompt, contextString);
        if (!contextRelevant) {
          log.warn("Retrieved context may not be relevant to the query");
        }
        fullPrompt = `
You are RepoQuery, an AI assistant that helps developers understand code repositories.

User question: "${prompt}"

Relevant code context:
\n\n\n${contextString}\n\n\n
$${sourcesText ? `Context sources:\n${sourcesText}\n` : ""}

Instructions:
- Answer in markdown format.
- If the user asks for code, include code blocks.
- If you use information from a file, mention the file path.
- If the context is not enough, say so and suggest what the user can ask next.
- Be specific to their codebase and provide actionable insights. If the code context doesn't directly answer their question, acknowledge this and provide what helpful information you can from the code shown.
`;
      }

      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      const responseText = response.text();
      log.success(
        `Gemini response generated (${responseText.length} characters)`
      );
      return responseText;
    } catch (error) {
      log.error("Failed to generate response with Gemini:", error);
      throw new Error("Failed to generate response");
    }
  }

  private isSimpleGreeting(prompt: string): boolean {
    const greetings = [
      "hello",
      "hi",
      "hey",
      "greetings",
      "good morning",
      "good afternoon",
      "good evening",
    ];
    const lowerPrompt = prompt.toLowerCase().trim();
    return (
      greetings.some(
        (greeting) =>
          lowerPrompt === greeting || lowerPrompt.startsWith(greeting + " ")
      ) && lowerPrompt.length < 50
    );
  }

  private isContextRelevant(prompt: string, context: string): boolean {
    // Simple relevance check - look for common programming terms vs unrelated content
    const programmingTerms = [
      "function",
      "class",
      "import",
      "export",
      "const",
      "let",
      "var",
      "async",
      "await",
      "return",
    ];
    const lowerContext = context.toLowerCase();

    // If context contains multiple programming terms, it's likely relevant
    const programmingTermCount = programmingTerms.filter((term) =>
      lowerContext.includes(term)
    ).length;

    // Check for obvious irrelevant content
    const irrelevantTerms = [
      "whatsapp",
      "twilio",
      "python",
      "yaml",
      "gmail",
      "email alert",
    ];
    const hasIrrelevantTerms = irrelevantTerms.some((term) =>
      lowerContext.includes(term)
    );

    return programmingTermCount >= 2 && !hasIrrelevantTerms;
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      log.processing(
        `Generating embedding for text (${text.length} characters)`
      );
      // Note: Google's embedding API might be different, using the text embeddings model
      const embeddingModel = this.genAI.getGenerativeModel({
        model: "text-embedding-004",
      });
      const result = await embeddingModel.embedContent(text);
      log.success(
        `Embedding generated (${result.embedding.values.length} dimensions)`
      );
      return result.embedding.values;
    } catch (error) {
      log.error("Failed to generate embedding with Gemini:", error);
      throw new Error("Failed to generate embedding");
    }
  }

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      log.processing(`Generating ${texts.length} embeddings in batch`);
      const embeddings = await Promise.all(
        texts.map((text) => this.generateEmbedding(text))
      );
      log.success(`Generated ${embeddings.length} embeddings successfully`);
      return embeddings;
    } catch (error) {
      log.error("Failed to generate embeddings with Gemini:", error);
      throw new Error("Failed to generate embeddings");
    }
  }
}
