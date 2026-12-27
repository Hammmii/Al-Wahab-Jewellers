import { digitsOnly, phoneE164 } from '@/lib/format'

/** Opens a WhatsApp chat with a customer. Hidden when the number cannot be read as international. */
export function WhatsAppLink({ phone, text }: { phone: string; text?: string }) {
  const number = phoneE164(phone)
  if (!number.startsWith('+')) return null
  const query = text ? `?text=${encodeURIComponent(text)}` : ''
  return (
    <a className="block w-fit py-2 text-primary hover:underline" href={`https://wa.me/${digitsOnly(number)}${query}`} target="_blank" rel="noopener noreferrer">
      WhatsApp
    </a>
  )
}
