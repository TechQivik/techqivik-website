/* Starts the TechQIVIK website: one Node.js app that serves the React site, the admin panel and the API. */
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { config } from './config.js';
import { initSecret } from './auth.js';
import { createApp } from './app.js';
import { User } from './models.js';

mongoose.set('strictQuery', true);

async function main() {
  if (!config.mongoUri) {
    console.error('MONGODB_URI is not set. Add it in the environment variables (see DEPLOY-GUIDE.md).');
    process.exit(1);
  }
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 15000 });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await initSecret();

  // First start: create the owner account from ADMIN_EMAIL and ADMIN_PASSWORD.
  if ((await User.estimatedDocumentCount()) === 0) {
    const { email, password, name } = config.firstAdmin;
    if (email && password.length >= 10) {
      await User.create({ name, email, role: 'owner', hash: await bcrypt.hash(password, 12) });
      console.log(`Created the owner account ${email}. You can now remove ADMIN_PASSWORD from the environment variables.`);
    } else {
      console.warn('No admin account yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) and restart.');
    }
  }

  createApp().listen(config.port, () => console.log(`TechQIVIK website running on port ${config.port}`));
}

main().catch((e) => { console.error('Could not start:', e.message); process.exit(1); });
