export const toast = {
  success(message: string) {
    if (typeof window !== 'undefined') {
      console.log(`✅ ${message}`);
    }
  },
  error(message: string) {
    if (typeof window !== 'undefined') {
      console.error(`❌ ${message}`);
    }
  },
};
