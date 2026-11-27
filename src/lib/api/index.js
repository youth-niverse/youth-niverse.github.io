import { isLive } from '../config';
import { api as live } from './supabase';
import { api as demo } from './local';

export const api = isLive ? live : demo;
export { ApiError } from './shared';
