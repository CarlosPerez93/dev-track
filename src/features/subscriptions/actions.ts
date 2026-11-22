"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { subscriptionSchema } from "./schema";
import { createSubscription, updateSubscription } from "./mutations";

export async function saveSubscription(_state: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const userId = await requireUser();
  const parsed = subscriptionSchema.safeParse({
    provider: formData.get("provider"),
    plan: formData.get("plan"),
    monthlyCost: formData.get("monthlyCost"),
    currency: formData.get("currency"),
    startedAt: formData.get("startedAt"),
    renewalDate: formData.get("renewalDate"),
    endedAt: formData.get("endedAt"),
  });
  if (!parsed.success) return { error: "Comprueba los datos, el importe y las fechas de la suscripción." };
  const id = formData.get("id");
  if (typeof id === "string" && id) {
    if (!(await updateSubscription(userId, id, parsed.data))) return { error: "Suscripción no encontrada." };
  } else {
    await createSubscription(userId, parsed.data);
  }
  revalidatePath("/subscriptions");
  revalidatePath("/agents");
  redirect("/subscriptions");
}
