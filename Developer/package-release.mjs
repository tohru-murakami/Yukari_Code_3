// Stage the standalone app, documentation, images, sample data and license without developer dependencies.
import {cpSync,mkdirSync,readFileSync,writeFileSync} from "node:fs";
const top=new URL("../",import.meta.url), out=new URL("release-output/",import.meta.url);
mkdirSync(out,{recursive:true});
for(const name of ["Yukari.html","Manuals","Sample Data","Images","CHANGELOG.md","CITATION.cff"]) cpSync(new URL(name,top),new URL(name,out),{recursive:true});
cpSync(new URL("LICENSE",import.meta.url),new URL("LICENSE",out));
const readme=readFileSync(new URL("README.md",top),"utf8").split("\n").filter(line=>!line.includes("(Developer/)")).join("\n");
writeFileSync(new URL("README.md",out),readme);
