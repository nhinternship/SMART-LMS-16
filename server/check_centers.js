import mongoose from 'mongoose';
import { Center } from './models.js';

const MONGO = 'mongodb://127.0.0.1:27017/smartlms';

async function run() {
  await mongoose.connect(MONGO);
  const centers = await Center.find();
  console.log('centers count:', centers.length);
  centers.forEach(c => console.log('-', c.name));
  process.exit(0);
}
run().catch(e => { console.error(e); process.exit(1); });
