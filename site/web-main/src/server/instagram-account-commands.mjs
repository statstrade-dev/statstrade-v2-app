// Shared routing policy; ownership and eligibility remain in the native protocol.
export const isInstagramAccountCommand=text=>typeof text==='string'&&/^\s*\/(?:connect|status|disconnect)(?:\s|$)|^\s*\/help\s+account\s*$/i.test(text);
