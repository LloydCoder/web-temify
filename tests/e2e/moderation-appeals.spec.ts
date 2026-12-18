2026-12-18T07:17:36.9927873Z import { expect, test } from "@playwright/test";
2026-12-18T07:17:36.9928390Z 
2026-12-18T07:17:36.9933832Z test("creator appeal center reveals no case data before sign-in", async ({
2026-12-18T07:17:36.9934241Z   page,
2026-12-18T07:17:36.9934410Z }) => {
2026-12-18T07:17:36.9934661Z   await page.goto("/creator/moderation-appeals");
2026-12-18T07:17:36.9934923Z   await expect(
2026-12-18T07:17:36.9935133Z     page.getByRole("heading", { name: "Creator takedown appeals" }),
2026-12-18T07:17:36.9935343Z   ).toBeVisible();
2026-12-18T07:17:36.9935471Z   await expect(
2026-12-18T07:17:36.9935624Z     page.getByText(
2026-12-18T07:17:36.9936006Z       "Sign in with the account that owns the affected listing to review or submit an appeal.",
2026-12-18T07:17:36.9936385Z     ),
2026-12-18T07:17:36.9936554Z   ).toBeVisible();
2026-12-18T07:17:36.9937005Z   await expect(page.getByText("Case:", { exact: true })).toHaveCount(0);
2026-12-18T07:17:36.9937334Z   await expect(
2026-12-18T07:17:36.9937602Z     page.getByRole("button", { name: /submit appeal/i }),
2026-12-18T07:17:36.9938324Z   ).toHaveCount(0);
2026-12-18T07:17:36.9938511Z });
2026-12-18T07:17:36.9938610Z 
2026-12-18T07:17:36.9938929Z test("creator appeal intake requires authentication after same-origin validation", async ({
2026-12-18T07:17:36.9939363Z   page,
2026-12-18T07:17:36.9939556Z }) => {
2026-12-18T07:17:36.9939909Z   await page.goto("http://localhost:3000/creator/moderation-appeals");
2026-12-18T07:17:36.9940388Z   const requestUrl = new URL("/api/moderation/appeals", page.url());
2026-12-18T07:17:36.9940851Z   const response = await page.request.post(requestUrl.toString(), {
2026-12-18T07:17:36.9941198Z     headers: {
2026-12-18T07:17:36.9941471Z       Origin: new URL(page.url()).origin,
2026-12-18T07:17:36.9941779Z       "Content-Type": "application/json",
2026-12-18T07:17:36.9942015Z     },
2026-12-18T07:17:36.9942203Z     data: {
2026-12-18T07:17:36.9942484Z       enforcementId: "b5000000-0000-4000-8000-000000000005",
2026-12-18T07:17:36.9942783Z       statement:
2026-12-18T07:17:36.9943148Z         "I am requesting a review of the takedown and can provide ownership evidence.",
2026-12-18T07:17:36.9943560Z       evidenceReference: null,
2026-12-18T07:17:36.9943882Z       idempotencyKey: "phase5e2-e2e-auth-check-0001",
2026-12-18T07:17:36.9944611Z     },
2026-12-18T07:17:36.9944813Z   });
2026-12-18T07:17:36.9945261Z   expect(response.status()).toBe(401);
2026-12-18T07:17:36.9945585Z   await expect(response.json()).resolves.toEqual({
2026-12-18T07:17:36.9945890Z     error: "authentication_required",
2026-12-18T07:17:36.9946147Z   });
2026-12-18T07:17:36.9946325Z });
2026-12-18T07:17:36.9946530Z 
2026-12-18T07:17:36.9946987Z test("moderation and appeal administration pages deny unauthenticated visitors", async ({
2026-12-18T07:17:36.9947396Z   page,
2026-12-18T07:17:36.9947589Z }) => {
2026-12-18T07:17:36.9947911Z   for (const route of ["/admin/moderation", "/admin/moderation-appeals"]) {
2026-12-18T07:17:36.9948290Z     await page.goto(route);
2026-12-18T07:17:36.9948974Z     await expect(page.getByText("404 — Not found")).toBeVisible();
2026-12-18T07:17:36.9949310Z     await expect(
2026-12-18T07:17:36.9949596Z       page.getByRole("heading", { name: "Wrong turn." }),
2026-12-18T07:17:36.9949885Z     ).toBeVisible();
2026-12-18T07:17:36.9950108Z     await expect(
2026-12-18T07:17:36.9950352Z       page.getByRole("heading", {
2026-12-18T07:17:36.9950734Z         name: /listing moderation|creator takedown appeals/i,
2026-12-18T07:17:36.9951037Z       }),
2026-12-18T07:17:36.9951238Z     ).toHaveCount(0);
2026-12-18T07:17:36.9951447Z   }
2026-12-18T07:17:36.9951611Z });
2026-12-18T07:17:36.9951718Z 
2026-12-18T07:17:36.9952129Z test("moderation takedown, appeal transition, and policy mutations deny unauthenticated visitors", async ({
2026-12-18T07:17:36.9952633Z   page,
2026-12-18T07:17:36.9952825Z }) => {
2026-12-18T07:17:36.9952997Z   const requests = [
2026-12-18T07:17:36.9953185Z     {
2026-12-18T07:17:36.9953568Z       url: "/api/admin/moderation-cases/b5000000-0000-4000-8000-000000000005/takedown",
2026-12-18T07:17:36.9953931Z       data: {
2026-12-18T07:17:36.9954208Z         reasonCode: "rights_review_required",
2026-12-18T07:17:36.9954511Z         note: "Unauthenticated E2E request.",
2026-12-18T07:17:36.9954808Z       },
2026-12-18T07:17:36.9954970Z     },
2026-12-18T07:17:36.9955157Z     {
2026-12-18T07:17:36.9955552Z       url: "/api/admin/moderation-appeals/b6000000-0000-4000-8000-000000000006/transition",
2026-12-18T07:17:36.9955966Z       data: {
2026-12-18T07:17:36.9956154Z         action: "uphold",
2026-12-18T07:17:36.9956427Z         note: "Unauthenticated E2E request.",
2026-12-18T07:17:36.9956940Z       },
2026-12-18T07:17:36.9957113Z     },
2026-12-18T07:17:36.9957296Z     {
2026-12-18T07:17:36.9957549Z       url: "/api/admin/moderation-appeal-policy",
2026-12-18T07:17:36.9957837Z       data: {
2026-12-18T07:17:36.9958054Z         responseTargetHours: 336,
2026-12-18T07:17:36.9958375Z         policyVersion: "unauthorized-e2e-attempt",
2026-12-18T07:17:36.9958921Z         approvalNote: "Unauthenticated E2E request.",
2026-12-18T07:17:36.9959259Z         legalReviewReference: "test-only",
2026-12-18T07:17:36.9959523Z       },
2026-12-18T07:17:36.9959677Z     },
2026-12-18T07:17:36.9959851Z   ];
2026-12-18T07:17:36.9959953Z 
2026-12-18T07:17:36.9960061Z   for (const request of requests) {
2026-12-18T07:17:36.9960395Z     const response = await page.request.post(request.url, {
2026-12-18T07:17:36.9960719Z       data: request.data,
2026-12-18T07:17:36.9960918Z     });
2026-12-18T07:17:36.9961144Z     expect(response.status()).toBe(404);
2026-12-18T07:17:36.9961567Z     await expect(response.json()).resolves.toEqual({ error: "not_found" });
2026-12-18T07:17:36.9961927Z   }
2026-12-18T07:17:36.9962081Z });
2026-12-18T07:17:37.0090602Z 