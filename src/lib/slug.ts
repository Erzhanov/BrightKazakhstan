export function slugify(s: string): string {
  const map: Record<string, string> = {
    а:"a",ә:"a",б:"b",в:"v",г:"g",ғ:"g",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",й:"y",к:"k",қ:"q",
    л:"l",м:"m",н:"n",ң:"n",о:"o",ө:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ұ:"u",ү:"u",ф:"f",х:"h",һ:"h",
    ц:"ts",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",і:"i",ь:"",э:"e",ю:"yu",я:"ya"
  };
  return s.toLowerCase().split("").map(c => map[c] ?? c).join("")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "topic";
}