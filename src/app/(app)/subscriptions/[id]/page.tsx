import { notFound } from "next/navigation";
import { getSubscription } from "@/features/subscriptions/queries";
import { SubscriptionForm } from "@/features/subscriptions/subscription-form";
import { requireUser } from "@/lib/auth";

export default async function SubscriptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const subscription = await getSubscription(await requireUser(), id);
  if (!subscription) notFound();
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Editar suscripción</h1>
      <SubscriptionForm subscription={subscription} />
    </main>
  );
}
