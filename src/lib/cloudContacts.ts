import { DEFAULT_EMERGENCY_CONTACTS } from '../data/sampleData';
import type { EmergencyContact } from '../types/safety';
import { requireSupabase } from './supabase';
import { accountRecordId } from './recordId';

export async function loadCloudContacts(userId: string): Promise<EmergencyContact[]> {
  const { data, error } = await requireSupabase().from('emergency_contacts')
    .select('id,phone').eq('user_id', userId).abortSignal(AbortSignal.timeout(15_000));
  if (error) throw error;
  return Promise.all(DEFAULT_EMERGENCY_CONTACTS.map(async contact => {
    if (contact.category !== 'university') return contact;
    const id = await accountRecordId(userId, 'contact', contact.id);
    const row = data?.find(item => item.id === id);
    return row ? { ...contact, phone: row.phone, isPlaceholder: false } : contact;
  }));
}

export async function saveCloudContacts(userId: string, contacts: EmergencyContact[]) {
  const db = requireSupabase();
  for (const contact of contacts.filter(item => item.category === 'university')) {
    if (contact.phone.length > 40) throw new Error('Phone numbers must be 40 characters or fewer.');
    const id = await accountRecordId(userId, 'contact', contact.id);
    const result = contact.phone.trim()
      ? await db.from('emergency_contacts').upsert({ id, user_id: userId, label: contact.label, phone: contact.phone.trim(), description: contact.description })
      : await db.from('emergency_contacts').delete().eq('id', id).eq('user_id', userId);
    if (result.error) throw result.error;
  }
}
