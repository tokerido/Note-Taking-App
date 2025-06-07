import fs from 'fs';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('How many notes do you want to generate? ', (answer) => {
  const count = parseInt(answer);
  if (isNaN(count) || count <= 0) {
    console.log('❌ Please enter a valid number greater than 0.');
    rl.close();
    return;
  }

  const notes = [];

  for (let i = 1; i <= count; i++) {
    notes.push({
      id: i,
      title: `Note ${i}`,
      author: {
        name: `Author ${i}`,
        email: `mail_${i}@gmail.com`
      },
      content: `Content for note ${i}`
    });
  }

  const data = { notes };

  fs.writeFile('./data/notes.json', JSON.stringify(data, null, 2), (err) => {
    if (err) {
      console.error('❌ Error writing notes.json:', err);
    } else {
      console.log(`✅ Successfully generated ${count} notes in ./data/notes.json`);
    }
    rl.close();
  });
});
