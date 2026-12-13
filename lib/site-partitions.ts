export const width=10000;
export function bounds(part:number){
  if(!Number.isSafeInteger(part)||part<0||part>214748)throw new RangeError();
  return {gt:part*width,lte:Math.min(2147483647,(part+1)*width)};
}
export function shard(id:number){return Math.floor((id-1)/width);}
