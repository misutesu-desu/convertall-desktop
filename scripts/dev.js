const { spawn } = require('child_process');
const vite = require('vite');
const path = require('path');
const fs = require('fs');

async function startDev() {
  // 1. Start the Vite dev server for the renderer
  const rendererServer = await vite.createServer({
    configFile: path.resolve(__dirname, '../vite.config.mts'),
    server: { port: 5173 }
  });
  await rendererServer.listen();
  console.log('Vite dev server running on http://localhost:5173');

  // 2. Build the main process & preload script using Vite
  // We run it as a watch build so it compiles on change
  let electronProcess = null;

  const buildMainAndWatch = async () => {
    const watcher = await vite.build({
      configFile: path.resolve(__dirname, '../vite.main.config.mts'),
      build: {
        watch: {}
      }
    });

    // When changes occur, restart electron
    watcher.on('event', (event) => {
      if (event.code === 'BUNDLE_END') {
        console.log('Main/Preload processes rebuilt.');
        if (electronProcess) {
          console.log('Restarting Electron...');
          electronProcess.kill();
        }
        startElectron();
      }
    });
  };

  // 3. Start Electron process
  function startElectron() {
    electronProcess = spawn(
      require('electron'),
      [path.resolve(__dirname, '../dist/main/main.js')],
      {
        stdio: 'inherit',
        env: {
          ...process.env,
          VITE_DEV_SERVER_URL: 'http://localhost:5173',
          NODE_ENV: 'development'
        }
      }
    );

    electronProcess.on('close', () => {
      // If electron closes, shut down the watch build and dev server
      rendererServer.close();
      process.exit();
    });
  }

  // Run the watch build, which will call startElectron on first compile
  await buildMainAndWatch();
}

startDev().catch((err) => {
  console.error('Error starting development environment:', err);
  process.exit(1);
});
