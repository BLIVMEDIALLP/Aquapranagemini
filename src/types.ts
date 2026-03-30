export interface User {
  id: string;
  phone: string;
  name: string;
  state: string;
  district: string;
  language: 'Telugu' | 'Hindi' | 'English';
  role: 'admin' | 'farmer';
  created_at: string;
}

export interface Pond {
  id: string;
  user_id: string;
  name: string;
  area_acres?: number;
  depth_ft?: number;
  location?: {
    lat: number;
    lng: number;
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CropCycle {
  id: string;
  pond_id: string;
  species: string;
  stocking_density: number;
  stocking_date: string;
  harvest_window_start: string;
  harvest_window_end: string;
  outcome?: 'Successful' | 'Failed';
  harvest_weight_kg?: number;
  actual_harvest_date?: string;
  fcr?: number;
  survival_rate?: number;
  status: 'active' | 'closed';
  notes?: string;
  created_at: string;
  closed_at?: string;
}

export interface PondLog {
  id: string;
  cycle_id: string;
  pond_id: string;
  observed_at: string;
  do_mgl?: number;
  ph?: number;
  temp_c?: number;
  salinity_ppt?: number;
  ammonia_mgl?: number;
  turbidity_cm?: number;
  calcium_mgl?: number;
  magnesium_mgl?: number;
  potassium_mgl?: number;
  param_source: 'manual' | 'iot';
  feed_qty_kg?: number;
  feed_brand?: string;
  mortality_count?: number;
  treatment?: string;
  abw_g?: number;
  biomass_kg?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string | null;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}
