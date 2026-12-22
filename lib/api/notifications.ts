import { AxiosError } from "axios";
import api from "../axios-client";

export interface BroadcastInput {
  title: string;
  message: string;
  type?: string;
  route?: string;
  url?: string;
  all?: boolean;
  userIds?: string[];
}

export interface BroadcastSummary {
  recipients: number;
  pushesQueued: number;
  expoQueued: number;
  fcmQueued: number;
  pushBatchesFailed: number;
  emailsAttempted: number;
  emailsFailed: number;
}

const fail = (error: unknown, fallback: string): never => {
  const axiosError = error as AxiosError;
  if (axiosError.response) {
    const data = axiosError.response.data as any;
    throw new Error(data?.message || data?.error?.message || fallback);
  }
  throw new Error(`${fallback}. Please check your connection and try again.`);
};

/** Sends an in-app + push announcement to everyone or selected users. */
export const sendBroadcast = async (input: BroadcastInput): Promise<BroadcastSummary> => {
  try {
    const response = await api.post("/notification/broadcast", input);
    return response.data.data as BroadcastSummary;
  } catch (error: any) {
    fail(error, "Failed to send announcement");
    throw error;
  }
};
