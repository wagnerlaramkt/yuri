export interface RsvpRecord {
  id: string;
  full_name: string;
  attending: boolean;
  companions: number;
  children_count: number;
  created_at: string;
  updated_at: string;
}

export interface RsvpSubmitResult {
  status: 'created' | 'updated' | 'exists';
  id: string;
  full_name: string;
  attending: boolean;
  companions: number;
  children_count: number;
}

