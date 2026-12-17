/**
 * Cardcom payment gateway (Israeli) — LowProfile v11 hosted checkout.
 *
 * When env.cardcom.enabled is false (default), createCheckout returns a mock URL
 * that goes straight to the success page (preserving the current mock UX).
 * The real path runs server-side only (credentials are server-only).
 *
 * Flow: createCheckout() → redirect user to `url` → Cardcom posts to WebHookUrl
 * and redirects to SuccessRedirectUrl → verify authoritatively via getResult().
 *
 * Docs: https://secure.cardcom.solutions/api/v11/DOCS
 */
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';

type Operation = 'ChargeOnly' | 'ChargeAndCreateToken' | 'CreateTokenOnly';

interface CheckoutInput {
  /** Amount in ILS (major units, e.g. 69 or 69.9). */
  amount: number;
  /** Our reference echoed back by Cardcom (we use the order confirmation number). */
  returnValue: string;
  productName: string;
  successUrl: string;
  failedUrl: string;
  webhookUrl: string;
  /** Create a recurring-billing token (used for subscriptions). */
  createToken?: boolean;
  language?: 'he' | 'en';
}

interface CheckoutResult {
  url: string;
  lowProfileId: string;
}

export interface CardcomResult {
  success: boolean;
  responseCode: number;
  description?: string;
  transactionId?: string;
  returnValue?: string;
  token?: string;
  tokenExpiry?: string;
}

export const cardcom = {
  enabled: env.cardcom.enabled && !!env.cardcom.terminalNumber && !!env.cardcom.apiName,

  async createCheckout(input: CheckoutInput): Promise<CheckoutResult> {
    if (!this.enabled) {
      logger.info('Cardcom mock: createCheckout', { amount: input.amount, ref: input.returnValue });
      return {
        url: input.successUrl + (input.successUrl.includes('?') ? '&' : '?') + `mock_lp=${Date.now()}`,
        lowProfileId: `lp_mock_${Date.now()}`,
      };
    }

    const operation: Operation = input.createToken ? 'ChargeAndCreateToken' : 'ChargeOnly';
    const res = await fetch(`${env.cardcom.apiUrl}/LowProfile/Create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        TerminalNumber: Number(env.cardcom.terminalNumber),
        ApiName: env.cardcom.apiName,
        Operation: operation,
        Amount: input.amount,
        ISOCoinId: 1, // ILS
        Language: input.language ?? 'he',
        ReturnValue: input.returnValue,
        SuccessRedirectUrl: input.successUrl,
        FailedRedirectUrl: input.failedUrl,
        WebHookUrl: input.webhookUrl,
        ProductName: input.productName,
      }),
    });
    const json = await res.json();
    if (json.ResponseCode !== 0) {
      throw new Error(`Cardcom Create failed: ${json.ResponseCode} ${json.Description ?? ''}`);
    }
    return { url: json.Url as string, lowProfileId: String(json.LowProfileId) };
  },

  /** Authoritatively fetch the result of a LowProfile transaction by its id. */
  async getResult(lowProfileId: string): Promise<CardcomResult> {
    if (!this.enabled) {
      return { success: true, responseCode: 0, transactionId: `mock_txn_${Date.now()}` };
    }
    const res = await fetch(`${env.cardcom.apiUrl}/LowProfile/GetLpResult`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        TerminalNumber: Number(env.cardcom.terminalNumber),
        ApiName: env.cardcom.apiName,
        LowProfileId: lowProfileId,
      }),
    });
    const json = await res.json();
    return {
      success: json.ResponseCode === 0,
      responseCode: json.ResponseCode,
      description: json.Description,
      transactionId: json.TranzactionId ? String(json.TranzactionId) : undefined,
      returnValue: json.ReturnValue,
      token: json.TokenInfo?.Token,
      tokenExpiry: json.TokenInfo?.TokenExDate,
    };
  },
};
