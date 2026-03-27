/**
 * CyberBuddy API Client
 * 
 * This module handles all API calls to the backend Edge Functions.
 * The Edge Functions will then communicate with your external Python ML services.
 */

import { supabase } from '@/integrations/supabase/client';
import type { 
  ThreatScanResult, 
  ThreatModule,
  PhishingScanRequest,
  DDoSScanRequest,
  SQLiScanRequest,
  MalwareScanRequest,
} from './config';

// Generic scan function
async function invokeScanFunction(
  functionName: string,
  payload: object
): Promise<ThreatScanResult> {
  const { data, error } = await supabase.functions.invoke(functionName, {
    body: payload,
  });

  if (error) {
    console.error(`Error calling ${functionName}:`, error);
    throw new Error(error.message || `Failed to call ${functionName}`);
  }

  return data as ThreatScanResult;
}

// Phishing scan
export async function scanPhishing(request: PhishingScanRequest): Promise<ThreatScanResult> {
  return invokeScanFunction('scan-phishing', { ...request });
}

// DDoS/Intrusion scan
export async function scanDDoS(request: DDoSScanRequest): Promise<ThreatScanResult> {
  // Convert file to base64 if present
  let payload: object = { trafficData: request.trafficData };
  
  if (request.logFile) {
    const fileContent = await fileToBase64(request.logFile);
    payload = { ...payload, logFileContent: fileContent, logFileName: request.logFile.name };
  }
  
  return invokeScanFunction('scan-ddos', payload);
}

// SQL Injection scan
export async function scanSQLi(request: SQLiScanRequest): Promise<ThreatScanResult> {
  return invokeScanFunction('scan-sqli', { ...request });
}

// Malware scan
export async function scanMalware(request: MalwareScanRequest): Promise<ThreatScanResult> {
  return invokeScanFunction('scan-malware', { ...request });
}

// Unified scan function
export async function scanThreat(
  module: ThreatModule,
  data: PhishingScanRequest | DDoSScanRequest | SQLiScanRequest | MalwareScanRequest
): Promise<ThreatScanResult> {
  switch (module) {
    case 'phishing':
      return scanPhishing(data as PhishingScanRequest);
    case 'ddos':
      return scanDDoS(data as DDoSScanRequest);
    case 'sqli':
      return scanSQLi(data as SQLiScanRequest);
    case 'malware':
      return scanMalware(data as MalwareScanRequest);
    default:
      throw new Error(`Unknown module: ${module}`);
  }
}

// Helper function to convert file to base64
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:text/csv;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
}

// IPFS & Blockchain placeholder functions
export interface IncidentLogRequest {
  scanResult: ThreatScanResult;
  userId: string;
}

export interface IncidentLogResponse {
  success: boolean;
  ipfsCid?: string;
  blockchainTxHash?: string;
  message: string;
}

// Placeholder function for logging incidents to IPFS & Blockchain
export async function logIncidentToBlockchain(
  request: IncidentLogRequest
): Promise<IncidentLogResponse> {
  // TODO: Implement actual IPFS + Blockchain logic
  // This is a placeholder that returns mock data
  
  console.log('Logging incident to IPFS & Blockchain:', request);
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Return mock response
  return {
    success: true,
    ipfsCid: `Qm${generateMockHash(44)}`,
    blockchainTxHash: `0x${generateMockHash(64)}`,
    message: 'Incident logged successfully (placeholder - wire actual logic later)',
  };
}

// Helper to generate mock hash strings
function generateMockHash(length: number): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}
