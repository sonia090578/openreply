/** PM2 config for a free Oracle Cloud (or any Linux) worker host. */
module.exports = {
  apps: [
    {
      name: "openreply-worker",
      cwd: __dirname,
      script: "npm",
      args: "run worker",
      autorestart: true,
      max_restarts: 50,
      min_uptime: "10s",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};