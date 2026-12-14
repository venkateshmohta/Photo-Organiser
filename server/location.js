// Coarse offline city matching. Extend using a local JSON array of [name,latitude,longitude].
import fs from 'node:fs';
const defaults=[['Mumbai',19.076,72.8777],['Thane',19.2183,72.9781],['Jaipur',26.9124,75.7873],['Delhi',28.6139,77.209],['Bengaluru',12.9716,77.5946],['Pune',18.5204,73.8567],['Hyderabad',17.385,78.4867],['Kolkata',22.5726,88.3639],['Chennai',13.0827,80.2707],['Ahmedabad',23.0225,72.5714],['Udaipur',24.5854,73.7125],['Jodhpur',26.2389,73.0243],['Goa (Panaji)',15.4909,73.8278]];
const cities=process.env.CITY_FILE?JSON.parse(fs.readFileSync(process.env.CITY_FILE,'utf8')):defaults;
export function cityFor(lat,lon){if(!Number.isFinite(lat)||!Number.isFinite(lon))return '';let best='',min=30;for(const [name,y,x] of cities){const r=Math.PI/180;const a=Math.sin((y-lat)*r/2)**2+Math.cos(lat*r)*Math.cos(y*r)*Math.sin((x-lon)*r/2)**2;const d=6371*2*Math.asin(Math.min(1,Math.sqrt(a)));if(d<min){min=d;best=name}}return best}
