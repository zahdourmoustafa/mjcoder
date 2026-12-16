// Moved to @moustafa/mj-core. This shim re-exports it so existing relative
// imports (`./auth-providers.js`) and the `./core/auth` export keep resolving
// unchanged.
export {
  AUTH_PROVIDERS,
  getAuthProvider,
  describeAuthMethods,
  authPriorityNote,
} from "@moustafa/mj-core";
export type {
  AuthMethod,
  ApiKeyVariant,
  AuthProviderMeta,
  AuthMethodMeta,
} from "@moustafa/mj-core";
