2026-12-18T07:17:36.6905943Z import { createHash } from "node:crypto";
2026-12-18T07:17:36.6906456Z import { z } from "zod";
2026-12-18T07:17:36.6915453Z import type { createSupabaseAdminClient } from "@/lib/supabase/admin";
2026-12-18T07:17:36.6915875Z 
2026-12-18T07:17:36.6916112Z const eventIdentity = {
2026-12-18T07:17:36.6916534Z   id: z.string().trim().min(1).max(240),
2026-12-18T07:17:36.6917167Z   orderId: z.string().uuid(),
2026-12-18T07:17:36.6917519Z   paymentAttemptId: z.string().uuid(),
2026-12-18T07:17:36.6917859Z   amountMinor: z.number().int().positive().safe(),
2026-12-18T07:17:36.6918148Z   currency: z.string().regex(/^[A-Z]{3}$/),
2026-12-18T07:17:36.6918391Z   providerReference: z.string().trim().min(1).max(240),
2026-12-18T07:17:36.6918577Z };
2026-12-18T07:17:36.6918808Z export const SandboxPaymentEventSchema = z.discriminatedUnion("type", [
2026-12-18T07:17:36.6919135Z   z.object({ ...eventIdentity, type: z.literal("payment.succeeded") }).strict(),
2026-12-18T07:17:36.6919440Z   z.object({ ...eventIdentity, type: z.literal("payment.failed") }).strict(),
2026-12-18T07:17:36.6919646Z   z
2026-12-18T07:17:36.6919765Z     .object({
2026-12-18T07:17:36.6919895Z       ...eventIdentity,
2026-12-18T07:17:36.6920053Z       type: z.literal("refund.succeeded"),
2026-12-18T07:17:36.6920229Z       refundId: z.string().uuid(),
2026-12-18T07:17:36.6920377Z     })
2026-12-18T07:17:36.6920490Z     .strict(),
2026-12-18T07:17:36.6920610Z ]);
2026-12-18T07:17:36.6920833Z export type SandboxPaymentEvent = z.infer<typeof SandboxPaymentEventSchema>;
2026-12-18T07:17:36.6921147Z type AdminClient = ReturnType<typeof createSupabaseAdminClient>;
2026-12-18T07:17:36.6921306Z 
2026-12-18T07:17:36.6921389Z export type WebhookIngestResult =
2026-12-18T07:17:36.6921543Z   | { kind: "processed" }
2026-12-18T07:17:36.6921682Z   | { kind: "conflict" }
2026-12-18T07:17:36.6921818Z   | { kind: "retry" };
2026-12-18T07:17:36.6921893Z 
2026-12-18T07:17:36.6922002Z export async function ingestVerifiedSandboxEvent(
2026-12-18T07:17:36.6922182Z   admin: AdminClient,
2026-12-18T07:17:36.6922317Z   event: SandboxPaymentEvent,
2026-12-18T07:17:36.6922461Z   rawBody: string,
2026-12-18T07:17:36.6922620Z ): Promise<WebhookIngestResult> {
2026-12-18T07:17:36.6922797Z   const payloadSha256 = createHash("sha256")
2026-12-18T07:17:36.6922966Z     .update(rawBody, "utf8")
2026-12-18T07:17:36.6923480Z     .digest("hex");
2026-12-18T07:17:36.6923601Z   const row = {
2026-12-18T07:17:36.6923726Z     provider: "sandbox",
2026-12-18T07:17:36.6923882Z     provider_event_id: event.id,
2026-12-18T07:17:36.6924028Z     event_type: event.type,
2026-12-18T07:17:36.6924187Z     payload_sha256: payloadSha256,
2026-12-18T07:17:36.6924339Z     signature_verified: true,
2026-12-18T07:17:36.6924493Z     processing_status: "received",
2026-12-18T07:17:36.6924642Z     order_id: event.orderId,
2026-12-18T07:17:36.6924825Z     payment_attempt_id: event.paymentAttemptId,
2026-12-18T07:17:36.6925073Z     refund_id: event.type === "refund.succeeded" ? event.refundId : null,
2026-12-18T07:17:36.6925303Z     amount_minor: event.amountMinor,
2026-12-18T07:17:36.6925464Z     currency: event.currency,
2026-12-18T07:17:36.6925639Z     provider_reference: event.providerReference,
2026-12-18T07:17:36.6925806Z   };
2026-12-18T07:17:36.6925949Z   const { error: insertError } = await admin
2026-12-18T07:17:36.6926128Z     .from("payment_webhook_events")
2026-12-18T07:17:36.6926282Z     .upsert(row, {
2026-12-18T07:17:36.6926437Z       onConflict: "provider,provider_event_id",
2026-12-18T07:17:36.6926611Z       ignoreDuplicates: true,
2026-12-18T07:17:36.6926943Z     });
2026-12-18T07:17:36.6927215Z   if (insertError) return { kind: "retry" };
2026-12-18T07:17:36.6927323Z 
2026-12-18T07:17:36.6927426Z   const { data: stored, error: readError } = await admin
2026-12-18T07:17:36.6927622Z     .from("payment_webhook_events")
2026-12-18T07:17:36.6927803Z     .select("id,payload_sha256,processing_status")
2026-12-18T07:17:36.6928015Z     .eq("provider", "sandbox")
2026-12-18T07:17:36.6928179Z     .eq("provider_event_id", event.id)
2026-12-18T07:17:36.6928331Z     .maybeSingle();
2026-12-18T07:17:36.6928493Z   if (readError || !stored) return { kind: "retry" };
2026-12-18T07:17:36.6928746Z   if (stored.payload_sha256 !== payloadSha256) return { kind: "conflict" };
2026-12-18T07:17:36.6928954Z   if (
2026-12-18T07:17:36.6929106Z     stored.processing_status === "processed" ||
2026-12-18T07:17:36.6929296Z     stored.processing_status === "ignored"
2026-12-18T07:17:36.6929447Z   )
2026-12-18T07:17:36.6929571Z     return { kind: "processed" };
2026-12-18T07:17:36.6929669Z 
2026-12-18T07:17:36.6929786Z   const { data: processed, error: processError } = await admin.rpc(
2026-12-18T07:17:36.6930007Z     "process_payment_webhook_event",
2026-12-18T07:17:36.6930154Z     {
2026-12-18T07:17:36.6930278Z       target_event_id: stored.id,
2026-12-18T07:17:36.6930414Z     },
2026-12-18T07:17:36.6930517Z   );
2026-12-18T07:17:36.6930685Z   if (processError || processed !== true) return { kind: "retry" };
2026-12-18T07:17:36.6930899Z   return { kind: "processed" };
2026-12-18T07:17:36.6931038Z }
2026-12-18T07:17:36.7109719Z 