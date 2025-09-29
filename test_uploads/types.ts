// TypeScript type definitions
export interface AgentRequest {
    id: string;
    payload: any;
    timestamp: string;
}

export interface AgentResponse {
    id: string;
    status: 'success' | 'error';
    data?: any;
    error?: string;
    timestamp: string;
}

export type ProcessFunction = (request: AgentRequest) => Promise<AgentResponse>;
