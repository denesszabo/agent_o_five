import { DATABASE_PATH } from '../config.ts';
import { createDatabase } from './create-database.ts';

const { customers, emails } = createDatabase(DATABASE_PATH);
console.log(`Created ${DATABASE_PATH} with ${customers} customers and ${emails} emails.`);
