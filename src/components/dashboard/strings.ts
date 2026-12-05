import type { Dictionary } from "@/i18n/dictionaries";

/** The slices of the dictionary the dashboards need (keeps client props small). */
export const ownerStrings = (t: Dictionary) => ({
  dash: t.dash,
  owner: t.owner,
  common: t.common,
  days: t.days,
  forms: t.forms,
  apply: t.apply,
  finder: t.finder,
  store: t.store,
  signIn: t.nav.signIn,
  shopStrings: t.shop,
});

export const adminStrings = (t: Dictionary) => ({
  dash: t.dash,
  admin: t.admin,
  common: t.common,
  owner: t.owner,
  camps: t.camps,
  support: t.support,
  finder: t.finder,
  store: t.store,
  adminStore: t.adminStore,
  mart: t.mart,
  adminMart: t.adminMart,
  signIn: t.nav.signIn,
});
