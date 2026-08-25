
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const FAQSection = () => {
  const faqs = [
    {
      question: "When will Gatify be available?",
      answer: "We're currently in development and plan to launch our beta version in Q1 2025 with select partner communities. Full public launch is scheduled for Q2 2025. Join our waitlist to be among the first to know when we're ready!"
    },
    {
      question: "How can I stay updated on progress?",
      answer: "Follow us on Twitter for real-time updates, join our email newsletter for weekly progress reports, and check this page regularly for milestone updates. We believe in building in public, so you'll get behind-the-scenes access to our journey."
    },
    {
      question: "Can I provide feedback during development?",
      answer: "Absolutely! We're building Gatify with our community, not just for them. Early supporters get direct access to our founder for feedback, participate in feature voting, and can join our beta testing program. Your input directly shapes the product."
    },
    {
      question: "What makes this different from existing solutions?",
      answer: "Unlike current fragmented solutions, Gatify is AI-first, designed for 2025, not 2015. We focus on community building + operations, not just security. Our platform unifies everything in one intuitive experience while using AI to automate 70% of routine tasks."
    },
    {
      question: "How can I get involved in the community?",
      answer: "Join our email list, follow us on Twitter, participate in discussions with #GatifyJourney, vote on features, and apply for our beta testing program. We're building a movement, and every voice matters."
    },
    {
      question: "Will this work for my specific community type?",
      answer: "Gatify is designed to adapt to different community types - from high-rise apartments to villa complexes. Our AI learns and customizes based on each community's unique needs. During beta, we're testing with diverse community types across India."
    },
    {
      question: "How do I know this isn't just another startup that will disappear?",
      answer: "Fair question! We're building transparently - you can follow our progress, funding, and milestones in real-time. We're addressing a real pain point for 25M+ Indians with a massive market opportunity. Plus, our founder is personally invested as a community resident who faces these problems daily."
    },
    {
      question: "Can my community become a beta partner?",
      answer: "Yes! We're actively seeking diverse communities across India for our beta program. Beta partners get early access, direct founder support, and help shape the final product. Reach out to our team to apply."
    }
  ];

  return (
    <section id="faq" className="py-20 bg-stone-950 scroll-mt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge className="mb-4 px-4 py-2 bg-stone-800 text-stone-300 border border-stone-700">
            Questions & Answers
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-white">
            Everything You Want to{' '}
            <span className="text-orange-300">
              Know
            </span>
          </h2>
          <p className="text-xl text-stone-400">
            Got questions about our journey? Here are the answers to what people ask most.
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="bg-stone-900 rounded-lg border border-stone-800"
            >
              <AccordionTrigger className="px-6 py-4 text-left hover:no-underline">
                <span className="font-semibold text-stone-200">{faq.question}</span>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                <p className="text-stone-400 leading-relaxed">{faq.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-12 text-center">
          <div className="bg-stone-900 rounded-2xl shadow-lg p-8 border border-stone-800">
            <h3 className="text-2xl font-bold mb-4 text-white">Still have questions?</h3>
            <p className="text-stone-400 mb-6">
              We're always happy to chat! Our founder personally responds to messages from the community.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 justify-center">
              <a
                href="#"
                className="bg-terracotta-600 text-white px-6 py-3 rounded-lg hover:bg-terracotta-700 transition-colors"
              >
                DM on Twitter
              </a>
              <a
                href="mailto:hello@gatify.in"
                className="border border-stone-700 text-stone-300 px-6 py-3 rounded-lg hover:bg-stone-800 transition-colors"
              >
                Send Email
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
