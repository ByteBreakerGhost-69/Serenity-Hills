"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import type { FaqItem } from "@/content/types";
import { StatusChip } from "@/components/ui/StatusChip";

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <ul className="divide-y hairline border-y hairline">
      {items.map((f) => {
        const isOpen = open === f.id;
        return (
          <li key={f.id}>
            <h2>
              <button
                type="button"
                id={`faq-btn-${f.id}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${f.id}`}
                onClick={() => setOpen(isOpen ? null : f.id)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left"
              >
                <span className="display text-2xl md:text-3xl">{f.question}</span>
                <Plus className={`h-5 w-5 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} aria-hidden />
              </button>
            </h2>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-panel-${f.id}`}
                  role="region"
                  aria-labelledby={`faq-btn-${f.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="max-w-3xl pb-7">
                    <p className="leading-relaxed text-ink/80">{f.answer}</p>
                    <StatusChip status={f.status} className="mt-4" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
