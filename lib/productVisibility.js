// Unpublished products open via their direct URL but are never listed on the
// site. Older products have no `published` field at all, hence `$ne: false` —
// a missing field counts as visible.
export const VISIBLE = { published: { $ne: false } };

export const visible = (query = {}) => ({ ...query, ...VISIBLE });
