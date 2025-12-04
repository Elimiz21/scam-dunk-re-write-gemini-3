import { CheckRequest, RiskResponse } from '../types';
import { supabase } from '../lib/supabase';

export async function checkStock(request: CheckRequest): Promise<RiskResponse | { error: string, usage: any }> {
  try {
    // 1. Get current session token to pass to backend
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      throw new Error("Authentication required.");
    }

    // 2. Call the Serverless Function
    const response = await fetch('/api/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}` // Securely pass user ID
      },
      body: JSON.stringify(request)
    });

    const data = await response.json();

    if (!response.ok) {
      // Handle known backend errors (like limits)
      if (data.error === 'LIMIT_REACHED') {
        return {
          error: 'LIMIT_REACHED',
          usage: data.usage
        };
      }
      throw new Error(data.error || 'Analysis failed');
    }

    return data as RiskResponse;

  } catch (error: any) {
    console.error("[API Service] Check Failed:", error);
    throw new Error(error.message || "An unexpected error occurred.");
  }
}