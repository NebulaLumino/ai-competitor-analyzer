import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16",
});

export async function POST(req: NextRequest) {
  try {
    const { company, industry } = await req.json();
    if (!company?.trim() || !industry?.trim()) {
      return NextResponse.json({ error: "Company and industry are required" }, { status: 400 });
    }

    const prompt = `You are a competitive intelligence analyst. Analyze the competitive landscape for the following company.

Company: "${company}"
Industry: "${industry}"

Respond ONLY with valid JSON (no markdown, no text outside the JSON object):
{
  "company": "the company name",
  "industry": "the industry",
  "competitors": [
    {
      "name": "Competitor Name",
      "strengths": ["strength 1", "strength 2", "strength 3"],
      "weaknesses": ["weakness 1", "weakness 2"],
      "marketShare": "approx market share or size description",
      "pricing": "pricing positioning description",
      "targetAudience": "primary target audience"
    }
  ],
  "swot": {
    "strengths": ["S1", "S2", "S3", "S4"],
    "weaknesses": ["W1", "W2", "W3"],
    "opportunities": ["O1", "O2", "O3"],
    "threats": ["T1", "T2", "T3"]
  },
  "marketPositioning": "2-3 paragraph analysis of how ${company} is positioned vs competitors",
  "battleCards": [
    {
      "competitor": "Competitor Name",
      "tips": ["specific talking point or differentiator", "how to position against them", "pricing angle"]
    }
  ],
  "marketTrends": ["trend 1", "trend 2", "trend 3", "trend 4"],
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3", "recommendation 4"]
}`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      max_tokens: 1800,
    });

    const raw = completion.choices[0]?.message?.content?.trim() || "{}";
    const parsed = JSON.parse(raw.replace(/```json|```/g, ""));
    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Analyze error:", err);
    return NextResponse.json({ error: "Analysis failed. Please try again." }, { status: 500 });
  }
}
