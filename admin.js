{
  "version": 2,
  "functions": {
    "api/*.js": {
      "runtime": "nodejs20.x"
    }
  },
  "routes": [
    { "src": "/", "dest": "/admin.html" },
    { "src": "/admin", "dest": "/admin.html" }
  ]
}
