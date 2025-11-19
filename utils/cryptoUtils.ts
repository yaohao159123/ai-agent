
// Convert string to Uint8Array
const encoder = new TextEncoder();

const str2ab = (str: string): Uint8Array => {
  return encoder.encode(str);
};

// Convert ArrayBuffer to Hex string
const buf2hex = (buffer: ArrayBuffer): string => {
  return Array.prototype.map
    .call(new Uint8Array(buffer), (x: number) => ('00' + x.toString(16)).slice(-2))
    .join('');
};

// Sign query string using HMAC SHA-256
export const signRequest = async (queryString: string, apiSecret: string): Promise<string> => {
  const keyData = str2ab(apiSecret);
  const key = await window.crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await window.crypto.subtle.sign(
    'HMAC',
    key,
    str2ab(queryString)
  );
  return buf2hex(signature);
};
