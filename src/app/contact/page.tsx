import { SEO_PAGES } from "@/lib/seoPages";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Headphones, Mail, Send } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Accordion from "@/components/ui/Accordion";
import Placeholder from "@/components/ui/Placeholder";
import ContactForm from "./ContactForm";
import { CONTACT_EMAIL, PRESS_EMAIL, SUBMISSIONS_EMAIL, published } from "@/lib/contact";

export const metadata: Metadata = pageMetadata({
  ...SEO_PAGES.contact,
  path: "/contact",
});

const REACH = [
  { icon: Mail, title: "Email", email: CONTACT_EMAIL, note: "Drop us an email anytime." },
  { icon: Send, title: "Press & Media Inquiries", email: PRESS_EMAIL, note: "For interviews, press kits and media requests." },
].filter((item) => published(item.email));

const FAQS = [
  {
    question: "How do I submit music or a demo?",
    answer: `Send a link to your music along with a short bio via the contact form, using the subject line "Submission".${
      published(SUBMISSIONS_EMAIL) ? ` You can also email ${SUBMISSIONS_EMAIL}.` : ""
    }`,
  },
  { question: "How can I book an artist?", answer: "Reach out via the contact form with the event details, dates and budget, and our booking team will follow up." },
  { question: "How do I become a partner or sponsor?", answer: "We're always open to partnerships that align with the culture. Tell us about your brand using the form below." },
  {
    question: "Do you offer internships?",
    answer: `Yes — internship openings are posted periodically across our labels. Send your resume via the contact form to be considered.${
      published(CONTACT_EMAIL) ? ` You can also email ${CONTACT_EMAIL}.` : ""
    }`,
  },
  {
    question: "What are your licensing terms?",
    answer: `For sync, licensing or usage requests, use the contact form with details on the intended use.${
      published(PRESS_EMAIL) ? ` You can also email ${PRESS_EMAIL}.` : ""
    }`,
  },
  { question: "How long does it take to get a response?", answer: "We reply fast — expect to hear back within 24 hours on business days." },
];

export default function ContactPage() {
  return (
    <div className="bg-paper text-ink">
      <section className="border-b border-black/10">
        <div className="mx-auto max-w-[1400px] px-6 pb-10 pt-8 lg:px-10 lg:pt-10">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} />
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12">
            <div>
              <h1 className="font-display text-4xl font-black uppercase leading-[0.95] tracking-tightest text-ink sm:text-5xl">
                Contact Us
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-onlight">
                We&apos;d love to hear from you. Whether it&apos;s a question, collaboration, partnership or just a hello
                — we&apos;re here for you.
              </p>
              <div className="mt-7 flex flex-wrap gap-8">
                <div className="flex items-center gap-2.5">
                  <Headphones className="size-5" />
                  <p className="text-xs font-semibold leading-tight">
                    24/7 Support
                    <br />
                    <span className="font-normal text-muted-onlight">We&apos;re here to help anytime.</span>
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Send className="size-5" />
                  <p className="text-xs font-semibold leading-tight">
                    We Reply Fast
                    <br />
                    <span className="font-normal text-muted-onlight">Expect a response within 24 hours.</span>
                  </p>
                </div>
              </div>
            </div>
            <div className="relative aspect-[16/10] w-full overflow-hidden lg:aspect-[4/3]">
              <Placeholder tone="ag20" aspect="aspect-auto h-full" pattern="grid" />
            </div>
          </div>
        </div>
      </section>

      <section id="submissions" className="mx-auto max-w-[1400px] px-6 py-14 lg:px-10">
        <div className={REACH.length ? "grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]" : "mx-auto max-w-3xl"}>
          <ContactForm />

          {REACH.length > 0 && (
            <div>
              <h2 className="font-display text-lg font-black uppercase tracking-tight text-ink">Other Ways to Reach Us</h2>
              <div className="mt-5 space-y-3">
                {REACH.map((r) => (
                  <div key={r.title} className="flex gap-4 border border-black/10 bg-white p-5">
                    <span className="flex size-10 shrink-0 items-center justify-center border border-black/10 bg-paper-soft">
                      <r.icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">{r.title}</p>
                      <a href={`mailto:${r.email}`} className="text-sm text-muted-onlight underline underline-offset-4 hover:text-ink">
                        {r.email}
                      </a>
                      <p className="mt-1 text-xs text-muted-onlight">{r.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-20 lg:px-10">
        <h2 className="font-display text-2xl font-black uppercase tracking-tight text-ink">Frequently Asked Questions</h2>
        <Accordion items={FAQS} className="mt-6" />
      </section>
    </div>
  );
}
