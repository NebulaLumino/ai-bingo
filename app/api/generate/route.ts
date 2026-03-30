import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { theme, playerCount, occasion } = await req.json();

    if (!theme || !occasion) {
      return NextResponse.json(
        { error: "Theme and occasion are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt =
      "You are an expert party game designer. Generate bingo card content and party game variations based on the user's inputs. Include: 24 unique Bingo Square Items (suitable for a 5x5 grid), 2-3 Sample Bingo Card Layouts (grid format), Caller's Card (master list of all 24 items for drawing), Party Game Variations (e.g. Blackout Bingo, Four Corners, Post-It Bingo), Game Rules & Instructions, Prize Suggestions, and Tips for Hosting. Use markdown formatting.";

    const userPrompt =
      `Bingo Theme: ${theme}\n` +
      `Occasion: ${occasion}\n` +
      `Number of Players: ${playerCount || "10-20"}\n\n` +
      `Generate printable bingo cards and party game variations.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2500,
      temperature: 0.9,
    });

    const output = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ output });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
