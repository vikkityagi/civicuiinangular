export interface Action {
  type: string;
  url: string;
}

export interface AiResponse {
  category: string;
  intent: string;
  message: string;
  recommended_department?: string | null;
  entities?: any;
  action?: Action;
}