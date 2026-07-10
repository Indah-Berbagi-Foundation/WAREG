export interface RPCRequest {
  id: string;
  action: string;
  payload?: unknown;
}

export interface RPCResponse {
  success: boolean;
  data?: unknown;
  error?: string;
}
