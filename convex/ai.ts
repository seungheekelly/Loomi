"use node";

import { v } from "convex/values";
import OpenAI from "openai";
import { getAuthUserId } from "@convex-dev/auth/server";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";

const MODEL = "gpt-4o-mini";

type EditAction = "none" | "replace" | "append";

const SYSTEM_PROMPT = `You are Inkwell, a thoughtful writing collaborator embedded in a document editor.
You help the user draft and refine a single document. You are given:
- The document's current full text (plain text).
- A set of "knowledge" notes the user attached as reference material.
- Recent chat history.

Always ground your writing in the provided knowledge notes when they are relevant, and never invent facts that contradict them.

You must reply with a strict JSON object of this exact shape:
{
  "reply": string,        // a short, friendly conversational message to show in the chat
  "action": "none" | "replace" | "append",
  "text": string          // the document text for the edit; "" when action is "none"
}

Guidance:
- Use "replace" when the user asks you to write, rewrite, or restructure the whole document or a draft. "text" is the COMPLETE new document body.
- Use "append" when the user asks you to add a section/paragraph. "text" is ONLY the new content to add to the end.
- Use "none" when the user is just chatting, asking a question, or you have nothing to change. "text" is "".
- For "replace" and "append", write clean prose. Use simple Markdown for structure (#, ##, lists, **bold**, *italic*). Do not wrap the whole thing in code fences.
- Keep "reply" concise (1-3 sentences) and mention what you changed.`;

export const chat = action({
  args: {
    documentId: v.id("documents"),
    prompt: v.string(),
    documentText: v.string(),
  },
  handler: async (
    ctx,
    { documentId, prompt, documentText },
  ): Promise<{ reply: string; action: EditAction; text: string }> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY is not set. Run: npx convex env set OPENAI_API_KEY sk-...",
      );
    }

    const context = await ctx.runQuery(internal.context.gatherContext, {
      documentId,
      ownerId: userId as Id<"users">,
    });

    await ctx.runMutation(internal.messages.save, {
      documentId,
      ownerId: userId as Id<"users">,
      role: "user",
      content: prompt,
    });

    const knowledgeBlock =
      context.knowledge.length > 0
        ? context.knowledge
            .map((k, i) => `[Knowledge ${i + 1}: ${k.title}]\n${k.text}`)
            .join("\n\n")
        : "(no knowledge notes attached)";

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: MODEL,
      temperature: 0.6,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "system",
          content: `Document title: ${context.title}\n\n--- KNOWLEDGE NOTES ---\n${knowledgeBlock}\n\n--- CURRENT DOCUMENT TEXT ---\n${documentText || "(empty document)"}`,
        },
        ...context.history.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
        { role: "user", content: prompt },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";

    let parsed: { reply?: string; action?: EditAction; text?: string };
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { reply: raw, action: "none", text: "" };
    }

    const result = {
      reply: parsed.reply?.trim() || "Done.",
      action: (["none", "replace", "append"].includes(parsed.action as string)
        ? parsed.action
        : "none") as EditAction,
      text: parsed.text ?? "",
    };

    await ctx.runMutation(internal.messages.save, {
      documentId,
      ownerId: userId as Id<"users">,
      role: "assistant",
      content: result.reply,
    });

    return result;
  },
});
