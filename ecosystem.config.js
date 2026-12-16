module.exports = {
  apps: [
    {
      name: "takemyspot",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3006",
      instances: 1,
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 3006
      }
    }
  ]
};
