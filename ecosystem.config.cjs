module.exports = {
  apps: [
    {
      name: "anzaloti-web",
      script: ".next/standalone/server.js",
      cwd: __dirname,
      instances: "max",
      exec_mode: "cluster",
      env_production: {
        NODE_ENV: "production",
        HOSTNAME: "127.0.0.1",
        PORT: 3000,
      },
      max_memory_restart: "1G",
      exp_backoff_restart_delay: 100,
    },
  ],
};
