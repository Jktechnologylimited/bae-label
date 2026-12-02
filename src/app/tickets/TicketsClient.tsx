"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Minus, Plus, ShieldCheck, Ticket as TicketIcon, RefreshCcw, Loader2, FlaskConical } from "lucide-react";
import EventCard from "@/components/cards/EventCard";
import Placeholder from "@/components/ui/Placeholder";
import SectionHeading from "@/components/ui/SectionHeading";
import { formatNaira } from "@/lib/data";
import { MAX_PER_TIER, MAX_TICKETS_PER_ORDER, MAX_TIER_LINES } from "@/lib/ticketing/amounts";
import { BaeEvent } from "@/lib/types";

function canAddTicket(quantity: number, totalTickets: number, totalTiers: number) {
  return quantity < MAX_PER_TIER && totalTickets < MAX_TICKETS_PER_ORDER && (quantity > 0 || totalTiers < MAX_TIER_LINES);
}

export default function TicketsClient({
  events,
  testMode,
  checkoutAvailable,
}: {
  events: BaeEvent[];
  testMode: boolean;
  checkoutAvailable: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const upcoming = events.filter((e) => e.status === "upcoming");
  const preselected = searchParams.get("event");
  const initial = upcoming.find((e) => e.id === preselected) ?? upcoming[0];

  const [selectedId, setSelectedId] = useState(initial?.id ?? upcoming[0]?.id);
  const [quantities, setQuantities] = useState(() => new Map<string, number>());
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const event = upcoming.find((e) => e.id === selectedId) ?? upcoming[0];
  // Checkout uses the first match by name for events with duplicate tier names.
  const tiers = event?.tiers.filter(
    (tier, index, all) => all.findIndex((other) => other.name === tier.name) === index
  ) ?? [];

  function setQty(tierName: string, delta: 1 | -1) {
    setQuantities((current) => {
      const quantity = current.get(tierName) ?? 0;
      const totalTickets = [...current.values()].reduce((total, value) => total + value, 0);
      if (delta > 0 && !canAddTicket(quantity, totalTickets, current.size)) return current;

      const next = new Map(current);
      const nextQuantity = quantity + delta;
      if (nextQuantity > 0) next.set(tierName, nextQuantity);
      else next.delete(tierName);
      return next;
    });
  }

  // Cheap to compute each render (a handful of tiers) — no memoization needed,
  // and `event` is re-derived via .find() every render anyway.
  const summary = (() => {
    let count = 0;
    let subtotal = 0;
    let fees = 0;
    for (const tier of tiers) {
      const qty = quantities.get(tier.name) ?? 0;
      count += qty;
      subtotal += qty * tier.price;
      fees += qty * tier.fee;
    }
    return { count, subtotal, fees };
  })();

  function selectEvent(id: string) {
    if (id === event?.id) return;
    setSelectedId(id);
    setQuantities(new Map());
    setCheckoutError(null);
  }

  async function handleCheckout() {
    if (!checkoutAvailable || !event || summary.count === 0) return;
    if (!buyerName.trim() || !/^\S+@\S+\.\S+$/.test(buyerEmail)) {
      setCheckoutError("Enter your name and a valid email so we know where to send your tickets.");
      return;
    }
    setCheckoutError(null);
    setCheckoutLoading(true);
    try {
      const items = [...quantities].map(([tierName, quantity]) => ({ tierName, quantity }));

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id, buyerName, buyerEmail, items }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Checkout failed.");
      router.push(json.authorizationUrl);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setCheckoutLoading(false);
    }
  }

  return (
    <>
      <section id="choose-show" className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
        <SectionHeading eyebrow="Choose a Show" title="Upcoming Events" light />
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {upcoming.map((e) => (
            <EventCard key={e.id} event={e} light onSelect={() => selectEvent(e.id)} selected={e.id === event?.id} />
          ))}
        </div>
        {upcoming.length === 0 && <p className="mt-4 text-sm text-muted-onlight">There are no upcoming shows listed.</p>}
      </section>

      {event && (
        <section className="mx-auto max-w-[1400px] px-6 pb-16 lg:px-10">
          <button
            onClick={() => document.getElementById("choose-show")?.scrollIntoView()}
            className="mb-6 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted-onlight hover:text-ink"
          >
            <ArrowLeft className="size-3.5" /> Back to Events
          </button>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Placeholder tone={event.labels[0]} aspect="aspect-auto h-full" imageUrl={event.imageUrl} />
              </div>
              <div className="mt-6 flex items-start gap-4">
                <div className="flex w-14 shrink-0 flex-col items-center bg-ink py-2 text-paper">
                  <span className="font-display text-xl font-black leading-none">{event.day}</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.06em]">{event.month}</span>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-black uppercase tracking-tight">{event.name}</h2>
                  <p className="mt-1 text-sm text-muted-onlight">
                    {event.city} · {event.venue}
                  </p>
                  <p className="text-sm text-muted-onlight">
                    {event.fullDate} · {event.time}
                  </p>
                </div>
              </div>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-onlight">{event.description}</p>
            </div>

            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-black/10 bg-white p-6 sm:p-7"
            >
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-onlight">
                Select Your Tickets
              </h3>
              {tiers.length === 0 && (
                <p className="mt-3 text-sm font-medium text-muted-onlight">No tickets are currently listed for this event.</p>
              )}
              {tiers.length > 0 && testMode && (
                <div className="mt-3 flex items-center gap-2 border border-gold/40 bg-gold/10 px-3 py-2 text-xs text-ink">
                  <FlaskConical className="size-3.5 shrink-0 text-gold-ink" />
                  <span>
                    <strong className="font-semibold">Test mode</strong> — no payment provider is connected yet, so
                    checkout will skip straight to your tickets instead of a real payment page.
                  </span>
                </div>
              )}
              {tiers.length > 0 && !checkoutAvailable && (
                <p className="mt-3 text-sm font-medium text-muted-onlight">
                  Online ticket checkout is temporarily unavailable.
                </p>
              )}
              <div className="mt-4 divide-y divide-black/10">
                {tiers.map((tier) => {
                  const quantity = quantities.get(tier.name) ?? 0;
                  return (
                    <div key={tier.name} className="flex items-center justify-between gap-4 py-4">
                      <div>
                        <p className="text-sm font-semibold text-ink">{tier.name}</p>
                        <p className="text-xs text-muted-onlight">{tier.note}</p>
                        <p className="mt-1 text-sm font-bold text-ink">
                          {formatNaira(tier.price)}
                          <span className="ml-1 text-xs font-normal text-muted-onlight">+{formatNaira(tier.fee)} fee</span>
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button
                          onClick={() => setQty(tier.name, -1)}
                          disabled={quantity === 0}
                          aria-label={`Decrease ${tier.name}`}
                          className="flex size-8 items-center justify-center border border-black/15 text-ink hover:border-ink disabled:pointer-events-none disabled:opacity-40"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-4 text-center text-sm font-semibold">{quantity}</span>
                        <button
                          onClick={() => setQty(tier.name, 1)}
                          disabled={!canAddTicket(quantity, summary.count, quantities.size)}
                          aria-label={`Increase ${tier.name}`}
                          className="flex size-8 items-center justify-center border border-black/15 text-ink hover:border-ink disabled:pointer-events-none disabled:opacity-40"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {summary.count > 0 && (
                <>
                  <div className="mt-4 space-y-1.5 border-t border-black/10 pt-4 text-sm">
                    <div className="flex justify-between text-muted-onlight">
                      <span>Subtotal ({summary.count} ticket{summary.count > 1 ? "s" : ""})</span>
                      <span>{formatNaira(summary.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-muted-onlight">
                      <span>Fees</span>
                      <span>{formatNaira(summary.fees)}</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-ink">
                      <span>Total</span>
                      <span>{formatNaira(summary.subtotal + summary.fees)}</span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-black/10 pt-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-onlight">
                      Your Details
                    </p>
                    <input
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      aria-label="Full name"
                      placeholder="Full name"
                      className="w-full border border-black/15 bg-white px-4 py-3 text-sm focus:outline-none focus:border-ink"
                    />
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      aria-label="Email address — tickets are sent here"
                      placeholder="Email address — tickets are sent here"
                      className="w-full border border-black/15 bg-white px-4 py-3 text-sm focus:outline-none focus:border-ink"
                    />
                  </div>
                </>
              )}

              {checkoutError && <p className="mt-3 text-xs font-medium text-bigdrip">{checkoutError}</p>}

              {tiers.length > 0 && (
                <>
                  <button
                    onClick={handleCheckout}
                    disabled={!checkoutAvailable || summary.count === 0 || checkoutLoading}
                    className="mt-6 flex w-full items-center justify-center gap-2 bg-ink px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-paper transition-colors hover:bg-gold hover:text-gold-ink disabled:pointer-events-none disabled:opacity-40"
                  >
                    {checkoutLoading && <Loader2 className="size-3.5 animate-spin" />}
                    Proceed to Checkout
                  </button>
                  {checkoutAvailable && !testMode && (
                    <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-muted-onlight">
                      <ShieldCheck className="size-3.5" /> Secure checkout powered by Paystack
                    </p>
                  )}
                  <div className="mt-6 grid grid-cols-2 gap-3 border-t border-black/10 pt-6 text-center">
                    <div>
                      <TicketIcon className="mx-auto size-4 text-ink" />
                      <p className="mt-1.5 text-[10px] font-semibold uppercase leading-tight text-muted-onlight">
                        Instant
                        <br />
                        Delivery
                      </p>
                    </div>
                    <div>
                      <RefreshCcw className="mx-auto size-4 text-ink" />
                      <p className="mt-1.5 text-[10px] font-semibold uppercase leading-tight text-muted-onlight">
                        Refund
                        <br />
                        Policy
                      </p>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </section>
      )}
    </>
  );
}
