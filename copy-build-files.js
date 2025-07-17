const fs = require('fs');
const path = require('path');

// Function to copy a folder recursively
function copyFolderRecursiveSync(source, target) {
  // Check if folder needs to be created or integrated
  const targetFolder = path.join(target, path.basename(source));
  if (!fs.existsSync(targetFolder)) {
    fs.mkdirSync(targetFolder, { recursive: true });
  }

  // Copy
  if (fs.lstatSync(source).isDirectory()) {
    const files = fs.readdirSync(source);
    files.forEach(function (file) {
      const curSource = path.join(source, file);
      if (fs.lstatSync(curSource).isDirectory()) {
        copyFolderRecursiveSync(curSource, targetFolder);
      } else {
        copyFileSync(curSource, targetFolder);
      }
    });
  }
}

// Function to copy file
function copyFileSync(source, target) {
  let targetFile = target;
  // If target is a directory, a new file with the same name will be created
  if (fs.existsSync(target) && fs.lstatSync(target).isDirectory()) {
    targetFile = path.join(target, path.basename(source));
  }
  fs.writeFileSync(targetFile, fs.readFileSync(source));
  console.log(`Copied: ${source} -> ${targetFile}`);
}

// Create build directory if it doesn't exist
const buildDir = path.join(__dirname, 'build');
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
}

// Source directories and files
const nextBuildDir = path.join(__dirname, '.next');
const publicDir = path.join(__dirname, 'public');
const nextConfigFile = path.join(__dirname, 'next.config.js');
const packageFile = path.join(__dirname, 'package.json');
const packageLockFile = path.join(__dirname, 'package-lock.json');

// DB script files
const dbScripts = [
  path.join(__dirname, 'src', 'scripts', 'add-is-valet-column.js'),
  path.join(__dirname, 'src', 'lib', 'db.js')
];

// Copy Next.js build files
console.log('Copying Next.js build files...');
copyFolderRecursiveSync(nextBuildDir, buildDir);

// Copy public directory
console.log('Copying public directory...');
copyFolderRecursiveSync(publicDir, buildDir);

// Copy next.config.js
console.log('Copying next.config.js...');
copyFileSync(nextConfigFile, buildDir);

// Copy package.json and package-lock.json
console.log('Copying package files...');
copyFileSync(packageFile, buildDir);
if (fs.existsSync(packageLockFile)) {
  copyFileSync(packageLockFile, buildDir);
}

// Create scripts directory
const buildScriptsDir = path.join(buildDir, 'scripts');
if (!fs.existsSync(buildScriptsDir)) {
  fs.mkdirSync(buildScriptsDir, { recursive: true });
}

// Create lib directory
const buildLibDir = path.join(buildDir, 'lib');
if (!fs.existsSync(buildLibDir)) {
  fs.mkdirSync(buildLibDir, { recursive: true });
}

// Copy DB scripts
console.log('Copying database scripts...');
dbScripts.forEach(script => {
  const destDir = path.dirname(script).includes('lib') ? buildLibDir : buildScriptsDir;
  copyFileSync(script, destDir);
});

// Create a start script for the build
const startScript = `
const { execSync } = require('child_process');
const path = require('path');

console.log('Starting the WashDesk application...');
console.log('To run database updates, use: node scripts/add-is-valet-column.js');
console.log('Starting server...');

try {
  execSync('next start', { stdio: 'inherit' });
} catch (error) {
  console.error('Failed to start the server:', error);
}
`;

fs.writeFileSync(path.join(buildDir, 'start.js'), startScript);
console.log('Created start.js');

// Create package.json for the build
const buildPackageJson = {
  name: "washdesk-production",
  version: "1.0.0",
  private: true,
  scripts: {
    "start": "node start.js",
    "update-db-valet": "node scripts/add-is-valet-column.js"
  },
  dependencies: {
    "next": "14.1.0",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "pg": "^8.16.0"
  }
};

fs.writeFileSync(
  path.join(buildDir, 'package.json'), 
  JSON.stringify(buildPackageJson, null, 2)
);
console.log('Created custom package.json for production');

console.log('Build files successfully copied to build directory!');
console.log('To use the production build:');
console.log('1. Navigate to the build directory');
console.log('2. Run "npm install" to install dependencies');
console.log('3. Run "npm run update-db-valet" to update the database');
console.log('4. Run "npm start" to start the application'); 