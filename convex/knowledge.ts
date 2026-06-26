import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";

export const listByDocument = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const doc = await ctx.db.get(documentId);
    if (!doc || doc.ownerId !== userId) return [];
    return await ctx.db
      .query("knowledge")
      .withIndex("by_document", (q) => q.eq("documentId", documentId))
      .order("desc")
      .collect();
  },
});

export const add = mutation({
  args: {
    documentId: v.id("documents"),
    title: v.string(),
    text: v.string(),
  },
  handler: async (ctx, { documentId, title, text }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const doc = await ctx.db.get(documentId);
    if (!doc || doc.ownerId !== userId) throw new Error("Document not found");
    return await ctx.db.insert("knowledge", {
      documentId,
      ownerId: userId,
      title: title.trim() || "Untitled note",
      text: text.trim(),
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { knowledgeId: v.id("knowledge") },
  handler: async (ctx, { knowledgeId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const entry = await ctx.db.get(knowledgeId);
    if (!entry || entry.ownerId !== userId) throw new Error("Not found");
    await ctx.db.delete(knowledgeId);
  },
});
