export const sanitize = (input) => {
  if (typeof input !== 'string') return input;
  return input.replace(/[\$<>]/g, '').trim();
};
