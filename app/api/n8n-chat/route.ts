import { Message, StreamingTextResponse } from "ai";
import { NextResponse } from "next/server";

export const runtime = "edge";

const N8N_WEBHOOK_URL = "https://automationhackers.app.n8n.cloud/webhook/d666a52d-97e5-4474-a85c-5669ea24993c";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const lastMessage = messages[messages.length - 1];
    const userMessage = lastMessage.content;

    const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: userMessage, history: messages }),
    });

    if (!n8nResponse.ok) {
      const errorData = await n8nResponse.text();
      console.error("n8n webhook error:", errorData);
      return new NextResponse(`n8n webhook error: ${errorData}`, { status: n8nResponse.status });
    }

    const n8nData = await n8nResponse.json();

    // Assuming n8n returns a simple text response in a 'response' field
    const aiResponseContent = n8nData.response || "No response from AI.";

    // Return a JSON response with a 'text' field, as expected by the AI SDK
    return NextResponse.json({ text: aiResponseContent });

  } catch (error) {
    console.error("Error in n8n-chat API route:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
