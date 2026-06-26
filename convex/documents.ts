import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query, QueryCtx } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

async function requireUser(ctx: QueryCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

async function getOwnedDocument(
  ctx: QueryCtx,
  documentId: Id<"documents">,
  userId: Id<"users">,
): Promise<Doc<"documents">> {
  const doc = await ctx.db.get(documentId);
  if (!doc || doc.ownerId !== userId) {
    throw new Error("Document not found");
  }
  return doc;
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("documents")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const doc = await ctx.db.get(documentId);
    if (!doc || doc.ownerId !== userId) return null;
    return doc;
  },
});

export const create = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);
    const now = Date.now();
    return await ctx.db.insert("documents", {
      ownerId: userId,
      title: "Untitled document",
      content: "",
      updatedAt: now,
    });
  },
});

export const rename = mutation({
  args: { documentId: v.id("documents"), title: v.string() },
  handler: async (ctx, { documentId, title }) => {
    const userId = await requireUser(ctx);
    await getOwnedDocument(ctx, documentId, userId);
    await ctx.db.patch(documentId, {
      title: title.trim() || "Untitled document",
      updatedAt: Date.now(),
    });
  },
});

export const updateContent = mutation({
  args: { documentId: v.id("documents"), content: v.string() },
  handler: async (ctx, { documentId, content }) => {
    const userId = await requireUser(ctx);
    await getOwnedDocument(ctx, documentId, userId);
    await ctx.db.patch(documentId, { content, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    const userId = await requireUser(ctx);
    await getOwnedDocument(ctx, documentId, userId);

    const knowledge = await ctx.db
      .query("knowledge")
      .withIndex("by_document", (q) => q.eq("documentId", documentId))
      .collect();
    for (const k of knowledge) await ctx.db.delete(k._id);

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_document", (q) => q.eq("documentId", documentId))
      .collect();
    for (const m of messages) await ctx.db.delete(m._id);

    await ctx.db.delete(documentId);
  },
});
