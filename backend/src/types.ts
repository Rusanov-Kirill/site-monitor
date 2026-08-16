export interface Site {
  id: number;
  url: string;
  name: string;
  check_interval: number;
  status: string;
  last_checked_at: string | null;
  response_time: number | null;
  ssl_expiry_date: string | null;
  domain_expiry_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Check {
  id: number;
  site_id: number;
  timestamp: string;
  status: string;
  response_time: number | null;
  status_code: number | null;
  error_message: string | null;
}

export interface Incident {
  id: number;
  site_id: number;
  started_at: string;
  ended_at: string | null;
  description: string | null;
}