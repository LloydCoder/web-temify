2026-12-18T07:17:36.3822005Z "use client";
2026-12-18T07:17:36.3822217Z 
2026-12-18T07:17:36.3822416Z import { useState, type FormEvent } from "react";
2026-12-18T07:17:36.3822789Z import { useRouter } from "next/navigation";
2026-12-18T07:17:36.3822975Z 
2026-12-18T07:17:36.3823061Z type Decision =
2026-12-18T07:17:36.3823268Z   | "reimport_required"
2026-12-18T07:17:36.3823488Z   | "manual_review_required"
2026-12-18T07:17:36.3823716Z   | "accepted_with_evidence";
2026-12-18T07:17:36.3823864Z 
2026-12-18T07:17:36.3824041Z export function SettlementExceptionDecisionForm({
2026-12-18T07:17:36.3824351Z   runId,
2026-12-18T07:17:36.3824526Z   rowId,
2026-12-18T07:17:36.3824701Z   existingDecision,
2026-12-18T07:17:36.3824888Z }: {
2026-12-18T07:17:36.3825039Z   runId: string;
2026-12-18T07:17:36.3825160Z   rowId: string;
2026-12-18T07:17:36.3825304Z   existingDecision: Decision | null;
2026-12-18T07:17:36.3825468Z }) {
2026-12-18T07:17:36.3825586Z   const router = useRouter();
2026-12-18T07:17:36.3825827Z   const [decision, setDecision] = useState<Decision>("manual_review_required");
2026-12-18T07:17:36.3826086Z   const [reason, setReason] = useState("");
2026-12-18T07:17:36.3826305Z   const [evidenceSha256, setEvidenceSha256] = useState("");
2026-12-18T07:17:36.3826531Z   const [pending, setPending] = useState(false);
2026-12-18T07:17:36.3826922Z   const [feedback, setFeedback] = useState<{
2026-12-18T07:17:36.3827133Z     kind: "success" | "error";
2026-12-18T07:17:36.3827282Z     message: string;
2026-12-18T07:17:36.3827411Z   } | null>(null);
2026-12-18T07:17:36.3827486Z 
2026-12-18T07:17:36.3827600Z   async function submit(event: FormEvent<HTMLFormElement>) {
2026-12-18T07:17:36.3827799Z     event.preventDefault();
2026-12-18T07:17:36.3827976Z     if (pending || existingDecision) return;
2026-12-18T07:17:36.3828086Z 
2026-12-18T07:17:36.3828146Z     setPending(true);
2026-12-18T07:17:36.3828286Z     setFeedback(null);
2026-12-18T07:17:36.3828412Z     try {
2026-12-18T07:17:36.3828619Z       const response = await fetch(`/api/admin/settlements/${runId}/decision`, {
2026-12-18T07:17:36.3828847Z         method: "POST",
2026-12-18T07:17:36.3829025Z         headers: { "Content-Type": "application/json" },
2026-12-18T07:17:36.3829226Z         credentials: "same-origin",
2026-12-18T07:17:36.3829392Z         body: JSON.stringify({
2026-12-18T07:17:36.3829530Z           rowId,
2026-12-18T07:17:36.3829647Z           decision,
2026-12-18T07:17:36.3829772Z           reason,
2026-12-18T07:17:36.3829897Z           evidenceSha256:
2026-12-18T07:17:36.3830419Z             decision === "accepted_with_evidence" ? evidenceSha256 : null,
2026-12-18T07:17:36.3830619Z         }),
2026-12-18T07:17:36.3830727Z       });
2026-12-18T07:17:36.3830792Z 
2026-12-18T07:17:36.3830847Z       if (!response.ok) {
2026-12-18T07:17:36.3830987Z         setFeedback({
2026-12-18T07:17:36.3831113Z           kind: "error",
2026-12-18T07:17:36.3831249Z           message:
2026-12-18T07:17:36.3831386Z             response.status === 404
2026-12-18T07:17:36.3831608Z               ? "Access denied or this exception is no longer available."
2026-12-18T07:17:36.3831884Z               : "Triage decision failed. Check the reason and evidence digest.",
2026-12-18T07:17:36.3832089Z         });
2026-12-18T07:17:36.3832200Z         return;
2026-12-18T07:17:36.3832338Z       }
2026-12-18T07:17:36.3832397Z 
2026-12-18T07:17:36.3832454Z       setReason("");
2026-12-18T07:17:36.3832593Z       setEvidenceSha256("");
2026-12-18T07:17:36.3832733Z       setFeedback({
2026-12-18T07:17:36.3832862Z         kind: "success",
2026-12-18T07:17:36.3833079Z         message: "Triage decision recorded; the exception remains open.",
2026-12-18T07:17:36.3833276Z       });
2026-12-18T07:17:36.3833391Z       router.refresh();
2026-12-18T07:17:36.3833518Z     } catch {
2026-12-18T07:17:36.3833634Z       setFeedback({
2026-12-18T07:17:36.3833756Z         kind: "error",
2026-12-18T07:17:36.3834090Z         message: "The triage service is unavailable. No success was recorded.",
2026-12-18T07:17:36.3834294Z       });
2026-12-18T07:17:36.3834404Z     } finally {
2026-12-18T07:17:36.3834526Z       setPending(false);
2026-12-18T07:17:36.3834653Z     }
2026-12-18T07:17:36.3834759Z   }
2026-12-18T07:17:36.3834820Z 
2026-12-18T07:17:36.3834881Z   if (existingDecision) {
2026-12-18T07:17:36.3835014Z     return (
2026-12-18T07:17:36.3835151Z       <p className="notice" role="note">
2026-12-18T07:17:36.3835389Z         An immutable triage decision is already recorded for this exception.
2026-12-18T07:17:36.3835689Z         Follow-up requires a new evidence-backed workflow; this record cannot be
2026-12-18T07:17:36.3835916Z         overwritten.
2026-12-18T07:17:36.3836040Z       </p>
2026-12-18T07:17:36.3836152Z     );
2026-12-18T07:17:36.3836260Z   }
2026-12-18T07:17:36.3836320Z 
2026-12-18T07:17:36.3836368Z   return (
2026-12-18T07:17:36.3836530Z     <form className="admin-review-form" onSubmit={submit}>
2026-12-18T07:17:36.3836883Z       <label>
2026-12-18T07:17:36.3837003Z         Triage decision
2026-12-18T07:17:36.3837126Z         <select
2026-12-18T07:17:36.3837251Z           value={decision}
2026-12-18T07:17:36.3837466Z           onChange={(event) => setDecision(event.target.value as Decision)}
2026-12-18T07:17:36.3837682Z           disabled={pending}
2026-12-18T07:17:36.3837822Z         >
2026-12-18T07:17:36.3838019Z           <option value="manual_review_required">Manual review required</option>
2026-12-18T07:17:36.3838309Z           <option value="reimport_required">Reimport corrected report</option>
2026-12-18T07:17:36.3838598Z           <option value="accepted_with_evidence">Record evidence digest</option>
2026-12-18T07:17:36.3838802Z         </select>
2026-12-18T07:17:36.3838920Z       </label>
2026-12-18T07:17:36.3839038Z       <label>
2026-12-18T07:17:36.3839432Z         Reason (12–500 characters)
2026-12-18T07:17:36.3839577Z         <textarea
2026-12-18T07:17:36.3839706Z           value={reason}
2026-12-18T07:17:36.3839888Z           onChange={(event) => setReason(event.target.value)}
2026-12-18T07:17:36.3840077Z           minLength={12}
2026-12-18T07:17:36.3840217Z           maxLength={500}
2026-12-18T07:17:36.3840347Z           required
2026-12-18T07:17:36.3840471Z           disabled={pending}
2026-12-18T07:17:36.3840683Z           placeholder="Describe the evidence and next operational action."
2026-12-18T07:17:36.3840886Z         />
2026-12-18T07:17:36.3840997Z       </label>
2026-12-18T07:17:36.3841147Z       {decision === "accepted_with_evidence" && (
2026-12-18T07:17:36.3841317Z         <label>
2026-12-18T07:17:36.3841610Z           Evidence SHA-256 (64 lowercase hexadecimal characters)
2026-12-18T07:17:36.3841797Z           <input
2026-12-18T07:17:36.3841933Z             value={evidenceSha256}
2026-12-18T07:17:36.3842151Z             onChange={(event) => setEvidenceSha256(event.target.value)}
2026-12-18T07:17:36.3842350Z             minLength={64}
2026-12-18T07:17:36.3842490Z             maxLength={64}
2026-12-18T07:17:36.3842640Z             pattern="[a-f0-9]{64}"
2026-12-18T07:17:36.3842784Z             required
2026-12-18T07:17:36.3842920Z             disabled={pending}
2026-12-18T07:17:36.3843079Z             autoComplete="off"
2026-12-18T07:17:36.3843235Z             spellCheck={false}
2026-12-18T07:17:36.3843369Z           />
2026-12-18T07:17:36.3843481Z         </label>
2026-12-18T07:17:36.3843598Z       )}
2026-12-18T07:17:36.3843739Z       <button type="submit" disabled={pending}>
2026-12-18T07:17:36.3844352Z         {pending ? "Recording decision…" : "Record triage decision"}
2026-12-18T07:17:36.3844574Z       </button>
2026-12-18T07:17:36.3844694Z       {feedback && (
2026-12-18T07:17:36.3844825Z         <p
2026-12-18T07:17:36.3844969Z           className="admin-review-feedback"
2026-12-18T07:17:36.3845153Z           data-kind={feedback.kind}
2026-12-18T07:17:36.3845303Z           role="status"
2026-12-18T07:17:36.3845428Z         >
2026-12-18T07:17:36.3845665Z           {feedback.message}
2026-12-18T07:17:36.3845801Z         </p>
2026-12-18T07:17:36.3845911Z       )}
2026-12-18T07:17:36.3846015Z     </form>
2026-12-18T07:17:36.3846123Z   );
2026-12-18T07:17:36.3846240Z }
2026-12-18T07:17:36.4047915Z 