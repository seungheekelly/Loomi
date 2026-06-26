import { v } from "convex/values";
import { internalQuery } from "./_generated/server";

export const gatherContext = internalQuery({
  args: { documentId: v.id("documents"), ownerId: v.id("users") },
  handler: async (ctx, { documentId, ownerId }) => {
    const doc = await ctx.db.get(documentId);
    if (!doc || doc.ownerId !== ownerId) throw new Error("Document not found");

    const knowledge = await ctx.db
      .query("knowledge")
      .withIndex("by_document", (q) => q.eq("documentId", documentId))
      .collect();

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_document", (q) => q.eq("documentId", documentId))
      .order("desc")
      .take(12);

    return {
      title: doc.title,
      knowledge: knowledge.map((k) => ({ title: k.title, text: k.text })),
      history: messages
        .reverse()
        .map((m) => ({ role: m.role, content: m.content })),
    };
  },
});
