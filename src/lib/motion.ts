/** Shared entrance animations: the page rises in, its sections follow one after another. */
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };

export const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
};
