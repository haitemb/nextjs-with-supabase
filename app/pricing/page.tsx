import { PricingClient } from "@/components/pricing-client";
import { Navbar } from "@/components/navbar";

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-background pt-32">
      <Navbar />
      <PricingClient />
    </main>
  );
}
