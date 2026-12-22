export const oauthProviderIds = ["google", "make"] as const;
export type OAuthProviderId = (typeof oauthProviderIds)[number];

export const oauthIntents = ["login", "link", "connect"] as const;
export type OAuthIntent = (typeof oauthIntents)[number];

export interface OAuthConnectionSummary {
  provider: OAuthProviderId;
  configured: boolean;
  automationConfigured: boolean;
  /** App chưa được Google thẩm định nên chưa mở nối Drive/Sheets/Search Console cho người này. */
  choThamDinh: boolean;
  linkedForLogin: boolean;
  connectedForAutomation: boolean;
  accountLabel?: string;
  scopes: string[];
  /** Tên các quyền tự động hoá còn thiếu; rỗng nghĩa là đủ. */
  quyenConThieu: string[];
  status?: "active" | "expired" | "revoked" | "error";
  expiresAt?: string;
}
