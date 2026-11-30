/** The name used in the greeting: the second word when there are two or more, otherwise the only word. */
export function greetingName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts.length >= 2 ? parts[1] : (parts[0] ?? "");
}

/** A wa.me link to the host's WhatsApp with the message already typed in. */
export function whatsAppLink(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
