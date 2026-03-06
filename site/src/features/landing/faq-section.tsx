import { useState } from 'react'
import { AccordionItem } from '@/components/ui/accordion'
import { FAQ_ITEMS } from './data/faq'

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null)

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <section
      id="faq"
      aria-labelledby="faq-headline"
      className="bg-zinc-900 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-3xl px-6">
        {/* Cabecera */}
        <div className="text-center mb-12">
          <h2
            id="faq-headline"
            className="text-3xl lg:text-4xl font-extrabold text-white"
          >
            Preguntas Frecuentes
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Resolvemos tus dudas antes de empezar
          </p>
        </div>

        {/* Accordion */}
        <div className="divide-y divide-zinc-800">
          {FAQ_ITEMS.map((item) => (
            <AccordionItem
              key={item.id}
              title={item.question}
              isOpen={openId === item.id}
              onToggle={() => toggle(item.id)}
            >
              {item.answer}
            </AccordionItem>
          ))}
        </div>

        {/* CTA */}
        <p className="mt-12 text-center text-zinc-400">
          ¿Tenés otra pregunta?{' '}
          <a
            href="mailto:hola@negroni.app"
            className="text-amber-500 hover:text-amber-400 font-medium transition-colors"
          >
            Escribinos
          </a>
        </p>
      </div>
    </section>
  )
}
