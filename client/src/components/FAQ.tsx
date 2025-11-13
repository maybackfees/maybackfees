import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Does Mayback hold my funds?",
    answer:
      "No. Mayback only redistributes creator fees; trading funds stay in users' wallets or on the DEX/launchpad. Your assets remain under your control at all times.",
  },
  {
    question: "How are the 10-minute rounds calculated?",
    answer:
      "Each round looks at all trades in that window and ranks wallets by volume. The system automatically tracks buys and sells across all supported tokens during the 10-minute period.",
  },
  {
    question: "What happens if there's low volume in a round?",
    answer:
      "Smaller fee pool, but easier to win; keep it degen. With fewer traders competing, you have a better chance to claim a larger percentage of the available fees.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="py-20 md:py-32 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight" data-testid="heading-faq">
              FAQ
            </h2>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-background border rounded-lg px-6 data-[state=open]:border-primary/50"
                data-testid={`accordion-item-${index + 1}`}
              >
                <AccordionTrigger className="text-left font-bold text-foreground hover:text-primary transition-colors py-6 hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
