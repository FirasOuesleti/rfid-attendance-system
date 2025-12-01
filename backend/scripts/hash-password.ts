// backend/scripts/hash-password.ts
import bcrypt from 'bcryptjs';

async function main() {
  const password = process.argv[2];
  if (!password) {
    console.error('Usage: npx ts-node scripts/hash-password.ts <password>');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 10);
  console.log('Plain password:', password);
  console.log('BCrypt hash   :', hash);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
