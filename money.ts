// Semua nilai uang = integer satuan terkecil (minor units). Tidak ada float yang disimpan.
export const CURRENCIES = {
  IDR:{name:'Rupiah Indonesia',d:0},SAR:{name:'Riyal Saudi',d:2},USD:{name:'Dolar Amerika',d:2},MYR:{name:'Ringgit Malaysia',d:2},
  EUR:{name:'Euro',d:2},JPY:{name:'Yen Jepang',d:0},GBP:{name:'Poundsterling',d:2},AED:{name:'Dirham UEA',d:2},
  SGD:{name:'Dolar Singapura',d:2},CNY:{name:'Yuan Tiongkok',d:2},AUD:{name:'Dolar Australia',d:2},CAD:{name:'Dolar Kanada',d:2},
  CHF:{name:'Franc Swiss',d:2},INR:{name:'Rupee India',d:2},
} as const
export type CurrencyCode = keyof typeof CURRENCIES
export type Minor = number
const dec=(c:CurrencyCode)=>CURRENCIES[c].d

/** Parse string input ("1.234,56" / "1234.56") ke minor units tanpa float. Null jika tidak valid. */
export function parseMinor(input:string,c:CurrencyCode):Minor|null{
  const d=dec(c);let s=input.trim().replace(/\s/g,'');if(!s)return null
  let sign=1;if(s.startsWith('-')||s.startsWith('+')){if(s[0]==='-')sign=-1;s=s.slice(1)}
  if(!s||!/^[0-9.,]+$/.test(s))return null
  const commas=(s.match(/,/g)||[]).length,dots=(s.match(/\./g)||[]).length
  let integer=s,fraction=''
  if(commas&&dots){
    const decimal=s.lastIndexOf(',')>s.lastIndexOf('.')?',':'.'
    const group=decimal===','?'.':','
    if((decimal===','?commas:dots)!==1)return null
    const parts=s.split(decimal);if(parts.length!==2||!parts[1]||parts[1].length>d||!/^\d+$/.test(parts[1]))return null
    if(!new RegExp(`^\\d{1,3}(?:\\${group}\\d{3})*$`).test(parts[0]))return null
    integer=parts[0].replace(/[.,]/g,'');fraction=parts[1]
  }else if(commas||dots){
    const sep=commas?',':'.',count=commas||dots,parts=s.split(sep)
    if(count===1&&d>0&&parts[1]!.length>=1&&parts[1]!.length<=d){integer=parts[0]!;fraction=parts[1]!}
    else if(parts.every(x=>/^\d+$/.test(x))&&parts[0]!.length>=1&&parts[0]!.length<=3&&parts.slice(1).every(x=>x.length===3)){integer=parts.join('')}
    else return null
  }
  if(!/^\d+$/.test(integer)||!/^\d*$/.test(fraction))return null
  const value=Number(integer)*10**d+Number((fraction+'0'.repeat(d)).slice(0,d))
  return Number.isSafeInteger(value)?sign*value:null
}
export function formatMoney(m:Minor,c:CurrencyCode,opt:{hidden?:boolean;sign?:boolean}={}):string{
  if(opt.hidden) return `${c} ••••••`
  const d=dec(c),abs=Math.abs(m),major=Math.trunc(abs/10**d),minor=abs%10**d
  const s=new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(major)+(d?','+String(minor).padStart(d,'0'):'')
  return `${m<0?'−':opt.sign&&m>0?'+':''}${c} ${s}`
}
export const add=(...v:Minor[]):Minor=>v.reduce((a,b)=>a+b,0)
/** Persentase aman: 0 saat penyebut 0/non-finite; di-clamp opsional. */
export function pct(part:number,whole:number,clamp?:[number,number]):number{
  if(!whole||!Number.isFinite(part/whole)) return 0
  const p=Math.round((part/whole)*10000)/100; return clamp?Math.min(clamp[1],Math.max(clamp[0],p)):p
}
/** Bagi rata tanpa kehilangan sen: sisa dibagikan 1 unit ke bagian pertama. */
export function splitMinor(total:Minor,n:number):Minor[]{
  if(!Number.isSafeInteger(total))throw new RangeError('Jumlah harus berupa integer aman')
  if(!Number.isInteger(n)||n<1||n>10000) return []
  const base=Math.trunc(total/n),rem=total-base*n
  return Array.from({length:n},(_,i)=>base+(i<Math.abs(rem)?Math.sign(rem):0))
}
/** rate = unit 'to' per 1 unit 'from' (mayor). Pembulatan half-away-from-zero. */
export function convertMinor(m:Minor,from:CurrencyCode,to:CurrencyCode,rate:number):Minor{
  if(!Number.isSafeInteger(m))throw new RangeError('Jumlah harus berupa integer aman')
  if(!Number.isFinite(rate)||rate<=0) throw new RangeError('Kurs tidak valid')
  const x=m*rate*10**(dec(to)-dec(from));if(!Number.isFinite(x)||Math.abs(x)>Number.MAX_SAFE_INTEGER)throw new RangeError('Hasil konversi di luar batas aman');return Math.sign(x)*Math.round(Math.abs(x))
}
/** Cicilan anuitas (bulanan) dalam minor units; bunga 0% ditangani. */
export function installment(principal:Minor,annualPct:number,months:number):Minor{
  if(!Number.isSafeInteger(principal)||principal<0||!Number.isFinite(annualPct)||annualPct<0||!Number.isInteger(months)||months<0)throw new RangeError('Parameter cicilan tidak valid')
  if(months===0)return 0; const r=annualPct/1200
  return r===0?Math.round(principal/months):Math.round(principal*r/(1-Math.pow(1+r,-months)))
}
