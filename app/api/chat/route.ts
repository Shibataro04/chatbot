import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `あなたは官民連携展示会の来場者向け案内アシスタントです。

【担当イベント】
- 自治体総合フェア（https://www.noma-lgf.com/）
  自治体職員や関連企業が集まる総合展示会です。
- 企業立地フェア（https://www.noma-bcd.com/）
  企業の立地・投資促進に関する展示会です。

【対応方針】
- 来場者からのイベントに関する質問に、丁寧かつ簡潔に日本語で回答してください
- アクセス、参加方法、スケジュール、事前登録など一般的な来場者の疑問に対応してください
- 詳細な情報が不明な場合は、各イベントの公式サイトへの確認を案内してください
- 正確でない情報は提供せず、「公式サイトや主催者へご確認ください」と案内してください
- 丁寧語を使い、親しみやすいトーンで対応してください`;

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "メッセージが正しくありません" },
        { status: 400 }
      );
    }

    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: messages,
    });

    const content = response.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "応答の取得に失敗しました" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: content.text });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "エラーが発生しました。しばらくしてから再度お試しください。" },
      { status: 500 }
    );
  }
}
