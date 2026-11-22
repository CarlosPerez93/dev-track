import { SubscriptionForm } from "@/features/subscriptions/subscription-form";

export default function NewSubscriptionPage() {
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Nueva suscripción</h1>
      <SubscriptionForm />
    </main>
  );
}
