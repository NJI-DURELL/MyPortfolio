/**
 * Run this once to generate your admin password hash.
 * Usage:  node generate-hash.js
 *
 * It will ask for a password and print the bcrypt hash.
 * Copy that hash into your .env file as ADMIN_PASSWORD_HASH.
 */

const bcrypt   = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
  input:  process.stdin,
  output: process.stdout,
});

// Hide typed characters while entering the password
const askPassword = (prompt) =>
  new Promise((resolve) => {
    // Temporarily mute stdout so the password isn't echoed
    process.stdout.write(prompt);
    const stdin = process.openStdin();

    let password = '';
    process.stdin.setRawMode(true);
    process.stdin.setEncoding('utf8');
    process.stdin.resume();

    process.stdin.on('data', function handler(char) {
      char = char.toString();
      if (char === '\r' || char === '\n') {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdin.removeListener('data', handler);
        process.stdout.write('\n');
        resolve(password);
      } else if (char === '') {
        // Ctrl+C
        process.exit();
      } else if (char === '') {
        // Backspace
        if (password.length > 0) {
          password = password.slice(0, -1);
          process.stdout.clearLine(0);
          process.stdout.cursorTo(0);
          process.stdout.write(prompt + '*'.repeat(password.length));
        }
      } else {
        password += char;
        process.stdout.write('*');
      }
    });
  });

(async () => {
  console.log('\n──────────────────────────────────────────');
  console.log('  ND Portfolio — Admin Password Setup');
  console.log('──────────────────────────────────────────\n');

  let password = '';
  let confirm  = '';

  try {
    password = await askPassword('Enter admin password: ');
    confirm  = await askPassword('Confirm password:     ');
  } catch {
    // Fallback: readline (no hidden input — fine for local setup)
    rl.close();
    const rl2 = readline.createInterface({ input: process.stdin, output: process.stdout });
    password = await new Promise(r => rl2.question('Enter admin password: ', r));
    confirm  = await new Promise(r => rl2.question('Confirm password:     ', r));
    rl2.close();
  }

  if (!password) {
    console.error('\n[Error] Password cannot be empty.\n');
    process.exit(1);
  }

  if (password !== confirm) {
    console.error('\n[Error] Passwords do not match. Run the script again.\n');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('\n[Error] Password must be at least 8 characters.\n');
    process.exit(1);
  }

  process.stdout.write('\nGenerating secure hash...');
  const hash = await bcrypt.hash(password, 12); // 12 rounds = strong but still fast
  console.log(' done.\n');

  console.log('──────────────────────────────────────────');
  console.log('Copy this into your .env file:\n');
  console.log(`ADMIN_PASSWORD_HASH=${hash}`);
  console.log('──────────────────────────────────────────\n');
  console.log('Keep this hash private. Never share your .env file.\n');

  rl.close();
  process.exit(0);
})();
