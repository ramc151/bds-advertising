/**
 * ─────────────────────────────────────────────────────────────
 *  CLIENTS — company logos & names for the "Our clients" section.
 *
 *  Normally managed in the admin panel (Clients page). This list is only
 *  the FALLBACK used when Supabase can't be reached. It is empty on purpose,
 *  so no clients are ever shown that haven't been added for real.
 *  The section hides itself when there are no clients.
 *
 *  Example: { name: 'Acme Pvt Ltd', logo: '/clients/acme.png' }
 * ─────────────────────────────────────────────────────────────
 */
export interface Client {
  name: string;
  /** Logo image URL (Cloudinary or /public path). Empty = show initials. */
  logo?: string;
}

export const fallbackClients: Client[] = [];
