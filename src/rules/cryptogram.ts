export function decode(cipher:string,mapping:Record<string,string>){return [...cipher].map(c=>/[A-Z]/.test(c)?mapping[c]||'_':c).join('');}
export function cipherSolved(cipher:string,plain:string,mapping:Record<string,string>){return decode(cipher,mapping)===plain;}
export function assignLetter(mapping:Record<string,string>,cipher:string,plain:string){const next={...mapping};for(const [key,value] of Object.entries(next))if(value===plain&&key!==cipher)delete next[key];if(plain)next[cipher]=plain;else delete next[cipher];return next;}
