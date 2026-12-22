const express = require("express");

const app = express();

const PORT = 3000;

app.get("/", (req, res) => {
    res.send(`
        <html>
        <head>
            <title>DevOps CI/CD Project</title>
        </head>
        <body style="font-family: Arial; text-align: center; margin-top: 100px;">
            <h1>Welcome to My DevOps Project!</h1>
            <h2>Deployed using Jenkins, Docker and Terraform</h2>
            <p>Automated CI/CD deployment is working.</p>
            <h1>This is Final Automated Output after image deletion</h1>
        </body>
        </html>
    `);
});

app.listen(PORT, () => {
    console.log(`Application running on port ${PORT}`);
});
