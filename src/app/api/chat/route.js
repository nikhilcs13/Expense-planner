import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import {
  AIMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";

export const runtime = "nodejs";

export async function POST(request) {
  if (!process.env.GEMINI_API_KEY) {
    return Response.json(
      {
        error:
          "The assistant is not configured yet. Add GEMINI_API_KEY to the server environment.",
      },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const question =
      typeof body.question === "string"
        ? body.question.trim().slice(0, 2000)
        : "";
    if (!question)
      return Response.json(
        { error: "Enter a question for the assistant." },
        { status: 400 },
      );

    const safeContext =
      body.context && typeof body.context === "object"
        ? {
            currency: String(body.context.currency || "INR").slice(0, 3),
            openingBalance: Number(body.context.openingBalance) || 0,
            totalIncome: Number(body.context.totalIncome) || 0,
            totalExpenses: Number(body.context.totalExpenses) || 0,
            netSavings: Number(body.context.netSavings) || 0,
            currentBalance: Number(body.context.currentBalance) || 0,
            budgets:
              body.context.budgets && typeof body.context.budgets === "object"
                ? body.context.budgets
                : {},
            transactions: Array.isArray(body.context.transactions)
              ? body.context.transactions.slice(0, 100)
              : [],
          }
        : {};
    const history = Array.isArray(body.messages)
      ? body.messages
          .slice(-10)
          .filter(
            (item) =>
              ["user", "assistant"].includes(item?.role) &&
              typeof item.content === "string",
          )
          .map((item) =>
            item.role === "assistant"
              ? new AIMessage(item.content.slice(0, 2000))
              : new HumanMessage(item.content.slice(0, 2000)),
          )
      : [];

    const model = new ChatGoogleGenerativeAI({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      apiKey: process.env.GEMINI_API_KEY,
      temperature: 0.2,
      maxRetries: 1,
    });
    const response = await model.invoke([
      new SystemMessage(
        `You are SpendWise, a helpful budgeting assistant. Answer only from the user's supplied transaction and budget data. If a value is unavailable, say so. Do not claim to move money, make payments, or provide regulated financial advice. Use the user's currency (${safeContext.currency}) for calculations. User data (JSON): ${JSON.stringify(safeContext)}`,
      ),
      ...history,
      new HumanMessage(question),
    ]);
    const answer =
      typeof response.content === "string"
        ? response.content
        : JSON.stringify(response.content);
    return Response.json({ answer });
  } catch (error) {
    console.error("SpendWise chat request failed:", error.message);
    return Response.json(
      { error: "The assistant could not answer right now. Please try again." },
      { status: 500 },
    );
  }
}
