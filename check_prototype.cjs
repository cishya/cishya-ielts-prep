const fs = require('fs');
const content = fs.readFileSync('games/Mafia Room \u2013 3D prototype v2.html', 'utf8');

const regex = /loadAsset\(([^)]+)\)/g;
let match;
while ((match = regex.exec(content)) !== null) {
  console.log('loadAsset called with:', match[1]);
}

const lines = content.split('\n');
console.log('Checking where ASSETS is defined:');
lines.forEach((line, i) => {
  if (line.includes('const ASSETS') || line.includes('let ASSETS') || line.includes('var ASSETS')) {
    console.log(`Line ${i}: ${line.substring(0, 120)}`);
  }
});
