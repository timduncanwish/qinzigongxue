import { TRPCError } from "@trpc/server";
import { getCurrentMembership } from "./db";
import { protectedProcedure } from "./_core/trpc";

export const memberProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  const membership = await getCurrentMembership(ctx.user.id);
  if (!membership) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "该内容仅向有效会员开放，请先完成入会。",
    });
  }
  return next({ ctx: { ...ctx, membership } });
});

export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "需要管理员权限。" });
  }
  return next({ ctx });
});
