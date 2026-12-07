import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { RsvpRecord, RsvpSubmitResult } from '../types/rsvp';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('SEU-PROJETO');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export async function submitRsvp(params: {
  fullName: string;
  attending: boolean;
  companions: number;
  childrenCount: number;
  confirmUpdate?: boolean;
}): Promise<RsvpSubmitResult> {
  if (!supabase) {
    throw new Error(
      'Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.'
    );
  }

  const { data, error } = await supabase.rpc('submit_rsvp', {
    p_full_name: params.fullName,
    p_attending: params.attending,
    p_companions: params.attending ? params.companions : 0,
    p_children_count: params.attending ? params.childrenCount : 0,
    p_confirm_update: params.confirmUpdate ?? false,
  });

  if (error) {
    throw new Error(error.message || 'Não foi possível registrar sua resposta.');
  }

  return data as RsvpSubmitResult;
}

export async function fetchAllRsvps(): Promise<RsvpRecord[]> {
  if (!supabase) {
    throw new Error('Supabase não configurado.');
  }

  const { data, error } = await supabase
    .from('rsvps')
    .select('id, full_name, attending, companions, children_count, created_at, updated_at')
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Erro ao carregar confirmações.');
  }

  return (data ?? []) as RsvpRecord[];
}

export async function updateRsvpById(
  id: string,
  updates: { full_name: string; attending: boolean; companions: number; children_count: number }
): Promise<RsvpRecord> {
  if (!supabase) {
    throw new Error('Supabase não configurado.');
  }

  const { data, error } = await supabase
    .from('rsvps')
    .update({
      full_name: updates.full_name.trim(),
      attending: updates.attending,
      companions: updates.attending ? Math.max(0, Math.min(20, updates.companions)) : 0,
      children_count: updates.attending ? Math.max(0, Math.min(20, updates.children_count)) : 0,
    })
    .eq('id', id)
    .select('id, full_name, attending, companions, children_count, created_at, updated_at')
    .single();

  if (error) {
    throw new Error(error.message || 'Erro ao atualizar confirmação.');
  }

  return data as RsvpRecord;
}

export async function deleteRsvpById(id: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase não configurado.');
  }

  const { error } = await supabase.from('rsvps').delete().eq('id', id);

  if (error) {
    throw new Error(error.message || 'Erro ao remover confirmação.');
  }
}

