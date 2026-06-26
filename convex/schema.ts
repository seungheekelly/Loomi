import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,

  documents: defineTable({
    ownerId: v.id("users"),
    title: v.string(),
    content: v.string(),
    updatedAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  knowledge: defineTable({
    documentId: v.id("documents"),
    ownerId: v.id("users"),
    title: v.string(),
    text: v.string(),
    createdAt: v.number(),
  }).index("by_document", ["documentId"]),

  messages: defineTable({
    documentId: v.id("documents"),
    ownerId: v.id("users"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    createdAt: v.number(),
  }).index("by_document", ["documentId"]),
});
