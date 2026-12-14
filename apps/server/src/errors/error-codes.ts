export const ERROR_CODES = {
  // General
  BAD_REQUEST: "bad_request",
  VALIDATION_ERROR: "validation_error",
  INVALID_JSON: "invalid_json",
  PAYLOAD_TOO_LARGE: "payload_too_large",
  UNSUPPORTED_MEDIA_TYPE: "unsupported_media_type",
  NOT_FOUND: "not_found",
  CONFLICT: "conflict",
  INTERNAL_SERVER_ERROR: "internal_server_error",
  SERVICE_UNAVAILABLE: "service_unavailable",
  RATE_LIMIT_EXCEEDED: "rate_limit_exceeded",

  // Authentication
  UNAUTHORIZED: "unauthorized",
  FORBIDDEN: "forbidden",
  INVALID_API_KEY: "invalid_api_key",
  API_KEY_EXPIRED: "api_key_expired",
  API_KEY_REVOKED: "api_key_revoked",

  // Organizations
  ORGANIZATION_NOT_FOUND: "organization_not_found",
  ORGANIZATION_SUSPENDED: "organization_suspended",

  // Domains
  DOMAIN_NOT_FOUND: "domain_not_found",
  DOMAIN_ALREADY_EXISTS: "domain_already_exists",
  DOMAIN_NOT_VERIFIED: "domain_not_verified",
  DOMAIN_LIMIT_EXCEEDED: "domain_limit_exceeded",
  DOMAIN_PROVISIONING_FAILED: "domain_provisioning_failed",

  // Email
  EMAIL_NOT_FOUND: "email_not_found",
  EMAIL_SEND_FAILED: "email_send_failed",
  INVALID_SENDER: "invalid_sender",
  INVALID_RECIPIENT: "invalid_recipient",

  // Billing and usage
  QUOTA_EXCEEDED: "quota_exceeded",
  PAYMENT_REQUIRED: "payment_required",
  SUBSCRIPTION_INACTIVE: "subscription_inactive",

  // External providers
  PROVIDER_ERROR: "provider_error",
  PROVIDER_UNAVAILABLE: "provider_unavailable",
  PROVIDER_RATE_LIMIT_EXCEEDED: "provider_rate_limit_exceeded",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
