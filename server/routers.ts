import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getParkingStatus, updateParkingStatus, addParkingEvent, getParkingEvents } from "./db";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  parking: router({
    getStatus: publicProcedure.query(() => getParkingStatus()),
    updateStatus: publicProcedure
      .input(
        z.object({
          freeSlots: z.number().optional(),
          slot1Occupied: z.number().optional(),
          slot2Occupied: z.number().optional(),
          slot3Occupied: z.number().optional(),
          curtainClosed: z.number().optional(),
          gateOpen: z.number().optional(),
          barrier1Open: z.number().optional(),
          barrier2Open: z.number().optional(),
          barrier3Open: z.number().optional(),
          esp32Connected: z.number().optional(),
        })
      )
      .mutation(({ input }) => updateParkingStatus(input)),
    getEvents: publicProcedure
      .input(z.object({ limit: z.number().default(20) }))
      .query(({ input }) => getParkingEvents(input.limit)),
    addEvent: publicProcedure
      .input(
        z.object({
          eventType: z.string(),
          slotNumber: z.number().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(({ input }) => addParkingEvent(input)),
    controlGate: publicProcedure
      .input(z.object({ action: z.enum(["open", "close"]) }))
      .mutation(async ({ input }) => {
        await addParkingEvent({
          eventType: "gate_control",
          description: `Gate ${input.action}`,
        });
        return { success: true, action: input.action };
      }),
    controlBarrier: publicProcedure
      .input(
        z.object({
          slotNumber: z.number().min(1).max(3),
          action: z.enum(["open", "close"]),
        })
      )
      .mutation(async ({ input }) => {
        await addParkingEvent({
          eventType: "barrier_control",
          slotNumber: input.slotNumber,
          description: `Barrier ${input.slotNumber} ${input.action}`,
        });
        return { success: true, slot: input.slotNumber, action: input.action };
      }),
    systemReset: publicProcedure.mutation(async () => {
      await updateParkingStatus({
        freeSlots: 3,
        slot1Occupied: 0,
        slot2Occupied: 0,
        slot3Occupied: 0,
        gateOpen: 0,
        barrier1Open: 0,
        barrier2Open: 0,
        barrier3Open: 0,
      });
      await addParkingEvent({
        eventType: "system_reset",
        description: "System reset",
      });
      return { success: true };
    }),
  }),
});

export type AppRouter = typeof appRouter;
