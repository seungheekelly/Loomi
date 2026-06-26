import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internalMutation, query } from "./_generated/server";

export const listByDocument = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const doc = await ctx.db.get(documentId);
    if (!doc || doc.ownerId !== userId) return [];
    return await ctx.db
      .query("messages")
      .withIndex("by_document", (q) => q.eq("documentId", documentId))
      .order("asc")
      .collect();
  },
});

export const save = internalMutation({
  args: {
    documentId: v.id("documents"),
    ownerId: v.id("users"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
  },
  handler: async (ctx, { documentId, ownerId, role, content }) => {
    return await ctx.db.insert("messages", {
      documentId,
      ownerId,
      role,
      content,
      createdAt: Date.now(),
    });
  },
});
